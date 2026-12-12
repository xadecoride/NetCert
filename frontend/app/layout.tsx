import type { Metadata } from "next";
import { Manrope, Unbounded, JetBrains_Mono } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const unbounded = Unbounded({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "700", "800"],
  variable: "--font-unbounded",
  display: "swap",
});

const jbMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "700"],
  variable: "--font-jbmono",
  display: "swap",
});

import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/lib/auth-context";
import { I18nProvider } from "@/lib/i18n/context";
import { HotkeyProvider } from "@/lib/hotkey-provider";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Toaster } from "@/components/ui/toast";
import "./globals.css";
import "@xterm/xterm/css/xterm.css";

export const metadata: Metadata = {
  title: "NetCert — Certification Preparation Platform",
  description:
    "Free platform for Juniper (JNCIA–JNCIE) and Cisco (CCNA–CCIE) certification preparation with adaptive testing, detailed analytics, and interactive labs.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${unbounded.variable} ${jbMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-[100dvh] antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <AuthProvider>
            <I18nProvider>
              <HotkeyProvider>
              <Header />
              <main className="min-h-[calc(100dvh-4rem)]">{children}</main>
                <MobileNav />
                <Toaster />
              </HotkeyProvider>
            </I18nProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
