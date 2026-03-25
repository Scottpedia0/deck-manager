"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

interface DeckPreviewPanelProps {
  deckId: string;
  token: string;
  password?: string;
  shareUrl: string;
}

export function DeckPreviewPanel({
  deckId,
  token,
  password,
  shareUrl,
}: DeckPreviewPanelProps) {
  const [open, setOpen] = useState(false);
  const [iframeHeight, setIframeHeight] = useState<number | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const previewSrc = useMemo(() => {
    const params = new URLSearchParams({ token });
    if (password?.trim()) {
      params.set("password", password.trim());
    }
    return `/api/decks/${deckId}/content?${params.toString()}`;
  }, [deckId, password, token]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !open) {
      return;
    }

    const handleLoad = () => {
      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!iframeDoc) {
          return;
        }

        const styleId = "admin-preview-scroll-override";
        let overrideStyle = iframeDoc.getElementById(styleId);
        if (!overrideStyle) {
          overrideStyle = iframeDoc.createElement("style");
          overrideStyle.id = styleId;
          overrideStyle.textContent = `
            html, body {
              overflow: visible !important;
              height: auto !important;
              max-height: none !important;
              min-height: 0 !important;
            }
            main, [role='main'], section, article {
              min-height: 0 !important;
              height: auto !important;
            }
          `;
          iframeDoc.head.appendChild(overrideStyle);
        }

        const contentHeight = iframeDoc.documentElement.scrollHeight;
        const minHeight = window.innerHeight * 0.72;
        setIframeHeight(Math.max(contentHeight, minHeight));
      } catch (error) {
        console.warn("Could not measure deck preview height", error);
      }
    };

    iframe.addEventListener("load", handleLoad);
    if (iframe.contentDocument?.readyState === "complete") {
      setTimeout(handleLoad, 0);
    }

    return () => {
      iframe.removeEventListener("load", handleLoad);
    };
  }, [open, previewSrc]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Saved deck preview
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Preview the currently published deck without leaving admin. Save changes first to
            refresh this view.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" onClick={() => setOpen((value) => !value)}>
            {open ? "Hide preview" : "Preview deck"}
          </Button>
          <a
            href={shareUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center justify-center rounded-full px-4 text-sm font-semibold text-blue-600 transition hover:bg-slate-100 hover:text-blue-500"
          >
            Open share page
          </a>
        </div>
      </div>

      {open && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
          <iframe
            ref={iframeRef}
            src={previewSrc}
            title="Saved deck preview"
            sandbox="allow-scripts allow-forms allow-same-origin"
            className="w-full border-0 bg-white"
            style={{ height: iframeHeight ? `${iframeHeight}px` : "72vh" }}
          />
        </div>
      )}
    </div>
  );
}
