"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Desktop, Globe, Key, Moon, Shield, SignOut, Sun, Check, Warning, X } from "@phosphor-icons/react";
import { useAuth } from "@/lib/auth-context";
import { useTranslation } from "@/lib/i18n/context";
import { PageShell, PageHeader } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Badge } from "@/components/ui/badge";
import { CardHeader, CardTitle, CardDescription, CardContent, Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TokenReveal } from "@/components/auth/TokenReveal";

const NOTIF_KEY = "netcert_notifications";
const springQuick = { type: "spring" as const, stiffness: 400, damping: 25 };

function Alert({ type, message, onDismiss }: { type: "success" | "error"; message: string; onDismiss?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={springQuick}
      className={`flex items-start gap-2 rounded-md px-4 py-3 text-sm ${
        type === "success"
          ? "bg-signal-50 text-signal-700 dark:bg-signal-900/20 dark:text-signal-300"
          : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300"
      }`}
    >
      {type === "success" ? (
        <Check className="h-4 w-4 mt-0.5 shrink-0" weight="bold" />
      ) : (
        <Warning className="h-4 w-4 mt-0.5 shrink-0" weight="fill" />
      )}
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="shrink-0 rounded-md p-1 hover:bg-black/5 dark:hover:bg-white/5 transition-colors" aria-label="Dismiss">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </motion.div>
  );
}

