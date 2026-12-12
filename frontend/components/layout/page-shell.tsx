"use client";

import { cn } from "@/lib/utils";

/* v2: без fade/stagger на каждой секции — движение только по действию. */
export function PageShell({
  children,
  className,
  bare = false,
}: {
  children: React.ReactNode;
  className?: string;
  bare?: boolean;
}) {
  return (
    <div
      className={cn(
        "container-page px-4 sm:px-6 lg:px-8",
        bare ? "" : "py-8 pb-24 md:pb-8",
        className
      )}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  badge,
  title,
  subtitle,
  children,
  className,
}: {
  badge?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-8 md:mb-10", className)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          {badge && <div className="mb-3">{badge}</div>}
          <h1 className="font-display text-[1.65rem] font-bold leading-[1.15] tracking-tight text-coal-900 dark:text-coal-50 md:text-4xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-coal-600 dark:text-coal-300 md:text-lg">
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </div>
      {/* Hairline-разделитель HUD + сигнальный сегмент под заголовком */}
      <div className="relative mt-5 border-t border-coal-200 dark:border-coal-800" aria-hidden="true">
        <div className="absolute -top-px left-0 h-[2px] w-14 bg-signal-500" />
      </div>
    </div>
  );
}
