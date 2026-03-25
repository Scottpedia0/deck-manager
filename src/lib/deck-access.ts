import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { Deck } from "@prisma/client";
import { db } from "@/lib/db";

function safeCompare(a: string, b: string) {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  return bufferA.length === bufferB.length && crypto.timingSafeEqual(bufferA, bufferB);
}

export type DeckAccessResult =
  | { ok: true; deck: Deck; token: string; password: string }
  | { ok: false; response: NextResponse };

export async function validateDeckAccess(
  request: Request,
  params: Promise<{ id: string }>
): Promise<DeckAccessResult> {
  const resolved = await params;
  const { id } = resolved;
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  const password = url.searchParams.get("password");

  if (!token) {
    return { ok: false, response: NextResponse.json({ error: "Missing credentials" }, { status: 400 }) };
  }

  const deck = await db.deck.findUnique({ where: { id } });

  if (!deck || !deck.active) {
    return { ok: false, response: NextResponse.json({ error: "Deck not found" }, { status: 404 }) };
  }

  if (!safeCompare(deck.token, token)) {
    return { ok: false, response: NextResponse.json({ error: "Invalid token" }, { status: 403 }) };
  }

  const requiresPassword = deck.password.trim().length > 0;

  if (requiresPassword) {
    if (!password) {
      return { ok: false, response: NextResponse.json({ error: "Missing credentials" }, { status: 400 }) };
    }

    if (!safeCompare(deck.password, password)) {
      return { ok: false, response: NextResponse.json({ error: "Invalid password" }, { status: 403 }) };
    }
  }

  return { ok: true, deck, token, password: requiresPassword ? password! : "" };
}
