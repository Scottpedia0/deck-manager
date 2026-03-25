"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface PasswordGateProps {
  deckId: string;
  token: string;
  title: string;
  requiresPassword: boolean;
  lockedView?: boolean;
  onUnlock?: (payload: { password: string }) => void;
}

export function PasswordGate({
  deckId,
  token,
  title,
  requiresPassword,
  lockedView = false,
  onUnlock,
}: PasswordGateProps) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(!requiresPassword);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeHeight, setIframeHeight] = useState<number | null>(null);

  const iframeSrc = useMemo(() => {
    const search = new URLSearchParams({ token });
    if (requiresPassword && password) {
      search.set("password", password);
    }
    return `/api/decks/${deckId}/content?${search.toString()}`;
  }, [deckId, password, requiresPassword, token]);

  useEffect(() => {
    if (!requiresPassword) {
      onUnlock?.({ password: "" });
      setError(null);
      setUnlocked(true);
    }
  }, [requiresPassword, onUnlock]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !unlocked) return;

    const handleLoad = () => {
      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDoc) {
          // Inject CSS to enable scrolling and override fixed heights/min-heights
          // This ensures content taller than the iframe can scroll properly
          const styleId = "deck-scroll-override";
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
          
          // Measure the content height and update iframe height
          const contentHeight = iframeDoc.documentElement.scrollHeight;
          const minHeight = window.innerHeight * 0.8; // 80vh
          setIframeHeight(Math.max(contentHeight, minHeight));
        }
      } catch (error) {
        // Cross-origin or sandbox restrictions may prevent access
        console.warn("Could not access iframe content:", error);
      }
    };

    iframe.addEventListener("load", handleLoad);
    
    // If iframe already loaded, trigger immediately with a small delay
    // to ensure DOM is fully ready
    if (iframe.contentDocument?.readyState === "complete") {
      setTimeout(handleLoad, 0);
    }

    return () => {
      iframe.removeEventListener("load", handleLoad);
    };
  }, [unlocked, iframeSrc]);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!password) {
        setError("Password is required.");
        return;
      }

      const endpoint = `/api/decks/${deckId}/content?token=${encodeURIComponent(token)}&password=${encodeURIComponent(password)}`;

      try {
        setLoading(true);
        setError(null);
        const response = await fetch(endpoint, { method: "HEAD" });
        if (!response.ok) {
          setError("Incorrect password. Try again.");
          return;
        }
        setError(null);
        setUnlocked(true);
        onUnlock?.({ password });
      } catch (requestError) {
        console.error("Password check failed", requestError);
        setError("Unable to verify password. Please retry.");
      } finally {
        setLoading(false);
      }
    },
    [deckId, password, token, onUnlock]
  );

  return (
    <section
      className={
        unlocked
          ? "flex-1 overflow-auto rounded-2xl border border-slate-800 bg-slate-900 shadow-xl"
          : `mx-auto flex w-full ${lockedView ? "max-w-[980px] min-h-[420px]" : "max-w-xl min-h-[540px]"} items-center justify-center overflow-hidden rounded-[30px] border border-slate-300/80 bg-white/84 px-6 py-10 shadow-[0_24px_58px_rgba(16,24,32,0.07)] backdrop-blur`
      }
    >
      {unlocked ? (
        <iframe
          ref={iframeRef}
          key={iframeSrc}
          src={iframeSrc}
          title={title}
          sandbox="allow-scripts allow-forms allow-same-origin"
          className="w-full border-0 bg-white"
          style={{ height: iframeHeight ? `${iframeHeight}px` : '80vh' }}
        />
      ) : (
        <div className="w-full max-w-xl text-center text-slate-900">
          <div className="mx-auto flex max-w-md flex-col items-center">
            <span className="inline-flex items-center justify-center rounded-full border border-slate-300/80 bg-white/78 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 shadow-sm">
              Protected deck
            </span>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-slate-950">
              Enter the deck password
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">
              This link is protected. Enter the password you were given to view the deck.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="mx-auto mt-8 w-full max-w-md space-y-3 text-left">
            <label className="block space-y-2 text-left">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Password
              </span>
              <Input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error) {
                    setError(null);
                  }
                }}
                className="rounded-2xl border-slate-300/80 bg-white/92 px-5 py-4 text-left text-base text-slate-950 placeholder:text-slate-400 focus:border-slate-400 focus-visible:ring-slate-300/60"
                autoFocus
              />
            </label>
            {error && <p className="text-center text-sm font-medium text-rose-600">{error}</p>}
            <Button
              type="submit"
              loading={loading}
              className="h-12 w-full bg-slate-950 shadow-[0_14px_32px_rgba(16,24,32,0.18)] hover:bg-slate-800"
            >
              View deck
            </Button>
          </form>
          {lockedView && (
            <p className="mx-auto mt-5 max-w-md text-center text-xs uppercase tracking-[0.14em] text-slate-500">
              Need the password? Ask the person who sent the link.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
