import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/* Подсказка хоткея в интерфейсе (приём из QuestLog). */
export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex min-w-4 items-center justify-center rounded-sm border border-coal-300 bg-coal-100 px-1 font-mono text-[10px] leading-[18px] text-coal-600 dark:border-coal-700 dark:bg-coal-900 dark:text-coal-300",
        className
      )}
      {...props}
    />
  );
}
