"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { PasswordGate } from "@/components/viewer/password-gate";
import { Button } from "@/components/ui/button";
import { toDownloadFileName } from "@/lib/utils";

interface DeckViewerProps {
  deckId: string;
  token: string;
  title: string;
  description?: string | null;
  additionalResourceUrl?: string | null;
  requiresPassword: boolean;
}

interface UnlockState {
  unlocked: boolean;
  password: string;
}

export function DeckViewer({ deckId, token, title, description, additionalResourceUrl, requiresPassword }: DeckViewerProps) {
  const [unlockState, setUnlockState] = useState<UnlockState>(() =>
    requiresPassword ? { unlocked: false, password: "" } : { unlocked: true, password: "" }
  );
  const [downloading, setDownloading] = useState(false);
  const lockedView = requiresPassword && !unlockState.unlocked;

  const fileName = useMemo(() => toDownloadFileName(title), [title]);

  const handleUnlock = useCallback(({ password }: { password: string }) => {
    setUnlockState({ unlocked: true, password });
  }, []);

  const handleDownload = useCallback(async () => {
    if (!unlockState.unlocked || downloading) {
      return;
    }

    setDownloading(true);
    const params = new URLSearchParams({ token });
    if (unlockState.password) {
      params.set("password", unlockState.password);
    }
    const endpoint = `/api/decks/${deckId}/pdf?${params.toString()}`;
    let attempts = 0;
    let lastError: unknown;
    let success = false;

    while (attempts < 2 && !success) {
      try {
        const response = await fetch(endpoint);
        if (!response.ok) {
          const errorText = await response.text();
          lastError = new Error(errorText || response.statusText);
          attempts += 1;
          continue;
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        success = true;
      } catch (error) {
        lastError = error;
        attempts += 1;
      }
    }

    setDownloading(false);

    if (!success) {
      console.error("Download failed", lastError);
      toast.error("Download failed. Try again.");
    }
  }, [deckId, downloading, fileName, token, unlockState.password, unlockState.unlocked]);

  return (
    <main className={lockedView ? "min-h-screen bg-[#e7eef5] text-slate-950" : "min-h-screen bg-slate-950"}>
      <div
        className={
          lockedView
            ? "mx-auto flex w-full max-w-[1120px] flex-col gap-5 px-5 py-12 sm:px-8"
            : "mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-10 sm:px-6"
        }
      >
        <header
          className={
            lockedView
              ? "mx-auto flex w-full max-w-[980px] flex-col gap-3 text-slate-950"
              : "flex flex-col gap-2 text-white"
          }
        >
          <p className={lockedView ? "text-xs font-semibold uppercase tracking-[0.14em] text-slate-500" : "text-xs uppercase tracking-wide text-slate-400"}>
            Shared deck
          </p>
          <h1
            className={
              lockedView
                ? "max-w-[14ch] text-[clamp(2.2rem,4vw,3.7rem)] font-semibold leading-[0.94] tracking-[-0.05em] text-slate-950"
                : "text-2xl font-semibold text-white sm:text-3xl"
            }
          >
            {title}
          </h1>
          {description && (
            <p className={lockedView ? "max-w-3xl text-base leading-7 text-slate-600" : "max-w-3xl text-sm text-slate-300"}>
              {description}
            </p>
          )}
        </header>
        <PasswordGate
          deckId={deckId}
          token={token}
          title={title}
          requiresPassword={requiresPassword}
          lockedView={lockedView}
          onUnlock={handleUnlock}
        />
        {!lockedView && (
          <div className="mt-1 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-4 text-sm">
            {additionalResourceUrl && (
              <a
                href={additionalResourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center justify-center rounded-full bg-white/10 px-5 font-semibold text-white transition hover:bg-white/20"
              >
                Additional resources
              </a>
            )}
            <Button
              type="button"
              variant="secondary"
              loading={downloading}
              disabled={!unlockState.unlocked || downloading}
              onClick={handleDownload}
              className="ml-auto"
            >
              Download deck
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
