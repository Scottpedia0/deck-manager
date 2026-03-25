import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { env } from "@/env";
import { ensureAdminUser } from "@/lib/admin-access";
import { getDeckWorkspaceOwnerId } from "@/lib/decks";

function safeCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function getApiKeyFromRequest(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice("bearer ".length).trim();
  }

  return request.headers.get("x-deck-api-key")?.trim() ?? "";
}

export async function authorizeAdminApiRequest(request: Request) {
  const session = await auth();
  if (session?.user?.id) {
    return {
      ok: true as const,
      authMode: "session" as const,
      workspaceOwnerId: await getDeckWorkspaceOwnerId(session.user.id),
    };
  }

  const configuredApiKey = env.ADMIN_API_KEY?.trim() ?? "";
  const providedApiKey = getApiKeyFromRequest(request);

  if (configuredApiKey && providedApiKey && safeCompare(providedApiKey, configuredApiKey)) {
    const adminUser = await ensureAdminUser();
    return {
      ok: true as const,
      authMode: "api_key" as const,
      workspaceOwnerId: await getDeckWorkspaceOwnerId(adminUser.id),
    };
  }

  return {
    ok: false as const,
    response: NextResponse.json(
      {
        error:
          "Admin authentication required. Use a logged-in admin session or Authorization: Bearer <ADMIN_API_KEY>.",
      },
      {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Bearer realm="Deck Manager admin API"',
        },
      }
    ),
  };
}
