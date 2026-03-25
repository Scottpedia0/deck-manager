"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteDeckAction } from "@/app/(admin)/admin/(dashboard)/decks/actions";

interface DeleteDeckButtonProps {
  deckId: string;
  deckTitle?: string;
}

export function DeleteDeckButton({ deckId, deckTitle }: DeleteDeckButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${deckTitle ?? "this deck"}"? This action removes the share link permanently.`
    );
    if (!confirmed) return;

    startTransition(async () => {
      try {
        await deleteDeckAction(deckId);
        toast.success("Deck deleted");
        router.replace("/admin");
        router.refresh();
      } catch (error) {
        console.error(error);
        toast.error("Unable to delete deck. Please try again.");
      }
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      loading={pending}
      onClick={handleDelete}
      className="text-rose-600 hover:bg-rose-50 hover:text-rose-600"
    >
      Delete deck
    </Button>
  );
}
