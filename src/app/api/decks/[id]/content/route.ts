import { validateDeckAccess } from "@/lib/deck-access";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const access = await validateDeckAccess(request, context.params);

  if (!access.ok) {
    return access.response;
  }

  return new Response(access.deck.html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Frame-Options": "SAMEORIGIN",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export async function HEAD(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const access = await validateDeckAccess(request, context.params);

  if (!access.ok) {
    return access.response;
  }

  return new Response(null, { status: 200 });
}
