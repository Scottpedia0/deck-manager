import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-b from-slate-50 via-white to-slate-100 px-6 py-24 text-center">
      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
        Deck Manager
      </span>
      <h1 className="max-w-2xl text-4xl font-semibold text-slate-900 sm:text-5xl">
        Manage and share HTML decks from one private dashboard.
      </h1>
      <p className="max-w-2xl text-balance text-base text-slate-600 sm:text-lg">
        Sign in with the allowed Google account or the admin password, paste deck HTML, and publish share links instantly.
      </p>
      <Link
        href="/admin/login"
        className="inline-flex h-11 items-center justify-center rounded-full bg-blue-600 px-6 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500"
      >
        Open Deck Admin
      </Link>
    </main>
  );
}
