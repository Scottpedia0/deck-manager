-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Deck" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "slug" TEXT,
    "html" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "password" TEXT NOT NULL DEFAULT '',
    "additionalResourceUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Deck" ("active", "additionalResourceUrl", "createdAt", "description", "html", "id", "password", "slug", "title", "token", "updatedAt") SELECT "active", "additionalResourceUrl", "createdAt", "description", "html", "id", "password", "slug", "title", "token", "updatedAt" FROM "Deck";
DROP TABLE "Deck";
ALTER TABLE "new_Deck" RENAME TO "Deck";
CREATE UNIQUE INDEX "Deck_title_key" ON "Deck"("title");
CREATE UNIQUE INDEX "Deck_slug_key" ON "Deck"("slug");
CREATE UNIQUE INDEX "Deck_token_key" ON "Deck"("token");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
