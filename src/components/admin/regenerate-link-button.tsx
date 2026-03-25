"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { regenerateTokenAction } from "@/app/(admin)/admin/(dashboard)/decks/actions";

interface Props {
  deckId: string;
}

export function RegenerateLinkButton({ deckId }: Props) {
  const [pending, startTransition] = useTransition();

  function handleClick() {
    const confirmed = window.confirm(
      "Regenerate link? The previous share URL will stop working immediately."
    );
    if (!confirmed) return;

    startTransition(async () => {
      try {
        await regenerateTokenAction(deckId);
        toast.success("Share link regenerated");
      } catch (error) {
        console.error(error);
        toast.error("Failed to regenerate link.");
      }
    });
  }

  return (
    <Button type="button" variant="secondary" onClick={handleClick} loading={pending}>
      Regenerate link
    </Button>
  );
}
