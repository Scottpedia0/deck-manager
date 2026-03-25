import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { env } from "@/env";
import { db } from "@/lib/db";
import { provisionSampleDecksForUser } from "@/lib/sample-decks";
import {
  authorizeAdminPassword,
  isAllowedAdminEmail,
  isGoogleSignInEnabled,
  isPasswordSignInEnabled,
} from "@/lib/admin-access";

const providers = [];

if (isGoogleSignInEnabled()) {
  providers.push(
    Google({
      clientId: env.GOOGLE_CLIENT_ID!,
      clientSecret: env.GOOGLE_CLIENT_SECRET!,
    })
  );
}

if (isPasswordSignInEnabled()) {
  providers.push(
    Credentials({
      name: "Password",
      credentials: {
        password: {
          label: "Admin password",
          type: "password",
        },
      },
      async authorize(credentials) {
        return authorizeAdminPassword(credentials?.password?.toString());
      },
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt",
  },
  secret: env.AUTH_SECRET!,
  trustHost: true,
  pages: {
    signIn: "/admin/login",
  },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && !isAllowedAdminEmail(user.email)) {
        return false;
      }

      try {
        if (user.id) {
          await provisionSampleDecksForUser(user.id);
        }
      } catch (error) {
        console.error("Failed to provision sample decks for user", error);
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
        token.sampleDecksProvisioned = user.sampleDecksProvisioned;
      } else if (token.sub && typeof token.sampleDecksProvisioned !== "boolean") {
        const existingUser = await db.user.findUnique({
          where: { id: token.sub },
          select: {
            sampleDecksProvisioned: true,
            name: true,
            email: true,
            image: true,
          },
        });

        if (existingUser) {
          token.name = existingUser.name;
          token.email = existingUser.email;
          token.picture = existingUser.image;
          token.sampleDecksProvisioned = existingUser.sampleDecksProvisioned;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.sampleDecksProvisioned = token.sampleDecksProvisioned === true;
        session.user.name = token.name;
        session.user.email = typeof token.email === "string" ? token.email : "";
        session.user.image = typeof token.picture === "string" ? token.picture : null;
      }
      return session;
    },
  },
});
