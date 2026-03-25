import { headers } from "next/headers";

type HeaderSource = {
  get(name: string): string | null;
};

const FALLBACK_ORIGIN =
  process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000";

export function getOriginFromHeaders(headerList: HeaderSource) {
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  if (!host) {
    return FALLBACK_ORIGIN;
  }

  const protocol =
    headerList.get("x-forwarded-proto") ??
    (process.env.NODE_ENV === "development" ? "http" : "https");

  return `${protocol}://${host}`;
}

export async function getRequestOrigin() {
  return getOriginFromHeaders(await headers());
}

export function getShareUrl(origin: string, token: string) {
  return `${origin}/share/${token}`;
}

export function getAdminDeckUrl(origin: string, deckId: string) {
  return `${origin}/admin/decks/${deckId}`;
}
