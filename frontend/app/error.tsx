"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();

  useEffect(() => {
    console.error("Global error boundary caught:", error.message);
  }, [error]);

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-coal-50 px-4 dark:bg-coal-1000">
      <div className="hud-panel w-full max-w-md p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-coal-900 dark:text-coal-50">
            Something went wrong
          </h2>
          <span className="shrink-0 -rotate-2 border-2 border-red-600 px-2 py-0.5 font-mono text-sm font-bold text-red-600 dark:border-red-400 dark:text-red-400">RETURNED</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-coal-600 dark:text-coal-300">
          We could not load this page. This is usually a temporary issue with the network or server.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={() => reset()} size="md">
            Try again
          </Button>
          <Button onClick={() => router.push("/")} variant="outline" size="md">
            Go home
          </Button>
        </div>
      </div>
    </div>
  );
}
