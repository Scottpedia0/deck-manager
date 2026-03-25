export default function DeckNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-16">
      <div className="max-w-md rounded-2xl bg-slate-900 px-8 py-10 text-center text-slate-200 shadow-xl">
        <h1 className="text-2xl font-semibold text-white">Deck unavailable</h1>
        <p className="mt-3 text-sm text-slate-400">
          This share link may be incorrect, expired, or the deck has been deactivated by the team.
        </p>
      </div>
    </main>
  );
}
