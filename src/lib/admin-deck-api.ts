import crypto from "node:crypto";
import { Prisma } from "@prisma/client";
import type { Deck } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { createUniqueShareToken } from "@/lib/decks";
import { getAdminDeckUrl, getShareUrl } from "@/lib/origin";

const MAX_HTML_SIZE = 2 * 1024 * 1024; // 2 MB
const PASSWORD_CHARSET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@$!?";

const titleSchema = z
  .string()
  .trim()
  .min(3, "Title must be at least 3 characters.")
  .max(120, "Title must be under 120 characters.");

const htmlSchema = z
  .string()
  .min(10, "Deck HTML is required.")
  .max(MAX_HTML_SIZE, "Deck HTML exceeds the 2 MB limit.");

const slugInputSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) {
      return undefined;
    }

    const trimmed = typeof value === "string" ? value.trim() : "";
    return trimmed === "" ? null : normalizeDeckSlug(trimmed);
  });

const descriptionInputSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) {
      return undefined;
    }

    const trimmed = typeof value === "string" ? value.trim() : "";
    return trimmed === "" ? null : trimmed.slice(0, 240);
  });

const passwordInputSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) {
      return undefined;
    }

    const trimmed = typeof value === "string" ? value.trim() : "";
    return trimmed;
  })
  .refine(
    (value) => value === undefined || value.length === 0 || value.length >= 4,
    "Password must be at least 4 characters when provided."
  )
  .refine(
    (value) => value === undefined || value.length <= 64,
    "Password must be under 64 characters."
  );

const additionalResourceUrlSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) {
      return undefined;
    }

    const trimmed = typeof value === "string" ? value.trim() : "";
    return trimmed === "" ? null : trimmed;
  })
  .refine(
    (value) => value === undefined || value === null || /^https?:\/\//i.test(value),
    "Enter a valid URL (include http:// or https://)."
  );

export const createDeckApiSchema = z
  .object({
    title: titleSchema,
    description: descriptionInputSchema,
    slug: slugInputSchema,
    html: htmlSchema,
    password: passwordInputSchema,
    additionalResourceUrl: additionalResourceUrlSchema,
    active: z.boolean().optional(),
    generatePassword: z.boolean().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.generatePassword && value.password !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Set either password or generatePassword, not both.",
      });
    }
  });

export const updateDeckApiSchema = z
  .object({
    title: titleSchema.optional(),
    description: descriptionInputSchema,
    slug: slugInputSchema,
    html: htmlSchema.optional(),
    password: passwordInputSchema,
    additionalResourceUrl: additionalResourceUrlSchema,
    active: z.boolean().optional(),
    generatePassword: z.boolean().optional(),
    regenerateShareLink: z.boolean().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.generatePassword && value.password !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Set either password or generatePassword, not both.",
      });
    }
  });

export function normalizeDeckSlug(value: string) {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  if (!normalized) {
    throw new Error("Slug must include at least one letter or number.");
  }

  return normalized;
}

export function generateDeckPassword(length = 12) {
  const values = crypto.randomBytes(length);
  return Array.from(values, (value) => PASSWORD_CHARSET[value % PASSWORD_CHARSET.length]).join("");
}

export function serializeDeckForApi(
  deck: Deck,
  origin: string,
  options: { includeHtml?: boolean } = {}
) {
  return {
    id: deck.id,
    title: deck.title,
    description: deck.description,
    slug: deck.slug,
    active: deck.active,
    isSample: deck.isSample,
    password: deck.password,
    additionalResourceUrl: deck.additionalResourceUrl,
    token: deck.token,
    shareUrl: getShareUrl(origin, deck.token),
    adminUrl: getAdminDeckUrl(origin, deck.id),
    createdAt: deck.createdAt.toISOString(),
    updatedAt: deck.updatedAt.toISOString(),
    ...(options.includeHtml ? { html: deck.html } : {}),
  };
}

export function getFieldErrors(error: z.ZodError) {
  const flattened = error.flatten().fieldErrors as Record<string, string[] | undefined>;
  return Object.fromEntries(
    Object.entries(flattened).map(([key, messages]) => [key, messages?.[0] ?? "Invalid value"])
  );
}

export function getDeckWriteError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    const target = Array.isArray(error.meta?.target) ? error.meta.target : [];

    if (target.includes("userId_title")) {
      return {
        status: 409,
        error: "A deck with this title already exists in the workspace.",
        fieldErrors: { title: "Choose a different title." },
      };
    }

    if (target.includes("userId_slug")) {
      return {
        status: 409,
        error: "A deck with this slug already exists in the workspace.",
        fieldErrors: { slug: "Choose a different slug." },
      };
    }
  }

  return null;
}

export async function createDeckForWorkspace(
  workspaceOwnerId: string,
  input: z.infer<typeof createDeckApiSchema>
) {
  return db.deck.create({
    data: {
      userId: workspaceOwnerId,
      title: input.title,
      description: input.description ?? undefined,
      slug: input.slug ?? undefined,
      html: input.html,
      password: input.generatePassword ? generateDeckPassword() : (input.password ?? ""),
      additionalResourceUrl: input.additionalResourceUrl ?? undefined,
      active: input.active ?? true,
      token: await createUniqueShareToken(),
    },
  });
}

export async function updateDeckForWorkspace(
  deck: Deck,
  input: z.infer<typeof updateDeckApiSchema>
) {
  const data: Prisma.DeckUpdateInput = {};

  if (input.title !== undefined) {
    data.title = input.title;
  }

  if (input.description !== undefined) {
    data.description = input.description;
  }

  if (input.slug !== undefined) {
    data.slug = input.slug;
  }

  if (input.html !== undefined) {
    data.html = input.html;
  }

  if (input.password !== undefined || input.generatePassword) {
    data.password = input.generatePassword ? generateDeckPassword() : (input.password ?? "");
  }

  if (input.additionalResourceUrl !== undefined) {
    data.additionalResourceUrl = input.additionalResourceUrl;
  }

  if (input.active !== undefined) {
    data.active = input.active;
  }

  if (input.regenerateShareLink) {
    data.token = await createUniqueShareToken();
  }

  if (Object.keys(data).length === 0) {
    return deck;
  }

  return db.deck.update({
    where: { id: deck.id },
    data,
  });
}
