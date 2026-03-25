"use client";

import { useActionState, useCallback, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { DeckActionState } from "@/app/(admin)/admin/(dashboard)/decks/actions";

interface DeckFormProps {
  action: (state: DeckActionState, formData: FormData) => Promise<DeckActionState>;
  initialValues?: {
    title?: string;
    description?: string;
    html?: string;
    password?: string;
    additionalResourceUrl?: string;
    active?: boolean;
  };
  submitLabel: string;
  showActiveToggle?: boolean;
}

export function DeckForm({ action, initialValues, submitLabel, showActiveToggle = true }: DeckFormProps) {
  const router = useRouter();
  const [state, formAction] = useActionState(action, { success: false } as DeckActionState);
  const [password, setPassword] = useState(initialValues?.password ?? "");
  const [formValues, setFormValues] = useState(() => ({
    title: initialValues?.title ?? "",
    description: initialValues?.description ?? "",
    html: initialValues?.html ?? "",
    additionalResourceUrl: initialValues?.additionalResourceUrl ?? "",
    active: initialValues?.active ?? true,
  }));

  useEffect(() => {
    if (state?.success) {
      toast.success("Deck saved");
      if (state.redirectTo) {
        router.replace(state.redirectTo);
        router.refresh();
      }
    }
    if (state?.error) {
      toast.error(state.error);
    }
  }, [router, state?.error, state?.redirectTo, state?.success]);

  useEffect(() => {
    setPassword(initialValues?.password ?? "");
  }, [initialValues?.password]);

  useEffect(() => {
    setFormValues({
      title: initialValues?.title ?? "",
      description: initialValues?.description ?? "",
      html: initialValues?.html ?? "",
      additionalResourceUrl: initialValues?.additionalResourceUrl ?? "",
      active: initialValues?.active ?? true,
    });
  }, [
    initialValues?.title,
    initialValues?.description,
    initialValues?.html,
    initialValues?.additionalResourceUrl,
    initialValues?.active,
  ]);

  const handleGeneratePassword = useCallback(() => {
    const charset = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@$!?";
    const length = 12;
    const values = new Uint8Array(length);
    window.crypto.getRandomValues(values);
    const generated = Array.from(values, (value) => charset[value % charset.length]).join("");
    setPassword(generated);
    toast.success("Password generated");
  }, []);

  const handleCopyPassword = useCallback(async () => {
    if (!password) {
      toast.error("Password is empty");
      return;
    }
    try {
      await navigator.clipboard.writeText(password);
      toast.success("Password copied");
    } catch (error) {
      console.error("Failed to copy password", error);
      toast.error("Unable to copy password");
    }
  }, [password]);

  return (
    <form action={formAction} className="space-y-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_3fr]">
        <div className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium text-slate-700">
              Title
            </label>
            <Input
              id="title"
              name="title"
              value={formValues.title}
              onChange={(event) => setFormValues((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="Client kickoff deck"
              required
            />
            {state?.fieldErrors?.title && (
              <p className="text-xs font-medium text-rose-600">{state.fieldErrors.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium text-slate-700">
              Short description <span className="text-slate-400">(optional)</span>
            </label>
            <Textarea
              id="description"
              name="description"
              className="min-h-[100px]"
              value={formValues.description}
              onChange={(event) => setFormValues((prev) => ({ ...prev, description: event.target.value }))}
              placeholder="Executive summary for Acme Corp Q4 review"
            />
            {state?.fieldErrors?.description && (
              <p className="text-xs font-medium text-rose-600">{state.fieldErrors.description}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-slate-700">
              Share password <span className="text-slate-400">(optional)</span>
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Input
                id="password"
                name="password"
                type="text"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Provide the password viewers must enter"
                className="sm:flex-1"
              />
              <div className="flex flex-1 gap-2 sm:flex-none">
                <Button type="button" variant="secondary" className="flex-1 sm:flex-none" onClick={handleGeneratePassword}>
                  Generate password
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="flex-1 sm:flex-none"
                  onClick={handleCopyPassword}
                >
                  Copy password
                </Button>
              </div>
            </div>
            {state?.fieldErrors?.password && (
              <p className="text-xs font-medium text-rose-600">{state.fieldErrors.password}</p>
            )}
            <p className="text-xs text-slate-500">
              Leave blank to share publicly. Add or regenerate a password anytime to require viewers to unlock the deck.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="additionalResourceUrl" className="text-sm font-medium text-slate-700">
              Additional resources link <span className="text-slate-400">(optional)</span>
            </label>
            <Input
              id="additionalResourceUrl"
              name="additionalResourceUrl"
              type="url"
              value={formValues.additionalResourceUrl}
              onChange={(event) => setFormValues((prev) => ({ ...prev, additionalResourceUrl: event.target.value }))}
              placeholder="https://company.com/resources"
              inputMode="url"
            />
            {state?.fieldErrors?.additionalResourceUrl && (
              <p className="text-xs font-medium text-rose-600">{state.fieldErrors.additionalResourceUrl}</p>
            )}
            <p className="text-xs text-slate-500">
              We show an Additional resources button on the share page when this field is set.
            </p>
          </div>

          {showActiveToggle && (
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                name="active"
                checked={formValues.active}
                onChange={(event) => setFormValues((prev) => ({ ...prev, active: event.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Deck is active and shareable
            </label>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="html" className="text-sm font-medium text-slate-700">
            Exported deck HTML
          </label>
          <Textarea
            id="html"
            name="html"
            required
            className="min-h-[420px] font-mono text-xs"
            value={formValues.html}
            onChange={(event) => setFormValues((prev) => ({ ...prev, html: event.target.value }))}
            placeholder="Paste the full HTML output from your slide builder."
          />
          {state?.fieldErrors?.html && (
            <p className="text-xs font-medium text-rose-600">{state.fieldErrors.html}</p>
          )}
          <p className="text-xs text-slate-500">
            We store the raw HTML exactly as provided and serve it inside an isolated iframe. Maximum size: 2 MB.
          </p>
          <p className="text-xs text-slate-500">
            PDF downloads look for common slide wrappers like <code>.slide</code>, <code>.page</code>, <code>[data-slide]</code>, <code>[data-page]</code>, <code>.slides &gt; *</code>, or plain <code>section</code> elements. If nothing matches we automatically fall back to the top-level layout.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <FormSubmitButton>{submitLabel}</FormSubmitButton>
      </div>
    </form>
  );
}

function FormSubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" loading={pending}>
      {children}
    </Button>
  );
}
