"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

/* Кнопки v2: чертежная рамка, без glow. primary = Drawing Blue. */
const buttonVariants = cva(
  "relative inline-flex items-center justify-center rounded-md text-sm font-semibold transition-colors duration-150 " +
    "focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-emerald-500 focus-visible:outline-offset-2 " +
    "disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-emerald-500 text-white hover:bg-emerald-600 border border-emerald-600",
        accent:
          "bg-cyan-500 text-white hover:bg-cyan-600 border border-cyan-600",
        secondary:
          "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 border border-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-700",
        outline:
          "border border-zinc-400 bg-transparent text-zinc-800 hover:bg-zinc-100 dark:border-zinc-500 dark:text-zinc-100 dark:hover:bg-zinc-800",
        ghost:
          "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800",
        glass:
          "sheet-frame text-zinc-900 hover:border-emerald-500 dark:text-zinc-100",
        danger:
          "bg-red-600 text-white hover:bg-red-700 border border-red-700",
        link:
          "text-emerald-600 underline-offset-4 hover:underline dark:text-emerald-400 border-0",
      },
      size: {
        sm: "h-9 px-3 text-xs",
        md: "h-10 px-4",
        lg: "h-12 px-6 text-base",
        xl: "h-14 px-8 text-lg",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }), loading && "overflow-hidden")}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <span className="absolute inset-0 -translate-x-full animate-[button-loading_1.2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        )}
        <span className="relative inline-flex items-center gap-2">{children}</span>
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
