import crypto from "node:crypto";
import { db } from "@/lib/db";

async function getWorkspaceOwnerId(fallbackUserId?: string) {
  const primaryOwner = await db.deck.findFirst({
    where: { isSample: false },
    orderBy: { updatedAt: "desc" },
    select: { userId: true },
  });

  if (primaryOwner?.userId) {
    return primaryOwner.userId;
  }

  const sampleOwner = await db.deck.findFirst({
    orderBy: { updatedAt: "desc" },
    select: { userId: true },
  });

  if (sampleOwner?.userId) {
    return sampleOwner.userId;
  }

  if (!fallbackUserId) {
    throw new Error("Unable to resolve a workspace owner.");
  }

  return fallbackUserId;
}

export async function getDeckWorkspaceOwnerId(fallbackUserId?: string) {
  return getWorkspaceOwnerId(fallbackUserId);
}

export async function getDecksForWorkspace(workspaceOwnerId: string) {
  return db.deck.findMany({
    where: { userId: workspaceOwnerId },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getDecks() {
  const workspaceOwnerId = await getWorkspaceOwnerId();
  return getDecksForWorkspace(workspaceOwnerId);
}

export async function getDeckByIdForWorkspace(id: string, fallbackUserId?: string) {
  const workspaceOwnerId = await getWorkspaceOwnerId(fallbackUserId);
  return db.deck.findFirst({
    where: {
      id,
      userId: workspaceOwnerId,
    },
  });
}

export async function getDeckBySlugForWorkspace(slug: string, fallbackUserId?: string) {
  const workspaceOwnerId = await getWorkspaceOwnerId(fallbackUserId);
  return db.deck.findFirst({
    where: {
      slug,
      userId: workspaceOwnerId,
    },
  });
}

export async function getDeckById(id: string) {
  return db.deck.findUnique({ where: { id } });
}

export async function getDeckByToken(token: string) {
  return db.deck.findUnique({ where: { token } });
}

export function generateShareToken() {
  return crypto.randomBytes(24).toString("base64url");
}

export async function createUniqueShareToken() {
  let token = generateShareToken();
  let exists = await getDeckByToken(token);

  while (exists) {
    token = generateShareToken();
    exists = await getDeckByToken(token);
  }

  return token;
}
