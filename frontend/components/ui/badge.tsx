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
          "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
        secondary:
          "border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
        outline:
          "border-zinc-400 text-zinc-600 dark:border-zinc-500 dark:text-zinc-400",
        success:
          "border-emerald-600/40 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950 dark:text-emerald-300",
        warning:
          "border-amber-500/50 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-950 dark:text-amber-300",
        danger:
          "border-red-500/50 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-950 dark:text-red-300",
        info:
          "border-cyan-500/50 bg-cyan-50 text-cyan-700 dark:border-cyan-500/40 dark:bg-cyan-950 dark:text-cyan-300",
        juniper:
          "border-emerald-600/40 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950 dark:text-emerald-300",
        cisco:
          "border-cyan-600/40 bg-cyan-50 text-cyan-700 dark:border-cyan-500/40 dark:bg-cyan-950 dark:text-cyan-300",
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
