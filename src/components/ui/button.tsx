import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "sm";
  loading?: boolean;
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center rounded-full font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 disabled:cursor-not-allowed disabled:opacity-60";

    type VariantKey = NonNullable<ButtonProps["variant"]>;
    const variants: Record<VariantKey, string> = {
      primary: "bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500",
      secondary: "bg-slate-200 text-slate-900 hover:bg-slate-300",
      ghost: "bg-transparent text-slate-700 hover:bg-slate-100",
    };

    type SizeKey = NonNullable<ButtonProps["size"]>;
    const sizes: Record<SizeKey, string> = {
      md: "h-10 px-4 text-sm",
      sm: "h-8 px-3 text-xs",
    };

    const loadingLabel = size === "sm" ? "…" : "Please wait…";

    return (
      <button
        ref={ref}
        className={cn(baseStyles, sizes[size], variants[variant], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? loadingLabel : children}
      </button>
    );
  }
);

Button.displayName = "Button";
