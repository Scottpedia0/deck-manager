import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDeckByToken } from "@/lib/decks";
import { DeckViewer } from "@/components/viewer/deck-viewer";

interface ViewerPageProps {
  params: Promise<{ token: string }>;
}

export async function generateMetadata(props: ViewerPageProps): Promise<Metadata> {
  const { token } = await props.params;
  const deck = await getDeckByToken(token);

  if (!deck || !deck.active) {
    return {
      title: "Deck unavailable",
    };
  }

  return {
    title: deck.title,
    description: deck.description ?? "Shared slide deck",
  };
}

export default async function ShareDeckPage(props: ViewerPageProps) {
  const { token } = await props.params;
  const deck = await getDeckByToken(token);

  if (!deck || !deck.active) {
    notFound();
  }

  return (
    <DeckViewer
      deckId={deck.id}
      token={deck.token}
      title={deck.title}
      description={deck.description}
      additionalResourceUrl={deck.additionalResourceUrl}
      requiresPassword={Boolean(deck.password?.trim())}
    />
  );
}
