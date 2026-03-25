"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toggleDeckStatusAction } from "@/app/(admin)/admin/(dashboard)/decks/actions";

interface Props {
  deckId: string;
  active: boolean;
}

export function ToggleDeckStatusButton({ deckId, active }: Props) {
  const [pending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      try {
        await toggleDeckStatusAction(deckId);
        toast.success(active ? "Deck deactivated" : "Deck activated");
      } catch (error) {
        console.error(error);
        toast.error("Unable to update deck status.");
      }
    });
  }

  return (
    <Button type="button" variant="ghost" onClick={handleToggle} loading={pending}>
      {active ? "Deactivate" : "Activate"}
    </Button>
  );
}
