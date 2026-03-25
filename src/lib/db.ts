import { PrismaClient } from "@prisma/client";

declare global {
  var prisma: PrismaClient | undefined;
}

function createPrismaClient() {
  const rawLibsqlUrl = Reflect.get(process.env, "LIBSQL_URL") as string | undefined;
  const libsqlUrl = typeof rawLibsqlUrl === "string" && rawLibsqlUrl !== "undefined" ? rawLibsqlUrl.trim() : "";
  const isNextBuildPhase = Reflect.get(process.env, "NEXT_PHASE") === "phase-production-build";
  if (libsqlUrl && !isNextBuildPhase) {
    // Lazy load to avoid pulling driver in environments that don't need it
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaLibSQL } = require("@prisma/adapter-libsql");

    if (!process.env.DATABASE_URL?.startsWith("file:")) {
      process.env.DATABASE_URL = "file:./decks.db";
    }

    const adapter = new PrismaLibSQL({
      url: libsqlUrl,
      authToken: (() => {
        const rawToken = Reflect.get(process.env, "LIBSQL_AUTH_TOKEN") as string | undefined;
        return typeof rawToken === "string" && rawToken !== "undefined" ? rawToken : undefined;
      })(),
    });

    return new PrismaClient({ adapter });
  }

  if (!process.env.DATABASE_URL?.startsWith("file:")) {
    process.env.DATABASE_URL = "file:./decks.db";
  }

  return new PrismaClient();
}

export const db = global.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.prisma = db;
}
