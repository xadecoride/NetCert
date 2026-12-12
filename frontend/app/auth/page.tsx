"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Key, KeyReturn, Plus } from "@phosphor-icons/react";
import { useAuth } from "@/lib/auth-context";
import { useTranslation } from "@/lib/i18n/context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TokenReveal } from "@/components/auth/TokenReveal";

type Mode = "enter" | "create";

export default function AuthPage() {
  const router = useRouter();
  const { loginWithToken, createToken, adoptToken } = useAuth();
  const { t } = useTranslation();

  const [mode, setMode] = useState<Mode>("enter");
  const [tokenInput, setTokenInput] = useState("");
  const [issued, setIssued] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEnter = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const value = tokenInput.trim();
    if (!/^[A-Za-z0-9_-]{43}$/.test(value)) {
      setError(t("auth.invalidToken"));
      return;
    }
    setLoading(true);
    try {
      await loginWithToken(tokenInput.trim());
      router.push("/dashboard");
    } catch {
      setError(t("auth.invalidToken"));
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    setError("");
    setLoading(true);
    try {
      const resp = await createToken();
      setIssued(resp.token);
    } catch {
      setError(t("auth.invalidToken"));
    } finally {
      setLoading(false);
    }
  };

  const handleAdopt = async () => {
    if (!issued) return;
    setLoading(true);
    try {
      await adoptToken(issued);
      router.push("/dashboard");
    } catch {
      setError(t("auth.invalidToken"));
      setIssued(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-5xl items-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="hud-panel grid w-full overflow-hidden lg:grid-cols-[1.1fr_1fr]"
      >
        {/* Левая часть — лист пояснения */}
        <div className="hidden flex-col justify-center px-8 py-10 lg:flex">
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-coal-900 dark:text-coal-50">
            {t("auth.tokenTitle")}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-coal-600 dark:text-coal-300">
            {t("auth.tokenSubtitle")}
          </p>
          <div className="tick-rule mt-8 h-[7px] w-full max-w-md text-coal-400 dark:text-coal-500" aria-hidden="true" />
          <p className="mt-6 max-w-md border-l-2 border-red-500 py-1 pl-4 text-sm leading-relaxed text-coal-600 dark:text-coal-300">
            {t("auth.tokenWarning")}
          </p>
        </div>

        {/* Правая часть — пульт ввода */}
        <div className="border-t-2 border-coal-900 p-6 dark:border-coal-100 sm:p-8 lg:border-l-2 lg:border-t-0" role="region" aria-label={t("auth.tokenTitle")}>
          <h1 className="font-display text-3xl font-extrabold text-coal-900 dark:text-coal-50 lg:hidden">
            {t("auth.tokenTitle")}
          </h1>
          <p className="mt-2 text-sm text-coal-600 dark:text-coal-400 lg:mt-0">{t("auth.tokenSubtitle")}</p>

          {issued && mode === "create" ? (
            <div className="mt-6">
              <TokenReveal token={issued} onConfirm={handleAdopt} confirming={loading} />
              <button
                type="button"
                onClick={() => { setIssued(null); setMode("enter"); }}
                className="mt-4 text-sm text-signal-700 underline-offset-4 hover:underline dark:text-signal-400"
              >
                {t("auth.backToToken")}
              </button>
            </div>
          ) : mode === "enter" ? (
            <form onSubmit={handleEnter} className="mt-6 space-y-4">
              {error && (
                <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-500/10 dark:text-red-300">
                  {error}
                </div>
              )}
              <Input
                label={t("auth.enterToken")}
                placeholder={t("auth.tokenPlaceholder")}
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                required
                autoComplete="off"
                spellCheck={false}
                className="font-mono"
                aria-label={t("auth.enterToken")}
              />
              <div className="flex items-center justify-between text-[11px] text-coal-500 dark:text-coal-400">
                <span className="font-mono">base64url · 32 bytes</span>
                <span className="font-mono tabular-nums" aria-live="polite">{tokenInput.trim().length}/43</span>
              </div>
              <Button type="submit" size="lg" className="w-full" loading={loading} disabled={!tokenInput.trim()}>
                <KeyReturn size={18} aria-hidden="true" />
                {t("auth.connect")}
              </Button>
              <p className="text-sm text-coal-500 dark:text-coal-400">
                {t("auth.noTokenYet")}{" "}
                <button
                  type="button"
                  onClick={() => { setMode("create"); setError(""); }}
                  className="font-medium text-signal-700 underline-offset-4 hover:underline dark:text-signal-400"
                >
                  {t("auth.createToken")}
                </button>
              </p>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              {error && (
                <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-500/10 dark:text-red-300">
                  {error}
                </div>
              )}
              <p className="text-sm leading-relaxed text-coal-600 dark:text-coal-400">{t("auth.tokenWarning")}</p>
              <Button type="button" size="lg" className="w-full" onClick={handleCreate} loading={loading}>
                <Plus size={18} aria-hidden="true" />
                {loading ? t("auth.creatingToken") : t("auth.createToken")}
              </Button>
              <p className="text-sm text-coal-500 dark:text-coal-400">
                {t("auth.haveToken")}{" "}
                <button
                  type="button"
                  onClick={() => { setMode("enter"); setError(""); }}
                  className="font-medium text-signal-700 underline-offset-4 hover:underline dark:text-signal-400"
                >
                  <Key size={14} className="inline" aria-hidden="true" /> {t("auth.enterToken")}
                </button>
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
