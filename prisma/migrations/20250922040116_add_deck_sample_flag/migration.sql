-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Deck" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "slug" TEXT,
    "html" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "password" TEXT NOT NULL DEFAULT '',
    "additionalResourceUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "isSample" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Deck_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Deck" ("active", "additionalResourceUrl", "createdAt", "description", "html", "id", "password", "slug", "title", "token", "updatedAt", "userId") SELECT "active", "additionalResourceUrl", "createdAt", "description", "html", "id", "password", "slug", "title", "token", "updatedAt", "userId" FROM "Deck";
DROP TABLE "Deck";
ALTER TABLE "new_Deck" RENAME TO "Deck";
UPDATE "Deck" SET "isSample" = true WHERE "userId" = 'template-user';
CREATE UNIQUE INDEX "Deck_token_key" ON "Deck"("token");
CREATE UNIQUE INDEX "Deck_userId_title_key" ON "Deck"("userId", "title");
CREATE UNIQUE INDEX "Deck_userId_slug_key" ON "Deck"("userId", "slug");
CREATE TABLE "new_DeckTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "slug" TEXT,
    "html" TEXT NOT NULL,
    "password" TEXT NOT NULL DEFAULT '',
    "additionalResourceUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_DeckTemplate" ("active", "additionalResourceUrl", "createdAt", "description", "html", "id", "password", "slug", "title", "updatedAt") SELECT "active", "additionalResourceUrl", "createdAt", "description", "html", "id", "password", "slug", "title", "updatedAt" FROM "DeckTemplate";
DROP TABLE "DeckTemplate";
ALTER TABLE "new_DeckTemplate" RENAME TO "DeckTemplate";
CREATE UNIQUE INDEX "DeckTemplate_title_key" ON "DeckTemplate"("title");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
