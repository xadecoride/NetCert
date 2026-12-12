"use client";

import { cn } from "@/lib/utils";

/* v2: SectionReveal больше не анимирует появление секций (fade-up удалён
   из дизайна целиком). Компонент сохранён как обычный div-обёртка,
   чтобы не трогать все места использования. */
export function SectionReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return <div className={cn(className)}>{children}</div>;
}

export function FadeIn({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return <div className={cn(className)}>{children}</div>;
}
