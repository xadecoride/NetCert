"use client";

import { useState } from "react";
import { Check, Copy, DownloadSimple, Warning } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/context";

interface TokenRevealProps {
  token: string;
  onConfirm: () => void;
  confirming?: boolean;
}

/**
 * Одноразовый показ свежевыпущенного токена: сервер больше его не покажет.
 * Копирование / скачивание файлом / чекбокс «сохранил» — до подтверждения.
 */
export function TokenReveal({ token, onConfirm, confirming = false }: TokenRevealProps) {
  const { t } = useTranslation();
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
    } catch {
      // clipboard недоступен — поле остаётся доступным для ручного копирования
    }
  };

  const download = () => {
    const blob = new Blob([`NetCert token\n${token}\n`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "netcert-token.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4" data-testid="token-reveal">
      <div className="flex items-start gap-2 rounded-md border-2 border-red-500/60 bg-red-50 p-3 text-sm text-red-800 dark:border-red-500/50 dark:bg-red-950 dark:text-red-200">
        <Warning className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
        <p>{t("auth.tokenWarning")}</p>
      </div>

      <div>
        <label htmlFor="issued-token" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {t("auth.tokenTitle")}
        </label>
        <input
          id="issued-token"
          readOnly
          value={token}
          onFocus={(e) => e.target.select()}
          className="w-full rounded-md border-2 border-zinc-900 bg-white px-4 py-3 font-mono text-base tracking-wide text-zinc-900 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-zinc-100 dark:bg-zinc-900 dark:text-zinc-50"
        />
      </div>

      <div className="cut-line pt-4" aria-hidden="true" />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={copy}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {t("auth.copyToken")}
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={download}>
          <DownloadSimple size={16} aria-hidden="true" />
          {t("auth.downloadToken")}
        </Button>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          checked={saved}
          onChange={(e) => setSaved(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300 accent-amber-500"
        />
        {t("auth.savedToken")}
      </label>

      <Button type="button" size="lg" className="w-full" disabled={!saved || confirming} loading={confirming} onClick={onConfirm}>
        {t("auth.useToken")}
      </Button>
    </div>
  );
}
