"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface CopyButtonProps {
  value: string;
  label?: string;
  successMessage?: string;
  size?: "md" | "sm";
}

export function CopyButton({
  value,
  label = "Copy",
  successMessage = "Copied to clipboard",
  size = "md",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(successMessage);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Failed to copy", error);
      toast.error("Unable to copy. Try again.");
    }
  }

  return (
    <Button type="button" variant="secondary" size={size} onClick={handleCopy}>
      {copied ? "Copied" : label}
    </Button>
  );
}
