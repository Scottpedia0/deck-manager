import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { invalidateDeckPdfCache } from "@/lib/pdf-cache";
import { authorizeAdminApiRequest } from "@/lib/admin-api-auth";
import {
  getDeckWriteError,
  getFieldErrors,
  serializeDeckForApi,
  updateDeckApiSchema,
  updateDeckForWorkspace,
} from "@/lib/admin-deck-api";
import { getDeckByIdForWorkspace } from "@/lib/decks";
import { getOriginFromHeaders } from "@/lib/origin";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const access = await authorizeAdminApiRequest(request);
  if (!access.ok) {
    return access.response;
  }

  const { id } = await context.params;
  const deck = await getDeckByIdForWorkspace(id, access.workspaceOwnerId);
  if (!deck) {
    return NextResponse.json({ error: "Deck not found." }, { status: 404 });
  }

  return NextResponse.json({
    deck: serializeDeckForApi(deck, getOriginFromHeaders(request.headers), {
      includeHtml: true,
    }),
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const access = await authorizeAdminApiRequest(request);
  if (!access.ok) {
    return access.response;
  }

  const { id } = await context.params;
  const deck = await getDeckByIdForWorkspace(id, access.workspaceOwnerId);
  if (!deck) {
    return NextResponse.json({ error: "Deck not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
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

  try {
    const updatedDeck = await updateDeckForWorkspace(deck, parsed.data);
    await invalidateDeckPdfCache(deck.id);
    revalidatePath("/admin");
    revalidatePath(`/admin/decks/${deck.id}`);

    return NextResponse.json({
      deck: serializeDeckForApi(updatedDeck, getOriginFromHeaders(request.headers), {
        includeHtml: true,
      }),
    });
  } catch (error) {
    const writeError = getDeckWriteError(error);
    if (writeError) {
      return NextResponse.json(writeError, { status: writeError.status });
    }

    console.error("Failed to update deck via admin API", error);
    return NextResponse.json({ error: "Unexpected error updating deck." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const access = await authorizeAdminApiRequest(request);
  if (!access.ok) {
    return access.response;
  }

  const { id } = await context.params;
  const deck = await getDeckByIdForWorkspace(id, access.workspaceOwnerId);
  if (!deck) {
    return NextResponse.json({ error: "Deck not found." }, { status: 404 });
  }

  await invalidateDeckPdfCache(deck.id);
  await db.deck.delete({ where: { id: deck.id } });

  revalidatePath("/admin");
  revalidatePath(`/admin/decks/${deck.id}`);

  return NextResponse.json({ deleted: true, id: deck.id });
}
