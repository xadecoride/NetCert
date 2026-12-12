import { Spinner } from "@/components/ui/spinner";

export default function LoadingPage() {
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-coal-50 dark:bg-coal-1000">
      <div className="flex flex-col items-center gap-4" role="status" aria-live="polite">
        <Spinner className="h-10 w-10" />
        <div className="tick-rule h-[7px] w-40 text-coal-400 dark:text-coal-500" aria-hidden="true" />
        <p className="font-mono text-sm text-coal-500 dark:text-coal-400">Loading...</p>
      </div>
    </div>
  );
}