function Toggle({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (c: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-coal-900 dark:text-coal-100">{label}</p>
        {description && <p className="text-xs text-coal-500 dark:text-coal-400 mt-0.5">{description}</p>}
      </div>
      <div className="relative inline-flex items-center shrink-0">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
        <div className="w-11 h-6 rounded-full transition-colors duration-200 bg-coal-200 peer-checked:bg-signal-500 dark:bg-coal-700 dark:peer-checked:bg-signal-500" />
        <div className="absolute top-1 left-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 peer-checked:translate-x-5" />
      </div>
    </label>
  );
}

function ChoiceButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
        active
          ? "bg-signal-500 text-white"
          : "bg-coal-100 text-coal-600 hover:bg-coal-200 dark:bg-coal-800 dark:text-coal-400 dark:hover:bg-coal-700"
      }`}
    >
      {children}
    </button>
  );
}

export default function SettingsPage() {
  const { user, isAuthenticated, loading: authLoading, logout, createToken, adoptToken } = useAuth();
  const { t, locale, setLocale } = useTranslation();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issuedToken, setIssuedToken] = useState<string | null>(null);
  const [issuing, setIssuing] = useState(false);
  const [adopting, setAdopting] = useState(false);

  const [notifExamReminders, setNotifExamReminders] = useState(true);
  const [notifWeeklyReport, setNotifWeeklyReport] = useState(true);
  const [notifNewQuestions, setNotifNewQuestions] = useState(false);
  const [notifMarketing, setNotifMarketing] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(NOTIF_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Record<string, boolean>;
        setNotifExamReminders(saved.exam_reminders ?? true);
        setNotifWeeklyReport(saved.weekly_report ?? true);
        setNotifNewQuestions(saved.new_questions ?? false);
        setNotifMarketing(saved.marketing ?? false);
      }
    } catch {
      // повреждённый JSON в localStorage — остаются значения по умолчанию
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push("/auth");
  }, [isAuthenticated, authLoading, router]);

  const persistNotifications = (next: Record<string, boolean>) => {
    localStorage.setItem(NOTIF_KEY, JSON.stringify(next));
  };

  const setNotif = (kind: string, value: boolean) => {
    const next = {
      exam_reminders: notifExamReminders,
      weekly_report: notifWeeklyReport,
      new_questions: notifNewQuestions,
      marketing: notifMarketing,
      [kind]: value,
    };
    if (kind === "exam_reminders") setNotifExamReminders(value);
    if (kind === "weekly_report") setNotifWeeklyReport(value);
    if (kind === "new_questions") setNotifNewQuestions(value);
    if (kind === "marketing") setNotifMarketing(value);
    persistNotifications(next);
  };

  const handleIssue = async () => {
    setError(null);
    setIssuing(true);
    try {
      const resp = await createToken();
      setIssuedToken(resp.token);
    } catch {
      setError(t("auth.invalidToken"));
    } finally {
      setIssuing(false);
    }
  };

  const handleAdopt = async () => {
    if (!issuedToken) return;
    setAdopting(true);
    try {
      await adoptToken(issuedToken);
      setIssuedToken(null);
    } catch {
      setError(t("auth.invalidToken"));
    } finally {
      setAdopting(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/auth");
  };

  if (authLoading || !mounted) {
    return (
      <PageShell>
        <PageHeader badge={<Badge variant="secondary">{t("settings.badge")}</Badge>} title={t("settings.title")} subtitle={t("settings.accessDesc")} />
        <div className="space-y-6 max-w-3xl">
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-56 w-full rounded-lg" />
        </div>
      </PageShell>
    );
  }

  if (!isAuthenticated) return null;

  const shortId = user ? `${user.id.slice(0, 8)}…` : "";

  return (
    <PageShell>
      <PageHeader badge={<Badge variant="secondary">{t("settings.badge")}</Badge>} title={t("settings.title")} subtitle={t("settings.accessDesc")} />

      <div className="space-y-6 max-w-3xl">
        <AnimatePresence>
          {error && (
            <Alert type="error" message={error} onDismiss={() => setError(null)} />
          )}
        </AnimatePresence>

        {/* ─── Доступ ─── */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-signal-600 dark:text-signal-400" aria-hidden="true" />
              <CardTitle>{t("settings.access")}</CardTitle>
            </div>
            <CardDescription>{t("settings.accessDesc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-coal-200 px-4 py-3 dark:border-coal-800">
              <div>
                <p className="text-xs text-coal-500 dark:text-coal-400">{t("settings.yourId")}</p>
                <p className="font-mono text-base text-coal-900 dark:text-coal-100" aria-label={user?.id}>{shortId}</p>
              </div>
              <span className="flex items-center gap-1.5 text-xs text-coal-500 dark:text-coal-400">
                <span className="h-2 w-2 rounded-full bg-signal-500" aria-hidden="true" />
                {t("auth.tokenTitle")}
              </span>
            </div>

            {issuedToken ? (
              <div className="space-y-3">
                <p className="text-sm text-amber-700 dark:text-amber-300">{t("settings.newTokenWarning")}</p>
                <TokenReveal token={issuedToken} onConfirm={handleAdopt} confirming={adopting} />
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={handleIssue} loading={issuing}>
                  <Key size={16} aria-hidden="true" />
                  {t("settings.issueNewToken")}
                </Button>
                <Button type="button" variant="ghost" onClick={handleLogout}>
                  <SignOut size={16} aria-hidden="true" />
                  {t("settings.signOut")}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ─── Горячие клавиши ─── */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Key className="h-5 w-5 text-signal-600 dark:text-signal-400" aria-hidden="true" />
              <CardTitle>{t("common.hotkeys")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-coal-100 dark:divide-coal-800">
              {[
                ["Ctrl K", t("common.commandPalette")],
                ["?", t("common.hotkeys")],
                ["G D", t("nav.dashboard")],
                ["G E", t("nav.exams")],
                ["G L", t("nav.labs")],
                ["1-4", t("exam.selectAnswer")],
                ["Enter", t("exam.next")],
                ["Space", t("common.paused")],
              ].map(([key, label]) => (
                <li key={key} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                  <span className="text-coal-700 dark:text-coal-200">{label}</span>
                  <span className="flex gap-1">{key.split(" ").map((part) => <Kbd key={part}>{part}</Kbd>)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* ─── Предпочтения (локально) ─── */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-mint-600 dark:text-mint-400" aria-hidden="true" />
              <CardTitle>{t("settings.language")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-coal-900 dark:text-coal-100">{t("settings.language")}</p>
              <div className="flex gap-2" role="group" aria-label={t("settings.language")}>
                <ChoiceButton active={locale === "en"} onClick={() => setLocale("en")}>
                  <span className="font-bold text-xs">EN</span> English
                </ChoiceButton>
                <ChoiceButton active={locale === "ru"} onClick={() => setLocale("ru")}>
                  <span className="font-bold text-xs">RU</span> Русский
                </ChoiceButton>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-coal-900 dark:text-coal-100">
                <Sun className="mr-1 inline h-4 w-4" aria-hidden="true" />
                <Moon className="mr-1 inline h-4 w-4" aria-hidden="true" />
                <Desktop className="mr-2 inline h-4 w-4" aria-hidden="true" />
                Theme
              </p>
              <div className="flex gap-2" role="group" aria-label="Theme">
                <ChoiceButton active={theme === "light"} onClick={() => setTheme("light")}>Light</ChoiceButton>
                <ChoiceButton active={theme === "dark"} onClick={() => setTheme("dark")}>Dark</ChoiceButton>
                <ChoiceButton active={theme === "system"} onClick={() => setTheme("system")}>System</ChoiceButton>
              </div>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-2 text-sm font-medium text-coal-900 dark:text-coal-100">
                <Bell className="h-4 w-4" aria-hidden="true" />
                {t("settings.notifications")}
              </p>
              <Toggle label={t("settings.examReminders")} checked={notifExamReminders} onChange={(v) => setNotif("exam_reminders", v)} />
              <Toggle label={t("settings.weeklyReport")} checked={notifWeeklyReport} onChange={(v) => setNotif("weekly_report", v)} />
              <Toggle label={t("settings.newQuestions")} checked={notifNewQuestions} onChange={(v) => setNotif("new_questions", v)} />
              <Toggle label={t("settings.marketing")} checked={notifMarketing} onChange={(v) => setNotif("marketing", v)} />
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
