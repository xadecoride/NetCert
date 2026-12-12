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
import { SignalTrace } from "@/components/motion/SignalTrace";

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
        className="grid w-full gap-8 lg:grid-cols-[1.1fr_1fr]"
      >
        {/* Левая часть — «фасад прибора»: заголовок и сигнатура-трейс */}
        <div className="hidden flex-col justify-center lg:flex">
          <div className="mb-6 flex items-center gap-2" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          </div>
          <h1 className="font-display text-5xl leading-tight text-zinc-900 dark:text-zinc-50">
            {t("auth.tokenTitle")}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t("auth.tokenSubtitle")}
          </p>
          <SignalTrace className="mt-8 w-full max-w-md" />
          <p className="mt-6 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-500">
            {t("auth.tokenWarning")}
          </p>
        </div>

        {/* Правая часть — пульт ввода */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8" role="region" aria-label={t("auth.tokenTitle")}>
          <h1 className="font-display text-3xl text-zinc-900 dark:text-zinc-50 lg:hidden">
            {t("auth.tokenTitle")}
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 lg:mt-0">{t("auth.tokenSubtitle")}</p>

          {issued && mode === "create" ? (
            <div className="mt-6">
              <TokenReveal token={issued} onConfirm={handleAdopt} confirming={loading} />
              <button
                type="button"
                onClick={() => { setIssued(null); setMode("enter"); }}
                className="mt-4 text-sm text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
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
              <Button type="submit" size="lg" className="w-full" loading={loading} disabled={!tokenInput.trim()}>
                <KeyReturn size={18} aria-hidden="true" />
                {t("auth.connect")}
              </Button>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {t("auth.noTokenYet")}{" "}
                <button
                  type="button"
                  onClick={() => { setMode("create"); setError(""); }}
                  className="font-medium text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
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
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{t("auth.tokenWarning")}</p>
              <Button type="button" size="lg" className="w-full" onClick={handleCreate} loading={loading}>
                <Plus size={18} aria-hidden="true" />
                {loading ? t("auth.creatingToken") : t("auth.createToken")}
              </Button>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {t("auth.haveToken")}{" "}
                <button
                  type="button"
                  onClick={() => { setMode("enter"); setError(""); }}
                  className="font-medium text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400"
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
