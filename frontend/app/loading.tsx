import { Spinner } from "@/components/ui/spinner";

export default function LoadingPage() {
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="flex flex-col items-center gap-4" role="status" aria-live="polite">
        <Spinner className="h-10 w-10" />
        <div className="dimension-line h-[7px] w-40 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
        <p className="font-mono text-sm text-zinc-500 dark:text-zinc-400">Loading...</p>
      </div>
    </div>
  );
}
