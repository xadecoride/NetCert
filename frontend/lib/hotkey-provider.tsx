"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import {
  BookOpen,
  ChartBar,
  Command as CommandIcon,
  ComputerTower,
  Exam,
  Gear,
  House,
  Key,
  Moon,
  DoorOpen,
  Sun,
  Translate,
  X,
} from "@phosphor-icons/react";
import { useAuth } from "@/lib/auth-context";
import { useTranslation } from "@/lib/i18n/context";
import { Kbd } from "@/components/ui/kbd";
import { Button } from "@/components/ui/button";

interface HotkeyContextValue {
  openPalette: () => void;
  openHelp: () => void;
}

const HotkeyContext = createContext<HotkeyContextValue>({ openPalette: () => {}, openHelp: () => {} });

export function useHotkeys() {
  return useContext(HotkeyContext);
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable;
}

export function HotkeyProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, locale, setLocale } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { isAuthenticated, logout } = useAuth();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const pendingAction = useRef<(() => void) | null>(null);
  const gPressedAt = useRef(0);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const openHelp = useCallback(() => setHelpOpen(true), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (isTypingTarget(e.target)) return;
      if (e.key === "?" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setHelpOpen((v) => !v);
        return;
      }
      if (e.key === "g" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        gPressedAt.current = Date.now();
        return;
      }
      if (Date.now() - gPressedAt.current < 800) {
        if (e.key === "d") { gPressedAt.current = 0; router.push("/dashboard"); return; }
        if (e.key === "e") { gPressedAt.current = 0; router.push("/exams"); return; }
        if (e.key === "l") { gPressedAt.current = 0; router.push("/labs"); return; }
        if (e.key === "s") { gPressedAt.current = 0; router.push("/study"); return; }
        if (e.key === "r") { gPressedAt.current = 0; router.push("/review"); return; }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  useEffect(() => {
    if (paletteOpen) pendingAction.current = null;
  }, [paletteOpen]);

  const run = (fn: () => void) => {
    pendingAction.current = fn;
    setPaletteOpen(false);
  };

  useEffect(() => {
    if (!paletteOpen && pendingAction.current) {
      const fn = pendingAction.current;
      pendingAction.current = null;
      const id = window.setTimeout(fn, 60);
      return () => window.clearTimeout(id);
    }
  }, [paletteOpen]);

  const navActions = [
    { id: "dashboard", label: t("nav.dashboard"), icon: House, shortcut: "G D", run: () => router.push("/dashboard") },
    { id: "exams", label: t("nav.exams"), icon: Exam, shortcut: "G E", run: () => router.push("/exams") },
    { id: "labs", label: t("nav.labs"), icon: ComputerTower, shortcut: "G L", run: () => router.push("/labs") },
    { id: "study", label: t("nav.study"), icon: BookOpen, shortcut: "G S", run: () => router.push("/study") },
    { id: "review", label: t("review.title"), icon: ChartBar, shortcut: "G R", run: () => router.push("/review") },
    { id: "settings", label: t("nav.settings"), icon: Gear, run: () => router.push("/settings") },
  ];

  const helpRows: Array<[string, string]> = [
    ["Ctrl K", t("common.commandPalette")],
    ["?", t("common.hotkeys")],
    ["Esc", t("common.cancel")],
    ["G D", t("nav.dashboard")],
    ["G E", t("nav.exams")],
    ["G L", t("nav.labs")],
    ["1-4", t("exam.selectAnswer")],
    ["Enter", t("exam.next")],
    ["Space", t("common.paused")],
  ];

  return (
    <HotkeyContext.Provider value={{ openPalette, openHelp }}>
      {children}

      {/* Командная палитра (Ctrl+K) */}
      <Dialog.Root open={paletteOpen} onOpenChange={setPaletteOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[var(--z-overlay)] bg-black/70" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-x-3 top-[14dvh] z-[calc(var(--z-overlay)+1)] mx-auto max-w-[560px] overflow-hidden rounded-md border border-coal-300 bg-white outline-none dark:border-coal-700 dark:bg-coal-950"
          >
            <Dialog.Title className="sr-only">{t("common.commandPalette")}</Dialog.Title>
            <Command label={t("common.commandPalette")} loop>
              <div className="flex h-12 items-center gap-3 border-b border-coal-200 px-3 dark:border-coal-800">
                <CommandIcon className="h-4 w-4 shrink-0 text-coal-500" aria-hidden="true" />
                <Command.Input
                  autoFocus
                  placeholder={t("common.searchCommands")}
                  aria-label={t("common.searchCommands")}
                  className="min-w-0 flex-1 bg-transparent text-sm text-coal-900 outline-none placeholder:text-coal-400 dark:text-coal-50 dark:placeholder:text-coal-500"
                />
                <Dialog.Close asChild>
                  <Button type="button" variant="ghost" size="icon" aria-label={t("common.cancel")}>
                    <X className="h-4 w-4" />
                  </Button>
                </Dialog.Close>
              </div>
              <Command.List className="max-h-[50dvh] min-h-20 overflow-y-auto p-1.5">
                <Command.Empty className="px-3 py-6 text-xs text-coal-500">{t("common.noCommands")}</Command.Empty>
                <Command.Group heading={t("nav.dashboard")} className="[&>[cmdk-group-heading]]:px-3 [&>[cmdk-group-heading]]:py-2 [&>[cmdk-group-heading]]:font-mono [&>[cmdk-group-heading]]:text-[11px] [&>[cmdk-group-heading]]:text-coal-500">
                  {navActions.map((a) => (
                    <Command.Item
                      key={a.id}
                      value={`${a.id} ${a.label}`}
                      onSelect={() => run(a.run)}
                      className="flex h-10 cursor-pointer items-center gap-3 rounded-sm px-3 text-sm text-coal-700 data-[selected=true]:bg-coal-100 data-[selected=true]:text-coal-950 dark:text-coal-300 dark:data-[selected=true]:bg-coal-900 dark:data-[selected=true]:text-coal-50"
                    >
                      <a.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="flex-1">{a.label}</span>
                      {a.shortcut && <Kbd>{a.shortcut}</Kbd>}
                    </Command.Item>
                  ))}
                </Command.Group>
                <Command.Group heading={t("common.commandPalette")} className="[&>[cmdk-group-heading]]:px-3 [&>[cmdk-group-heading]]:py-2 [&>[cmdk-group-heading]]:font-mono [&>[cmdk-group-heading]]:text-[11px] [&>[cmdk-group-heading]]:text-coal-500">
                  <Command.Item value="theme" onSelect={() => run(() => setTheme(theme === "dark" ? "light" : "dark"))} className="flex h-10 cursor-pointer items-center gap-3 rounded-sm px-3 text-sm text-coal-700 data-[selected=true]:bg-coal-100 data-[selected=true]:text-coal-950 dark:text-coal-300 dark:data-[selected=true]:bg-coal-900 dark:data-[selected=true]:text-coal-50">
                    {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
                    <span className="flex-1">{theme === "dark" ? "Light" : "Dark"}</span>
                  </Command.Item>
                  <Command.Item value="language" onSelect={() => run(() => setLocale(locale === "en" ? "ru" : "en"))} className="flex h-10 cursor-pointer items-center gap-3 rounded-sm px-3 text-sm text-coal-700 data-[selected=true]:bg-coal-100 data-[selected=true]:text-coal-950 dark:text-coal-300 dark:data-[selected=true]:bg-coal-900 dark:data-[selected=true]:text-coal-50">
                    <Translate className="h-4 w-4" aria-hidden="true" />
                    <span className="flex-1">EN / RU</span>
                  </Command.Item>
                  <Command.Item value="hotkeys help" onSelect={() => run(() => setHelpOpen(true))} className="flex h-10 cursor-pointer items-center gap-3 rounded-sm px-3 text-sm text-coal-700 data-[selected=true]:bg-coal-100 data-[selected=true]:text-coal-950 dark:text-coal-300 dark:data-[selected=true]:bg-coal-900 dark:data-[selected=true]:text-coal-50">
                    <Key className="h-4 w-4" aria-hidden="true" />
                    <span className="flex-1">{t("common.hotkeys")}</span>
                    <Kbd>?</Kbd>
                  </Command.Item>
                  {!isAuthenticated ? (
                    <Command.Item value="auth token sign in" onSelect={() => run(() => router.push("/auth"))} className="flex h-10 cursor-pointer items-center gap-3 rounded-sm px-3 text-sm text-coal-700 data-[selected=true]:bg-coal-100 data-[selected=true]:text-coal-950 dark:text-coal-300 dark:data-[selected=true]:bg-coal-900 dark:data-[selected=true]:text-coal-50">
                      <Key className="h-4 w-4" aria-hidden="true" />
                      <span className="flex-1">{t("auth.tokenTitle")}</span>
                    </Command.Item>
                  ) : (
                    <Command.Item value="sign out logout" onSelect={() => run(() => { logout(); router.push("/auth"); })} className="flex h-10 cursor-pointer items-center gap-3 rounded-sm px-3 text-sm text-coal-700 data-[selected=true]:bg-coal-100 data-[selected=true]:text-coal-950 dark:text-coal-300 dark:data-[selected=true]:bg-coal-900 dark:data-[selected=true]:text-coal-50">
                      <DoorOpen className="h-4 w-4" aria-hidden="true" />
                      <span className="flex-1">{t("nav.signOut")}</span>
                    </Command.Item>
                  )}
                </Command.Group>
              </Command.List>
              <div className="flex items-center gap-3 border-t border-coal-200 px-3 py-2 text-[11px] text-coal-500 dark:border-coal-800">
                <span className="inline-flex items-center gap-1"><Kbd>↑↓</Kbd> navigate</span>
                <span className="inline-flex items-center gap-1"><Kbd>Enter</Kbd> run</span>
                <span className="ml-auto inline-flex items-center gap-1"><Kbd>Esc</Kbd> close</span>
                {pathname && <span className="font-mono">{pathname}</span>}
              </div>
            </Command>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Справка по горячим клавишам (?) */}
      <Dialog.Root open={helpOpen} onOpenChange={setHelpOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[var(--z-overlay)] bg-black/70" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-x-3 top-[16dvh] z-[calc(var(--z-overlay)+1)] mx-auto max-w-[480px] overflow-hidden rounded-md border border-coal-300 bg-white outline-none dark:border-coal-700 dark:bg-coal-950"
          >
            <div className="flex items-center justify-between border-b border-coal-200 px-4 py-3 dark:border-coal-800">
              <Dialog.Title className="font-display text-base font-bold text-coal-900 dark:text-coal-50">
                {t("common.hotkeys")}
              </Dialog.Title>
              <Dialog.Close asChild>
                <Button type="button" variant="ghost" size="icon" aria-label={t("common.cancel")}>
                  <X className="h-4 w-4" />
                </Button>
              </Dialog.Close>
            </div>
            <ul className="divide-y divide-coal-100 dark:divide-coal-800">
              {helpRows.map(([key, label]) => (
                <li key={key} className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm">
                  <span className="text-coal-700 dark:text-coal-200">{label}</span>
                  <span className="flex gap-1">
                    {key.split(" ").map((part) => (
                      <Kbd key={part}>{part}</Kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </HotkeyContext.Provider>
  );
}
