import type { ReactNode } from "react";
import Link from "next/link";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { requireUser } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const primaryLabel = user.name?.trim() || user.email || "Signed in";
  const secondaryLabel = user.name && user.email ? user.email : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/admin" className="text-lg font-semibold text-slate-900">
            Deck Manager
          </Link>
          <div className="flex items-center gap-5 text-sm text-slate-600">
            <Link
              href="/admin/decks/new"
              className="hidden text-sm font-medium text-blue-600 hover:text-blue-500 sm:inline"
            >
              New deck
            </Link>
            <div className="hidden min-w-[160px] flex-col items-end text-right leading-tight sm:flex">
              <span className="text-sm font-medium text-slate-900">{primaryLabel}</span>
              {secondaryLabel && <span className="text-xs text-slate-500">{secondaryLabel}</span>}
            </div>
            <SignOutButton className="text-sm font-medium text-slate-600 hover:text-slate-900" />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
