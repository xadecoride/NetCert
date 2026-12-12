"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

/* Кнопки v2: чертежная рамка, без glow. primary = Drawing Blue. */
const buttonVariants = cva(
  "relative inline-flex items-center justify-center rounded-md text-sm font-semibold transition-colors duration-150 " +
    "focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-signal-500 focus-visible:outline-offset-2 " +
    "disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-signal-500 text-white hover:bg-signal-600 border border-signal-600",
        accent:
          "bg-mint-500 text-white hover:bg-mint-600 border border-mint-600",
        secondary:
          "bg-coal-100 text-coal-900 hover:bg-coal-200 border border-coal-300 dark:bg-coal-800 dark:text-coal-100 dark:border-coal-700 dark:hover:bg-coal-700",
        outline:
          "border border-coal-400 bg-transparent text-coal-800 hover:bg-coal-100 dark:border-coal-500 dark:text-coal-100 dark:hover:bg-coal-800",
        ghost:
          "text-coal-700 hover:bg-coal-100 dark:text-coal-300 dark:hover:bg-coal-800",
        panel:
          "hud-panel text-coal-900 hover:border-signal-500 dark:text-coal-100",
        danger:
          "bg-red-600 text-white hover:bg-red-700 border border-red-700",
        link:
          "text-signal-600 underline-offset-4 hover:underline dark:text-signal-400 border-0",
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
