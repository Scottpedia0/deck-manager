import Link from "next/link";
import { getDecks } from "@/lib/decks";
import { CopyButton } from "@/components/ui/copy-button";
import { getRequestOrigin } from "@/lib/origin";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function AdminDashboardPage() {
  const user = await requireUser();
  const decks = await getDecks();
  const origin = await getRequestOrigin();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Decks</h1>
          <p className="text-sm text-slate-600">
            Create, update, and share decks tied to {user.name ?? user.email ?? "your account"}.
          </p>
        </div>
        <Link
          href="/admin/decks/new"
          className="inline-flex h-10 items-center justify-center rounded-full bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
        >
          New deck
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Share link</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {decks.length === 0 ? (
              <tr>
                <td className="px-4 py-10 text-center text-sm text-slate-500" colSpan={5}>
                  No decks yet. Sign in with Google to receive starter sample decks or create your first deck manually.
                </td>
              </tr>
            ) : (
              decks.map((deck) => {
                const sharePath = `/share/${deck.token}`;
                const shareUrl = `${origin}${sharePath}`;
                return (
                  <tr key={deck.id}>
                    <td className="px-4 py-4 align-top">
                      <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                        <span>{deck.title}</span>
                        {deck.isSample && (
                          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                            Sample
                          </span>
                        )}
                      </div>
                      {deck.description && (
                        <p className="mt-1 text-xs text-slate-500">{deck.description}</p>
                      )}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <div className="space-y-4">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            Share link
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <code
                              className="max-w-[340px] truncate rounded-lg bg-slate-100 px-2 py-1.5 text-xs text-slate-700"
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
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            Password
                          </p>
                          <div className="mt-1 flex items-center gap-2">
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
                      </div>
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-slate-600">
                      {formatDate(deck.updatedAt)}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${deck.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}
                      >
                        {deck.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-4 align-top text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/decks/${deck.id}`}
                          className="text-sm font-medium text-blue-600 hover:text-blue-500"
                        >
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
