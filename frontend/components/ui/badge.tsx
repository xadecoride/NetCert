import * as React from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

/* Бейджи v2 — пластины спецификации: квадратные, без pill-стекла. */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-signal-300 bg-signal-50 text-signal-700 dark:border-signal-700 dark:bg-signal-950 dark:text-signal-300",
        secondary:
          "border-coal-300 bg-coal-100 text-coal-700 dark:border-coal-600 dark:bg-coal-800 dark:text-coal-300",
        outline:
          "border-coal-400 text-coal-600 dark:border-coal-500 dark:text-coal-400",
        success:
          "border-signal-600/40 bg-signal-50 text-signal-700 dark:border-signal-500/40 dark:bg-signal-950 dark:text-signal-300",
        warning:
          "border-amber-500/50 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-950 dark:text-amber-300",
        danger:
          "border-red-500/50 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-950 dark:text-red-300",
        info:
          "border-mint-500/50 bg-mint-50 text-mint-700 dark:border-mint-500/40 dark:bg-mint-950 dark:text-mint-300",
        juniper:
          "border-signal-600/40 bg-signal-50 text-signal-700 dark:border-signal-500/40 dark:bg-signal-950 dark:text-signal-300",
        cisco:
          "border-mint-600/40 bg-mint-50 text-mint-700 dark:border-mint-500/40 dark:bg-mint-950 dark:text-mint-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  pulse?: boolean;
}

function Badge({ className, variant, pulse, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current" />
        </span>
      )}
      {props.children}
    </div>
  );
}

export { Badge, badgeVariants };
