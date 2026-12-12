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
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-zinc-50 px-4 dark:bg-zinc-950">
      <div className="sheet-frame w-full max-w-md p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Something went wrong
          </h2>
          <span className="stamp shrink-0 text-sm font-bold text-red-600 dark:text-red-400">RETURNED</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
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
