import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { env } from "@/env";

function normalizeEmail(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

function safeCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export const ADMIN_EMAIL = normalizeEmail(env.ADMIN_EMAIL);
export const ADMIN_DISPLAY_NAME = env.ADMIN_DISPLAY_NAME?.trim() || "Deck Admin";

export function isGoogleSignInEnabled() {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

export function isPasswordSignInEnabled() {
  return Boolean(env.ADMIN_PASSWORD?.trim());
}

export function isAllowedAdminEmail(email: string | null | undefined) {
  return normalizeEmail(email) === ADMIN_EMAIL;
}

export async function ensureAdminUser() {
  return db.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      name: ADMIN_DISPLAY_NAME,
      emailVerified: new Date(),
    },
    create: {
      email: ADMIN_EMAIL,
      name: ADMIN_DISPLAY_NAME,
      emailVerified: new Date(),
    },
  });
}

export async function authorizeAdminPassword(password: string | null | undefined) {
  if (!isPasswordSignInEnabled()) {
    return null;
  }

  const submittedPassword = password?.trim() ?? "";
  const expectedPassword = env.ADMIN_PASSWORD?.trim() ?? "";

  if (!submittedPassword || !safeCompare(submittedPassword, expectedPassword)) {
    return null;
  }

  return ensureAdminUser();
}
