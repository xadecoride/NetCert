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
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-[2.75rem] md:leading-[1.05]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-zinc-600 dark:text-zinc-300 md:text-lg">
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </div>
      {/* Размерная линия под заголовком: двойное правило чертежа */}
      <div className="mt-5 border-t-2 border-zinc-900 dark:border-zinc-100" aria-hidden="true">
        <div className="dimension-line mt-1 h-[7px] text-zinc-400 dark:text-zinc-500" />
      </div>
    </div>
  );
}
