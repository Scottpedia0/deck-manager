import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";
import { SAMPLE_DECKS } from "../src/lib/sample-decks-data";

const prisma = new PrismaClient();

const TOKEN_BYTES = 24;

function generateShareToken() {
  return crypto.randomBytes(TOKEN_BYTES).toString("base64url");
}

async function seed() {
  // Seed deck templates
  for (const deck of SAMPLE_DECKS) {
    await prisma.deckTemplate.upsert({
      where: { title: deck.title },
      update: {
        description: deck.description,
        html: deck.html,
        password: deck.password,
        additionalResourceUrl: deck.additionalResourceUrl,
        active: true,
        slug: deck.slug ?? null,
      },
      create: {
        title: deck.title,
        description: deck.description,
        html: deck.html,
        password: deck.password,
        additionalResourceUrl: deck.additionalResourceUrl,
        active: true,
        slug: deck.slug ?? null,
      },
    });
  }

  console.log("✅ Deck templates seeded.");

  // Check if we should reprovision for existing users
  const shouldReprovision = process.env.REPROVISION === "true" || process.argv.includes("--reprovision");

  if (shouldReprovision) {
    console.log("🔄 Reprovisioning decks for existing users...");
    
    const templates = await prisma.deckTemplate.findMany();
    if (templates.length === 0) {
      console.log("⚠️  No templates found. Skipping reprovisioning.");
      return;
    }

    const users = await prisma.user.findMany();
    
    for (const user of users) {
      // Delete existing sample decks for this user
      await prisma.deck.deleteMany({
        where: {
          userId: user.id,
          isSample: true,
        },
      });

      // Create new sample decks from templates
      const entries = templates.map((template) =>
        prisma.deck.create({
          data: {
            userId: user.id,
            title: template.title,
            description: template.description,
            slug: template.slug,
            html: template.html,
            token: generateShareToken(),
            password: template.password,
            additionalResourceUrl: template.additionalResourceUrl,
            active: template.active,
            isSample: true,
          },
        })
      );

      await Promise.all(entries);
      console.log(`✅ Reprovisioned ${templates.length} decks for user: ${user.email || user.id}`);
    }

    console.log(`✅ Reprovisioned decks for ${users.length} user(s).`);
  } else {
    console.log("💡 Tip: Run with REPROVISION=true or --reprovision flag to reprovision decks for existing users.");
  }
}

seed()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
