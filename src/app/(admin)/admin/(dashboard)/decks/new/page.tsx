import Link from "next/link";
import { DeckForm } from "@/components/admin/deck-form";
import { createDeckAction } from "@/app/(admin)/admin/(dashboard)/decks/actions";

export default function NewDeckPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">New deck</h1>
          <p className="text-sm text-slate-600">
            Paste the exported HTML and we will generate a unique share link automatically.
          </p>
        </div>
        <Link href="/admin" className="text-sm font-medium text-blue-600 hover:text-blue-500">
          Back to decks
        </Link>
      </div>

      <DeckForm action={createDeckAction} submitLabel="Create deck" />
    </div>
  );
}
