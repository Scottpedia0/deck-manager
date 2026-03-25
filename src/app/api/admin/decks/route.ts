import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { authorizeAdminApiRequest } from "@/lib/admin-api-auth";
import {
  createDeckApiSchema,
  createDeckForWorkspace,
  getDeckWriteError,
  getFieldErrors,
  serializeDeckForApi,
} from "@/lib/admin-deck-api";
import { getOriginFromHeaders } from "@/lib/origin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const access = await authorizeAdminApiRequest(request);
  if (!access.ok) {
    return access.response;
  }

  const origin = getOriginFromHeaders(request.headers);
  const includeHtml = new URL(request.url).searchParams.get("includeHtml") === "true";
  const decks = await db.deck.findMany({
    where: { userId: access.workspaceOwnerId },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({
    decks: decks.map((deck) => serializeDeckForApi(deck, origin, { includeHtml })),
  });
}

export async function POST(request: Request) {
  const access = await authorizeAdminApiRequest(request);
  if (!access.ok) {
    return access.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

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

  try {
    const deck = await createDeckForWorkspace(access.workspaceOwnerId, parsed.data);
    revalidatePath("/admin");
    revalidatePath(`/admin/decks/${deck.id}`);

    return NextResponse.json(
      {
        deck: serializeDeckForApi(deck, getOriginFromHeaders(request.headers), {
          includeHtml: true,
        }),
      },
      { status: 201 }
    );
  } catch (error) {
    const writeError = getDeckWriteError(error);
    if (writeError) {
      return NextResponse.json(writeError, { status: writeError.status });
    }

    console.error("Failed to create deck via admin API", error);
    return NextResponse.json({ error: "Unexpected error creating deck." }, { status: 500 });
  }
}
