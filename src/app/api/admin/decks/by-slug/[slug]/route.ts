import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidateDeckPdfCache } from "@/lib/pdf-cache";
import { authorizeAdminApiRequest } from "@/lib/admin-api-auth";
import {
  createDeckApiSchema,
  createDeckForWorkspace,
  getDeckWriteError,
  getFieldErrors,
  normalizeDeckSlug,
  serializeDeckForApi,
  updateDeckApiSchema,
  updateDeckForWorkspace,
} from "@/lib/admin-deck-api";
import { getDeckBySlugForWorkspace } from "@/lib/decks";
import { getOriginFromHeaders } from "@/lib/origin";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const access = await authorizeAdminApiRequest(request);
  if (!access.ok) {
    return access.response;
  }

  const rawSlug = (await context.params).slug;
  const slug = normalizeDeckSlug(rawSlug);
  const deck = await getDeckBySlugForWorkspace(slug, access.workspaceOwnerId);

  if (!deck) {
    return NextResponse.json({ error: "Deck not found." }, { status: 404 });
  }

  return NextResponse.json({
    deck: serializeDeckForApi(deck, getOriginFromHeaders(request.headers), {
      includeHtml: true,
    }),
  });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const access = await authorizeAdminApiRequest(request);
  if (!access.ok) {
    return access.response;
  }

  const rawSlug = (await context.params).slug;
  const slug = normalizeDeckSlug(rawSlug);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const existingDeck = await getDeckBySlugForWorkspace(slug, access.workspaceOwnerId);

  try {
    const origin = getOriginFromHeaders(request.headers);

    if (!existingDeck) {
      const parsed = createDeckApiSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error: "Please fix the invalid deck fields.",
            fieldErrors: getFieldErrors(parsed.error),
          },
          { status: 400 }
        );
      }

      const createPayload = {
        ...parsed.data,
        slug,
      };
      const deck = await createDeckForWorkspace(access.workspaceOwnerId, createPayload);
      revalidatePath("/admin");
      revalidatePath(`/admin/decks/${deck.id}`);

      return NextResponse.json(
        {
          operation: "created",
          deck: serializeDeckForApi(deck, origin, { includeHtml: true }),
        },
        { status: 201 }
      );
    }

    const parsed = updateDeckApiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the invalid deck fields.",
          fieldErrors: getFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const updatedDeck = await updateDeckForWorkspace(existingDeck, {
      ...parsed.data,
      slug,
    });
    await invalidateDeckPdfCache(existingDeck.id);
    revalidatePath("/admin");
    revalidatePath(`/admin/decks/${existingDeck.id}`);

    return NextResponse.json({
      operation: "updated",
      deck: serializeDeckForApi(updatedDeck, origin, { includeHtml: true }),
    });
  } catch (error) {
    const writeError = getDeckWriteError(error);
    if (writeError) {
      return NextResponse.json(writeError, { status: writeError.status });
    }

    console.error("Failed to upsert deck via slug admin API", error);
    return NextResponse.json({ error: "Unexpected error saving deck." }, { status: 500 });
  }
}
