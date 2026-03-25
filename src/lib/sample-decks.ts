import crypto from "node:crypto";
import { db } from "@/lib/db";

const TOKEN_BYTES = 24;

function generateShareToken() {
  return crypto.randomBytes(TOKEN_BYTES).toString("base64url");
}

export async function provisionSampleDecksForUser(userId: string) {
  await db.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { sampleDecksProvisioned: true },
    });

    if (!user) {
      console.warn(`Skipping sample deck provisioning. User ${userId} not found.`);
      return;
    }

    if (user.sampleDecksProvisioned) {
      return;
    }

    const templates = await tx.deckTemplate.findMany();
    if (templates.length === 0) {
      await tx.user.update({
        where: { id: userId },
        data: { sampleDecksProvisioned: true },
      });
      return;
    }

    const entries = templates.map((template) =>
      tx.deck.create({
        data: {
          userId,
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

    await tx.user.update({
      where: { id: userId },
      data: { sampleDecksProvisioned: true },
    });
  });
}
