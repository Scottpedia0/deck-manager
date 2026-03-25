import { NextResponse } from "next/server";
import { validateDeckAccess } from "@/lib/deck-access";
import { getCachedDeckPdf, hashDeckHtml, storeDeckPdf } from "@/lib/pdf-cache";
import {
  generateDeckPdf,
  getFallbackSlideSelector,
} from "@/lib/pdf-generator";
import { toDownloadFileName } from "@/lib/utils";

const GENERATION_TIMEOUT_MS = 5000;

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const access = await validateDeckAccess(request, context.params);

  if (!access.ok) {
    return access.response;
  }

  const deck = access.deck;
  const htmlHash = hashDeckHtml(deck.html);
  const cached = await getCachedDeckPdf(deck.id, htmlHash);

  if (cached) {
    console.info(
      `[pdf] cache-hit deck=${deck.id} selector=${cached.selector} slides=${cached.slideCount} renderMs=${cached.renderDurationMs}`
    );
    return createPdfResponse(cached.buffer, deck.title);
  }

  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const result = await generateDeckPdf({ html: deck.html, timeoutMs: GENERATION_TIMEOUT_MS });
      await storeDeckPdf({
        deckId: deck.id,
        buffer: result.buffer,
        htmlHash,
        selector: result.usedSelector,
        slideCount: result.slideCount,
        renderDurationMs: result.renderDurationMs,
      });

      if (result.slideCount <= 1) {
        console.warn(
          `[pdf] low-slide-count deck=${deck.id} selector=${result.usedSelector} slides=${result.slideCount} renderMs=${result.renderDurationMs}`
        );
      } else if (result.usedSelector === getFallbackSlideSelector()) {
        console.warn(
          `[pdf] fallback-selector deck=${deck.id} slides=${result.slideCount} renderMs=${result.renderDurationMs}`
        );
      } else {
        console.info(
          `[pdf] generated deck=${deck.id} selector=${result.usedSelector} slides=${result.slideCount} renderMs=${result.renderDurationMs}`
        );
      }

      return createPdfResponse(result.buffer, deck.title);
    } catch (error) {
      lastError = error;
      console.error(`[pdf] generation failed deck=${deck.id} attempt=${attempt + 1}`, error);
    }
  }

  console.error(`[pdf] giving up deck=${deck.id}`, lastError);
  return NextResponse.json({ error: "Unable to generate deck PDF" }, { status: 500 });
}

function createPdfResponse(buffer: Buffer, title: string) {
  const fileName = toDownloadFileName(title);
  const body = new Uint8Array(buffer);
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": buffer.byteLength.toString(),
      "Cache-Control": "no-store",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}
