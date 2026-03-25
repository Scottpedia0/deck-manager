import crypto from "node:crypto";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export function hashDeckHtml(html: string) {
  return crypto.createHash("sha256").update(html).digest("hex");
}

export async function getCachedDeckPdf(deckId: string, expectedHash: string) {
  const cache = await db.deckPdfCache.findUnique({ where: { deckId } });
  if (!cache) {
    return null;
  }

  if (cache.htmlHash !== expectedHash) {
    return null;
  }

  return {
    buffer: Buffer.from(cache.pdfData),
    selector: cache.selector,
    slideCount: cache.slideCount,
    renderDurationMs: cache.renderDurationMs,
  };
}

interface StoreDeckPdfOptions {
  deckId: string;
  buffer: Buffer;
  htmlHash: string;
  selector: string;
  slideCount: number;
  renderDurationMs: number;
}

export async function storeDeckPdf(options: StoreDeckPdfOptions) {
  const { deckId, buffer, htmlHash, selector, slideCount, renderDurationMs } = options;

  await db.deckPdfCache.upsert({
    where: { deckId },
    update: {
      pdfData: buffer,
      htmlHash,
      selector,
      slideCount,
      renderDurationMs,
    },
    create: {
      deckId,
      pdfData: buffer,
      htmlHash,
      selector,
      slideCount,
      renderDurationMs,
    },
  });
}

export async function invalidateDeckPdfCache(deckId: string) {
  try {
    await db.deckPdfCache.delete({ where: { deckId } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return;
    }
    throw error;
  }
}
