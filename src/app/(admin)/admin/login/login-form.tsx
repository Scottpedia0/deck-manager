"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface LoginFormProps {
  redirectTo: string;
  ownerEmail: string;
  allowGoogleSignIn: boolean;
  allowPasswordSignIn: boolean;
}

export function LoginForm({
  redirectTo,
  ownerEmail,
  allowGoogleSignIn,
  allowPasswordSignIn,
}: LoginFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleSignIn() {
    setErrorMessage(null);
    startTransition(() => {
      void signIn("google", { callbackUrl: redirectTo });
    });
  }

  function handlePasswordSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    startTransition(() => {
      void (async () => {
        const result = await signIn("credentials", {
          password,
          callbackUrl: redirectTo,
          redirect: false,
        });

        if (!result || result.error) {
          setErrorMessage("That password did not work.");
          return;
        }

        router.push(result.url ?? redirectTo);
        router.refresh();
      })();
    });
  }

  return (
    <div className="w-full rounded-[28px] border border-slate-300/70 bg-white/88 p-8 text-center shadow-[0_22px_56px_rgba(16,24,32,0.07)] backdrop-blur">
      <div className="text-left">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Owner access</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Open deck admin.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Sign in with {ownerEmail} through Google or use the shared admin password.
        </p>
      </div>
      {allowGoogleSignIn && (
        <Button
          type="button"
          className="mt-8 h-11 w-full bg-slate-950 shadow-[0_14px_32px_rgba(16,24,32,0.18)] hover:bg-slate-800"
          onClick={handleSignIn}
          loading={pending}
        >
          Continue with Google
        </Button>
      )}
      {allowGoogleSignIn && allowPasswordSignIn && (
        <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          <span>Password</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>
      )}
      {allowPasswordSignIn && (
        <form className="mt-6 space-y-3 text-left" onSubmit={handlePasswordSignIn}>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">Admin password</span>
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              placeholder="Enter password"
              className="rounded-2xl border-slate-300/80 bg-white/92 py-3"
              disabled={pending}
            />
          </label>
          <Button
            type="submit"
            className="h-11 w-full bg-slate-950 shadow-[0_14px_32px_rgba(16,24,32,0.18)] hover:bg-slate-800"
            loading={pending}
          >
            Continue with Password
          </Button>
        </form>
      )}
      {errorMessage && <p className="mt-4 text-sm text-rose-600">{errorMessage}</p>}
    </div>
  );
}
