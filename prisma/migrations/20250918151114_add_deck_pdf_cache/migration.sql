-- CreateTable
CREATE TABLE "DeckPdfCache" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "deckId" TEXT NOT NULL,
    "pdfData" BLOB NOT NULL,
    "htmlHash" TEXT NOT NULL,
    "selector" TEXT NOT NULL,
    "slideCount" INTEGER NOT NULL,
    "renderDurationMs" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DeckPdfCache_deckId_fkey" FOREIGN KEY ("deckId") REFERENCES "Deck" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "DeckPdfCache_deckId_key" ON "DeckPdfCache"("deckId");
