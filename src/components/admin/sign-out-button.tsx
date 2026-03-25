"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";

interface SignOutButtonProps {
  className?: string;
}

export function SignOutButton({ className }: SignOutButtonProps = {}) {
  const [pending, startTransition] = useTransition();

  async function handleSignOut() {
    startTransition(async () => {
      try {
        await signOut({ callbackUrl: "/admin/login" });
        toast.success("Signed out");
      } catch (error) {
        console.error(error);
        toast.error("Unable to sign out. Please retry.");
      }
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={handleSignOut}
      loading={pending}
      className={className}
    >
      Sign out
    </Button>
  );
}
