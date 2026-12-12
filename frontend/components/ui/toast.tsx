"use client";

import { Toaster as SonnerToaster, toast as sonnerToast } from "sonner";

export const Toaster = () => (
  <SonnerToaster
    position="bottom-right"
    toastOptions={{
      className:
        "bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 text-zinc-900 dark:text-zinc-100 shadow-sm rounded-md",
    }}
  />
);

export const toast = sonnerToast;
