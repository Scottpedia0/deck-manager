import type { DefaultSession } from "next-auth";
import type { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      sampleDecksProvisioned: boolean;
    };
  }

  interface User {
    sampleDecksProvisioned: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    sampleDecksProvisioned?: boolean;
  }
}
