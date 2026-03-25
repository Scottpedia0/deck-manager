import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ADMIN_EMAIL, isGoogleSignInEnabled, isPasswordSignInEnabled } from "@/lib/admin-access";
import { LoginForm } from "./login-form";

interface LoginPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function sanitizeRedirect(input: string | undefined) {
  if (!input || !input.startsWith("/admin")) {
    return "/admin";
  }
  return input;
}

export default async function LoginPage(props: LoginPageProps) {
  const resolvedSearchParams = (await props.searchParams) ?? {};
  const redirectParam = resolvedSearchParams?.redirect;
  const redirectTo = sanitizeRedirect(
    typeof redirectParam === "string"
      ? redirectParam
      : Array.isArray(redirectParam)
        ? redirectParam[0]
        : undefined
  );

  const session = await auth();
  if (session) {
    redirect(redirectTo);
  }

  return (
    <main
      className="flex min-h-screen items-center justify-center px-4 py-20 text-slate-900"
      style={{
        background:
          "radial-gradient(circle at top left, rgba(164,190,213,0.18), transparent 24%), radial-gradient(circle at 84% 2%, rgba(196,208,221,0.12), transparent 18%), linear-gradient(180deg, #f7fafc 0%, #e7eef5 100%)",
      }}
    >
      <div className="flex w-full max-w-md flex-col gap-4">
        <span className="inline-flex w-fit items-center justify-center rounded-full border border-slate-300/70 bg-white/78 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 shadow-sm">
          Deck Manager
        </span>
        <LoginForm
          redirectTo={redirectTo}
          ownerEmail={ADMIN_EMAIL}
          allowGoogleSignIn={isGoogleSignInEnabled()}
          allowPasswordSignIn={isPasswordSignInEnabled()}
        />
      </div>
    </main>
  );
}
