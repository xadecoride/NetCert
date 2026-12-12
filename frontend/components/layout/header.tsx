"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useHotkeys } from "@/lib/hotkey-provider";
import { Kbd } from "@/components/ui/kbd";
import { useTranslation } from "@/lib/i18n/context";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import {
  Layout,
  BookOpen,
  Gear,
  List,
  X,
  ComputerTower,
  Book,
  Sun,
  Moon,
  Translate,
  MagnifyingGlass,
  DoorOpen,
} from "@phosphor-icons/react";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { openPalette } = useHotkeys();
  const handleLogout = () => { logout(); router.push("/auth"); };
  const { t, locale, setLocale } = useTranslation();
  const { setTheme, resolvedTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? resolvedTheme : "dark";

  const navLinks = [
    { href: "/dashboard", label: t("nav.dashboard"), icon: Layout },
    { href: "/exams", label: t("nav.exams"), icon: BookOpen },
    { href: "/labs", label: t("nav.labs"), icon: ComputerTower },
    { href: "/study", label: t("nav.study"), icon: Book },
    { href: "/settings", label: t("nav.settings"), icon: Gear },
  ];

  // On landing and exam routes we render a minimal chrome (logo + auth only).
  const isMinimal = pathname === "/" || pathname?.startsWith("/exams/");

  const toggleTheme = () => setTheme(currentTheme === "dark" ? "light" : "dark");
  const toggleLocale = () => setLocale(locale === "en" ? "ru" : "en");

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] w-full border-b-2 border-coal-300 bg-white dark:border-coal-700 dark:bg-coal-950">
      <div className="container-page px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-sm bg-signal-500 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="font-extrabold text-lg tracking-tight font-display text-coal-900 dark:text-coal-100">
              Net<span className="text-mint-500 dark:text-mint-400">Cert</span>
            </span>
          </Link>

          {/* Desktop Nav (hidden on minimal routes) */}
          {!isMinimal && (
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "relative flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-signal-100 text-signal-700 dark:bg-signal-900/20 dark:text-signal-300"
                        : "text-coal-500 hover:text-coal-900 hover:bg-coal-100 dark:text-coal-400 dark:hover:text-coal-100 dark:hover:bg-coal-800/50"
                    )}
                  >
                    <Icon className="h-4 w-4" weight={isActive ? "fill" : "regular"} />
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute -bottom-px left-3 right-3 h-px bg-mint-500 dark:bg-mint-400"
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right side */}
          <div className="flex items-center gap-2">
            <button
              onClick={openPalette}
              className="hidden md:flex h-10 items-center gap-2 rounded-md border border-coal-300 px-3 text-xs text-coal-500 transition-colors hover:bg-coal-100 hover:text-coal-900 dark:border-coal-700 dark:text-coal-400 dark:hover:bg-coal-800 dark:hover:text-coal-100"
              aria-label="Open command palette (Ctrl+K)"
            >
              <MagnifyingGlass className="h-4 w-4" aria-hidden="true" />
              <Kbd>Ctrl K</Kbd>
            </button>
            <button
              onClick={toggleTheme}
              className="hidden md:flex h-10 w-10 items-center justify-center rounded-md text-coal-500 hover:bg-coal-100 dark:text-coal-400 dark:hover:bg-coal-800 transition-colors focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-signal-500 focus-visible:outline-offset-2"
              aria-label="Toggle theme"
            >
              {currentTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={toggleLocale}
              className="hidden md:flex h-10 px-2.5 items-center gap-1.5 rounded-md text-xs font-medium text-coal-500 hover:bg-coal-100 dark:text-coal-400 dark:hover:bg-coal-800 transition-colors focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-signal-500 focus-visible:outline-offset-2"
              aria-label="Toggle language"
            >
              <Translate className="h-4 w-4" />
              {locale.toUpperCase()}
            </button>

            {user ? (
              <div className="hidden md:flex items-center gap-3 ml-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-coal-100 dark:bg-coal-800">
                  <div className="w-6 h-6 rounded-full bg-signal-500 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-white">
                      {user.id.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="font-mono text-sm text-coal-600 dark:text-coal-300">
                    {user.id.slice(0, 8)}…
                  </span>
                </div>
                <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Sign out">
                  <DoorOpen className="h-4 w-4" weight="regular" />
                </Button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2 ml-2">
                <Link href="/auth">
                  <Button variant="ghost" size="sm">{t("nav.signIn")}</Button>
                </Link>
                <Link href="/auth">
                  <Button variant="primary" size="sm">{t("nav.getStarted")}</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            {!isMinimal && (
              <button
                className="md:hidden p-2 rounded-md hover:bg-coal-100 dark:hover:bg-coal-800 transition-colors focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-signal-500 focus-visible:outline-offset-2"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5 text-coal-600 dark:text-coal-400" weight="regular" />
                ) : (
                  <List className="h-5 w-5 text-coal-600 dark:text-coal-400" weight="regular" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu (framer-motion replaces dead `animate-in slide-in-from-top-2`) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden border-t border-coal-200 dark:border-coal-800"
          >
            <nav className="container-page px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                      isActive
                        ? "bg-signal-100 text-signal-700 dark:bg-signal-900/20 dark:text-signal-300"
                        : "text-coal-600 hover:bg-coal-100 dark:text-coal-400 dark:hover:bg-coal-800"
                    )}
                  >
                    <Icon className="h-4 w-4" weight={isActive ? "fill" : "regular"} />
                    {link.label}
                  </Link>
                );
              })}
              <div className="flex items-center gap-2 mt-2 px-3">
                <button
                  onClick={toggleTheme}
                  className="flex flex-1 items-center justify-center gap-2 py-2 rounded-md bg-coal-100 dark:bg-coal-800 text-coal-600 dark:text-coal-400 text-sm"
                >
                  {currentTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  {currentTheme === "dark" ? "Light" : "Dark"}
                </button>
                <button
                  onClick={toggleLocale}
                  className="flex flex-1 items-center justify-center gap-2 py-2 rounded-md bg-coal-100 dark:bg-coal-800 text-coal-600 dark:text-coal-400 text-sm"
                >
                  <Translate className="h-4 w-4" />
                  {locale === "en" ? "RU" : "EN"}
                </button>
              </div>
              {user ? (
                <button
                  onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
                >
                  <DoorOpen className="h-4 w-4" weight="regular" />
                  {t("nav.signOut")}
                </button>
              ) : (
                <>
                  <div className="border-t border-coal-200 dark:border-coal-800 my-2" />
                  <Link
                    href="/auth"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 text-sm font-medium text-coal-600 dark:text-coal-400"
                  >
                    {t("nav.signIn")}
                  </Link>
                  <Link href="/auth" onClick={() => setMobileMenuOpen(false)} className="px-3">
                    <Button variant="primary" size="sm" className="w-full">
                      {t("nav.getStarted")}
                    </Button>
                  </Link>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
