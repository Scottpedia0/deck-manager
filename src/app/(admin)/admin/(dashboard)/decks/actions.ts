"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { invalidateDeckPdfCache } from "@/lib/pdf-cache";
import {
  getDeckByIdForWorkspace,
  getDeckWorkspaceOwnerId,
  createUniqueShareToken,
} from "@/lib/decks";
import { requireUser } from "@/lib/auth";

const MAX_HTML_SIZE = 2 * 1024 * 1024; // 2 MB

const deckSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters.")
    .max(120, "Title must be under 120 characters."),
  description: z
    .string()
    .max(240, "Description must be under 240 characters.")
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined)),
  html: z
    .string()
    .min(10, "Deck HTML is required.")
    .max(MAX_HTML_SIZE, "Deck HTML exceeds the 2 MB limit."),
  password: z
    .string()
    .transform((value) => value.trim())
    .refine(
      (value) => value.length === 0 || value.length >= 4,
      "Password must be at least 4 characters when provided."
    )
    .refine(
      (value) => value.length <= 64,
      "Password must be under 64 characters."
    ),
  additionalResourceUrl: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^https?:\/\//i.test(value),
      "Enter a valid URL (include http:// or https://)."
    )
    .transform((value) => (value === "" ? undefined : value)),
  active: z.boolean(),
});

export interface DeckActionState {
  error?: string;
  success?: boolean;
  fieldErrors?: Record<string, string>;
  redirectTo?: string;
  deckId?: string;
}

export async function createDeckAction(
  _prev: DeckActionState,
  formData: FormData
): Promise<DeckActionState> {
  const user = await requireUser();
  const workspaceOwnerId = await getDeckWorkspaceOwnerId(user.id);
  const parsed = deckSchema.safeParse({
    title: formData.get("title")?.toString() ?? "",
    description: formData.get("description")?.toString(),
    html: formData.get("html")?.toString() ?? "",
    password: formData.get("password")?.toString() ?? "",
    additionalResourceUrl: formData.get("additionalResourceUrl")?.toString() ?? "",
    active: formData.get("active") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.issues.forEach((issue) => {
      const path = issue.path[0];
      if (typeof path === "string") {
        fieldErrors[path] = issue.message;
      }
    });
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  const { title, description, html, password, additionalResourceUrl, active } = parsed.data;

  try {
    const deck = await db.deck.create({
      data: {
        userId: workspaceOwnerId,
        title,
        description,
        html,
        password,
        additionalResourceUrl,
        active,
        token: await createUniqueShareToken(),
      },
    });

    await invalidateDeckPdfCache(deck.id);
    revalidatePath("/admin");
    return {
      success: true,
      redirectTo: `/admin/decks/${deck.id}`,
      deckId: deck.id,
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      if (Array.isArray(error.meta?.target) && error.meta?.target.includes("userId_title")) {
        return {
          error: "A deck with this title already exists.",
          fieldErrors: { title: "Choose a different title." },
        };
      }
    }
    console.error("Failed to create deck", error);
    return { error: "Unexpected error saving deck." };
  }
}

export async function updateDeckAction(
  deckId: string,
  _prev: DeckActionState,
  formData: FormData
): Promise<DeckActionState> {
  await requireUser();
  const existing = await getDeckByIdForWorkspace(deckId);
  if (!existing) {
    return { error: "Deck not found." };
  }

  const parsed = deckSchema.safeParse({
    title: formData.get("title")?.toString() ?? "",
    description: formData.get("description")?.toString(),
    html: formData.get("html")?.toString() ?? "",
    password: formData.get("password")?.toString() ?? "",
    additionalResourceUrl: formData.get("additionalResourceUrl")?.toString() ?? "",
    active: formData.get("active") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.issues.forEach((issue) => {
      const path = issue.path[0];
      if (typeof path === "string") {
        fieldErrors[path] = issue.message;
      }
    });
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  const { title, description, html, password, additionalResourceUrl, active } = parsed.data;

  try {
    const updated = await db.deck.update({
      where: { id: deckId },
      data: {
        title,
        description,
        html,
        password,
        additionalResourceUrl,
        active,
      },
    });

    await invalidateDeckPdfCache(deckId);
    revalidatePath("/admin");
    revalidatePath(`/admin/decks/${deckId}`);

    return { success: true, deckId: updated.id };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      if (Array.isArray(error.meta?.target) && error.meta?.target.includes("userId_title")) {
        return {
          error: "A deck with this title already exists.",
          fieldErrors: { title: "Choose a different title." },
        };
      }
    }
    console.error("Failed to update deck", error);
    return { error: "Unexpected error updating deck." };
  }
}

export async function regenerateTokenAction(deckId: string) {
  await requireUser();
  const deck = await getDeckByIdForWorkspace(deckId);
  if (!deck) {
    throw new Error("Deck not found");
  }

  await db.deck.update({
    where: { id: deckId },
      data: {
      token: await createUniqueShareToken(),
    },
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/decks/${deckId}`);
}

export async function toggleDeckStatusAction(deckId: string) {
  await requireUser();
  const deck = await getDeckByIdForWorkspace(deckId);
  if (!deck) {
    throw new Error("Deck not found");
  }

  await db.deck.update({
    where: { id: deckId },
    data: {
      active: !deck.active,
    },
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/decks/${deckId}`);
}

export async function deleteDeckAction(deckId: string) {
  await requireUser();
  const deck = await getDeckByIdForWorkspace(deckId);
  if (!deck) {
    throw new Error("Deck not found");
  }

  await db.deck.delete({ where: { id: deckId } });
  await invalidateDeckPdfCache(deckId);

  revalidatePath("/admin");
}
