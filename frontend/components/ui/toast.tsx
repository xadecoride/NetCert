"use client";

import { Toaster as SonnerToaster, toast as sonnerToast } from "sonner";

export const Toaster = () => (
  <SonnerToaster
    position="bottom-right"
    toastOptions={{
      className:
        "bg-white dark:bg-coal-900 border border-coal-300 dark:border-coal-600 text-coal-900 dark:text-coal-100 shadow-sm rounded-md",
    }}
  />
);

export const toast = sonnerToast;
