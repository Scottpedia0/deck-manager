import Link from "next/link";
import { notFound } from "next/navigation";
import { DeckForm } from "@/components/admin/deck-form";
import { DeckPreviewPanel } from "@/components/admin/deck-preview-panel";
import { CopyButton } from "@/components/ui/copy-button";
import { RegenerateLinkButton } from "@/components/admin/regenerate-link-button";
import { ToggleDeckStatusButton } from "@/components/admin/toggle-deck-status-button";
import { DeleteDeckButton } from "@/components/admin/delete-deck-button";
import { getDeckByIdForWorkspace } from "@/lib/decks";
import { updateDeckAction } from "@/app/(admin)/admin/(dashboard)/decks/actions";
import { getRequestOrigin } from "@/lib/origin";
import { requireUser } from "@/lib/auth";

interface DeckPageProps {
  params: Promise<{ id: string }>; // due to dynamic segment being async
}

export default async function DeckDetailPage({ params }: DeckPageProps) {
  const { id } = await params;
  await requireUser();
  const deck = await getDeckByIdForWorkspace(id);

  if (!deck) {
    notFound();
  }

  const sharePath = `/share/${deck.token}`;
  const shareUrl = `${await getRequestOrigin()}${sharePath}`;
  const updateAction = updateDeckAction.bind(null, deck.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold text-slate-900">{deck.title}</h1>
            {deck.isSample && (
              <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
                Sample deck
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600">
            Share the link below or update the deck content at any time.
            {deck.isSample && " We recommend duplicating or renaming the sample before sharing externally."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ToggleDeckStatusButton deckId={deck.id} active={deck.active} />
          <RegenerateLinkButton deckId={deck.id} />
          <DeleteDeckButton deckId={deck.id} deckTitle={deck.title} />
          <Link href="/admin" className="text-sm font-medium text-blue-600 hover:text-blue-500">
            Back to decks
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Share link</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <code
                  className="max-w-[360px] truncate rounded-lg bg-slate-100 px-2 py-1.5 text-xs text-slate-700"
                  title={shareUrl}
                >
                  {shareUrl}
                </code>
                <CopyButton
                  value={shareUrl}
                  label="Copy link"
                  successMessage="Share link copied"
                  size="sm"
                />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Password</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <code className="rounded-lg bg-slate-100 px-2 py-1.5 text-xs text-slate-700">
                  {deck.password?.trim() ? deck.password : "—"}
                </code>
                {deck.password?.trim() && (
                  <CopyButton
                    value={deck.password}
                    label="Copy"
                    successMessage="Password copied"
                    size="sm"
                  />
                )}
              </div>
            </div>
            {deck.additionalResourceUrl && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Additional resources
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <a
                    href={deck.additionalResourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="max-w-[320px] truncate text-xs font-medium text-blue-600 hover:text-blue-500"
                  >
                    {deck.additionalResourceUrl}
                  </a>
                </div>
              </div>
            )}
          </div>
          <div className="text-sm text-slate-500">
            Last updated {deck.updatedAt.toLocaleString()}
          </div>
        </div>
      </div>

      <DeckPreviewPanel
        deckId={deck.id}
        token={deck.token}
        password={deck.password}
        shareUrl={shareUrl}
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <DeckForm
          action={updateAction}
          submitLabel="Save changes"
          initialValues={{
            title: deck.title,
            description: deck.description ?? "",
            html: deck.html,
            password: deck.password,
            additionalResourceUrl: deck.additionalResourceUrl ?? "",
            active: deck.active,
          }}
        />
      </div>
    </div>
  );
}
