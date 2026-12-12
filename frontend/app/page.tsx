"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Kbd } from "@/components/ui/kbd";
import { TopologyAnimation } from "@/components/landing/TopologyAnimation";
import { useTranslation } from "@/lib/i18n/context";
import { useHotkeys } from "@/lib/hotkey-provider";
import {
  Network,
  ShieldCheck,
  ComputerTower,
  Cloud,
  ChartBar,
  BookOpen,
  Trophy,
  CheckCircle,
} from "@phosphor-icons/react";

const NetworkTopology3D = dynamic(() => import("@/components/landing/NetworkTopology3D"), {
  ssr: false,
  loading: () => <div className="min-h-[320px] w-full animate-pulse bg-coal-900" aria-hidden="true" />,
});

/* Данные сохранены от прежних версий (треки/фичи/сертификации из i18n и списков). */
const tracks = [
  { name: "Enterprise Routing & Switching", vendor: "juniper" as const, slug: "junos-ent", levels: ["JNCIA", "JNCIP", "JNCIE"], description: "Core enterprise networking with Junos OS", icon: Network, available: true },
  { name: "Service Provider", vendor: "juniper" as const, slug: "junos-sp", levels: ["JNCIA", "JNCIP", "JNCIE"], description: "MPLS, BGP, and service provider technologies", icon: Network, available: true },
  { name: "Security", vendor: "juniper" as const, slug: "junos-sec", levels: ["JNCIA", "JNCIP", "JNCIE"], description: "SRX firewalls, IPsec VPNs, and security policies", icon: ShieldCheck, available: false },
  { name: "Data Center", vendor: "juniper" as const, slug: "junos-dc", levels: ["JNCIA", "JNCIP", "JNCIE"], description: "EVPN-VXLAN, QFX, and data center fabrics", icon: ComputerTower, available: false },
  { name: "DevOps & Automation", vendor: "juniper" as const, slug: "junos-aut", levels: ["JNCIA", "JNCIP", "JNCIE"], description: "PyEZ, Ansible, NETCONF, and automation", icon: Cloud, available: false },
  { name: "Cisco CCNA", vendor: "cisco" as const, slug: "cisco-ccna", levels: ["CCNA", "CCNP", "CCIE"], description: "Cisco certified network associate and beyond", icon: Trophy, available: true },
];

const features = [
  { icon: BookOpen, titleKey: "adaptiveTesting", descKey: "adaptiveTestingDesc", value: "9150+", statKey: "statsQuestions" },
  { icon: ChartBar, titleKey: "detailedAnalytics", descKey: "detailedAnalyticsDesc", value: "15+", statKey: "statsMetrics" },
  { icon: Trophy, titleKey: "labs", descKey: "labsDesc", value: "10+", statKey: "statsLabs" },
];

const certifications = [
  "JNCIA-Junos", "JNCIS-ENT", "JNCIP-ENT", "JNCIE-ENT", "CCNA 2.0", "CCNP", "CCIE",
  "JNCIA-Cloud", "JNCIS-SP", "JNCIP-SP", "JNCIE-SP", "CCNP Enterprise", "CCIE Enterprise",
  "JNCIS-SEC", "JNCIP-SEC", "JNCIS-DC", "JNCIS-AUT",
];

export default function LandingPage() {
  const { t } = useTranslation();
  const { openPalette, openHelp } = useHotkeys();
  const [use3D, setUse3D] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const routeLineRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = () => setUse3D(mq.matches && !reduced);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (progressRef.current) {
        gsap.fromTo(progressRef.current, { scaleX: 0 }, {
          scaleX: 1, ease: "none", transformOrigin: "left center",
          scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 },
        });
      }
      if (routeLineRef.current) {
        gsap.fromTo(routeLineRef.current, { scaleX: 0 }, {
          scaleX: 1, ease: "none", transformOrigin: "left center",
          scrollTrigger: { trigger: routeLineRef.current, start: "top 80%", end: "bottom 55%", scrub: 0.4 },
        });
      }
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 22, opacity: 0, duration: 0.55, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const metricFields = [
    { value: "9150+", label: t("landing.statsQuestions") },
    { value: "10+", label: t("landing.statsLabs") },
    { value: "6", label: t("landing.statsTracks") },
    { value: "AGPL-3.0", label: t("landing.statsSelfHosted") },
  ];

  return (
    <div ref={rootRef} className="min-h-[100dvh] bg-coal-100 dark:bg-coal-1000">
      {/* Scroll progress hairline (GSAP scrub) */}
      <div ref={progressRef} className="fixed inset-x-0 top-0 z-[var(--z-sticky)] h-[2px] origin-left bg-signal-500" aria-hidden="true" />

      {/* ─── Hero: заголовок + живая 3D-топология ─── */}
      <section className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-center py-6 lg:col-span-5 lg:py-10">
            <Badge variant="secondary" className="mb-5 w-fit">
              <Network className="h-3 w-3" weight="fill" aria-hidden="true" />
              {t("landing.badge")}
            </Badge>
            <h1 className="font-display text-4xl font-bold leading-[1.08] text-coal-950 dark:text-coal-50 sm:text-5xl xl:text-6xl">
              {t("landing.title")}
              <span className="block">{t("landing.titleAccent")}</span>
            </h1>
            <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-coal-600 dark:text-coal-300">
              {t("landing.subtitle")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/auth">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  {t("landing.getStarted")}
                </Button>
              </Link>
              <Link href="/auth">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  {t("landing.signIn")}
                </Button>
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-coal-500 dark:text-coal-400">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-signal-500" aria-hidden="true" />
                {t("landing.freeForever")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4 text-mint-600 dark:text-mint-400" weight="fill" aria-hidden="true" />
                {t("landing.noRegistration")}
              </span>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-2 text-xs text-coal-500 dark:text-coal-400">
              <button type="button" onClick={openPalette} className="inline-flex items-center gap-1.5 rounded-sm border border-coal-300 px-2 py-1 transition-colors hover:bg-coal-200 dark:border-coal-700 dark:hover:bg-coal-800">
                <Kbd>Ctrl</Kbd><Kbd>K</Kbd> {t("common.commandPalette")}
              </button>
              <button type="button" onClick={openHelp} className="inline-flex items-center gap-1.5 rounded-sm border border-coal-300 px-2 py-1 transition-colors hover:bg-coal-200 dark:border-coal-700 dark:hover:bg-coal-800">
                <Kbd>?</Kbd> {t("common.hotkeys")}
              </button>
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <Kbd>G</Kbd><Kbd>D</Kbd> {t("nav.dashboard")}
              </span>
            </div>
          </div>

          <div className="hud-panel relative overflow-hidden lg:col-span-7">
            <div className="flex items-center justify-between border-b border-coal-200 px-4 py-2.5 dark:border-coal-800">
              <span className="font-mono text-[11px] tracking-widest text-coal-500 dark:text-coal-400">TOPOLOGY / LIVE</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-coal-500 dark:text-coal-400">
                <span className="h-1.5 w-1.5 rounded-full bg-signal-500" aria-hidden="true" />
                DRAG TO ROTATE
              </span>
            </div>
            {use3D ? (
              <NetworkTopology3D className="h-[340px] bg-coal-950 sm:h-[420px]" />
            ) : (
              <div style={{ backgroundColor: "var(--svg-bg)" }}>
                <TopologyAnimation className="p-4 sm:p-8" />
              </div>
            )}
          </div>
        </div>

        {/* Метрики основной надписью */}
        <div className="mt-6 grid grid-cols-2 border border-coal-300 bg-white dark:border-coal-800 dark:bg-coal-950 lg:grid-cols-4">
          {metricFields.map((f, i) => (
            <div key={f.label} className={`px-4 py-3 ${i > 0 ? "border-l border-coal-200 dark:border-coal-800" : ""} ${i >= 2 ? "max-lg:border-t max-lg:border-coal-200 dark:max-lg:border-coal-800" : ""}`}>
              <div className="font-mono text-[11px] text-coal-500 dark:text-coal-400">{f.label}</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-coal-950 dark:text-coal-50">{f.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Маршрут подготовки ─── */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl" data-reveal>
          <h2 className="font-display text-3xl font-bold tracking-tight text-coal-950 dark:text-coal-50 sm:text-4xl">
            {t("landing.featuresTitle")}
          </h2>
          <p className="mt-3 text-lg text-coal-600 dark:text-coal-300">{t("landing.featuresSubtitle")}</p>
        </div>

        <div className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
          <div className="absolute left-0 right-0 top-4 hidden h-[2px] bg-coal-200 dark:bg-coal-800 md:block" aria-hidden="true">
            <div ref={routeLineRef} className="h-full origin-left bg-signal-500" />
          </div>
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div key={feature.titleKey} className="relative" data-reveal>
                <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-coal-950 bg-white font-mono text-sm font-bold text-coal-950 dark:border-coal-50 dark:bg-coal-1000 dark:text-coal-50" aria-hidden="true">
                  {i + 1}
                </span>
                <Icon className="mt-5 h-6 w-6 text-signal-600 dark:text-signal-400" weight="fill" aria-hidden="true" />
                <h3 className="mt-2 text-xl font-bold tracking-tight text-coal-950 dark:text-coal-50">
                  {t(`landing.${feature.titleKey}` as never)}
                </h3>
                <p className="mt-2 leading-relaxed text-coal-600 dark:text-coal-300">
                  {t(`landing.${feature.descKey}` as never)}
                </p>
                <p className="mt-4 font-mono text-sm text-coal-500 dark:text-coal-400">
                  {feature.value} {t(`landing.${feature.statKey}` as never).toLowerCase()}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── Спецификация треков ─── */}
      <section className="border-y border-coal-300 bg-white dark:border-coal-800 dark:bg-coal-950">
        <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl" data-reveal>
            <h2 className="font-display text-3xl font-bold tracking-tight text-coal-950 dark:text-coal-50 sm:text-4xl">
              {t("landing.tracksTitle")}
            </h2>
            <p className="mt-3 text-lg text-coal-600 dark:text-coal-300">{t("landing.tracksSubtitle")}</p>
          </div>

          <div className="mt-10 overflow-x-auto" data-reveal>
            <table className="w-full min-w-[640px] border-collapse text-left">
              <caption className="sr-only">{t("landing.tracksTitle")}</caption>
              <thead>
                <tr className="border-b border-coal-200 font-mono text-[11px] text-coal-500 dark:border-coal-800 dark:text-coal-400">
                  <th scope="col" className="py-3 pr-4 font-medium">{t("landing.specItem")}</th>
                  <th scope="col" className="py-3 pr-4 font-medium">{t("landing.specName")}</th>
                  <th scope="col" className="hidden py-3 pr-4 font-medium lg:table-cell">{t("landing.specDescription")}</th>
                  <th scope="col" className="py-3 pr-4 font-medium">{t("landing.specStatus")}</th>
                  <th scope="col" className="py-3 font-medium"><span className="sr-only">{t("landing.viewExams")}</span></th>
                </tr>
              </thead>
              <tbody>
                {tracks.map((track, i) => {
                  const Icon = track.icon;
                  return (
                    <tr key={track.slug} className={`border-b border-coal-100 align-top transition-colors hover:bg-coal-50 dark:border-coal-900 dark:hover:bg-coal-900 ${track.available ? "" : "opacity-60"}`}>
                      <td className="py-4 pr-4 font-mono text-sm text-coal-500 dark:text-coal-400">{String(i + 1).padStart(2, "0")}</td>
                      <td className="py-4 pr-4">
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-5 w-5 shrink-0 text-signal-600 dark:text-signal-400" weight="fill" aria-hidden="true" />
                          <span>
                            <span className="block font-bold text-coal-950 dark:text-coal-50">{track.name}</span>
                            <span className="mt-0.5 flex flex-wrap gap-1">
                              {track.levels.map((level) => (
                                <Badge key={level} variant="outline" className="font-mono text-[11px]">{level}</Badge>
                              ))}
                            </span>
                          </span>
                        </span>
                      </td>
                      <td className="hidden py-4 pr-4 text-sm leading-relaxed text-coal-600 dark:text-coal-300 lg:table-cell">{track.description}</td>
                      <td className="py-4 pr-4">
                        <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm">
                          <span className={`h-2 w-2 rounded-full ${track.available ? "bg-signal-500" : "border border-coal-400 bg-transparent dark:border-coal-600"}`} aria-hidden="true" />
                          <span className="text-coal-700 dark:text-coal-200">
                            {track.vendor === "cisco" ? "Cisco" : "Juniper"} · {track.available ? t("landing.trackAvailable") : t("landing.trackRoadmap")}
                          </span>
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        {track.available ? (
                          <Link href={`/exams?track=${track.slug}`} className="text-sm font-semibold text-signal-700 underline-offset-4 hover:underline dark:text-signal-400">
                            {t("landing.viewExams")}
                          </Link>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-10 border-t border-coal-200 pt-5 dark:border-coal-800" data-reveal>
            <p className="font-mono text-[11px] text-coal-500 dark:text-coal-400">{t("landing.specIndex")}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {certifications.map((cert) => (
                <li key={cert} className="border border-coal-300 px-2 py-1 font-mono text-xs text-coal-600 dark:border-coal-700 dark:text-coal-300">
                  {cert}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ─── Лабораторный стенд ─── */}
      <section className="mx-auto grid max-w-[1400px] items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div data-reveal>
          <h2 className="font-display text-3xl font-bold tracking-tight text-coal-950 dark:text-coal-50 sm:text-4xl">
            {t("landing.labs")}
          </h2>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-coal-600 dark:text-coal-300">
            {t("landing.labsDesc")}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/labs">
              <Button variant="primary" size="lg">{t("landing.labs")}</Button>
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs text-coal-500 dark:text-coal-400">
              <Kbd>G</Kbd><Kbd>L</Kbd>
            </span>
          </div>
        </div>
        <div className="overflow-hidden rounded-sm border border-coal-800 bg-coal-950" data-reveal aria-hidden="true">
          <div className="flex items-center gap-2 border-b border-coal-800 px-4 py-2 font-mono text-[11px] text-coal-400">
            <span className="h-2 w-2 rounded-full bg-signal-500" />
            <span>TERMINAL</span>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-coal-300">
            <span className="text-signal-400">$</span> netcert exam start --track ccna{"\n"}
            <span className="text-mint-300">ok</span> 34 questions · blueprint v2.0 · timer 120m{"\n"}
            <span className="text-signal-400">$</span> netcert lab deploy --topology evpn-2pe{"\n"}
            <span className="text-mint-300">ok</span> topology applied · 4 devices · grading ready{"\n"}
            <span className="text-signal-400">$</span> <span className="animate-pulse">▊</span>
          </pre>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="mx-auto max-w-[1400px] px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="hud-panel px-6 py-12 text-center sm:px-12" data-reveal>
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight text-coal-950 dark:text-coal-50 sm:text-5xl">
            {t("landing.ctaTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-coal-600 dark:text-coal-300">{t("landing.ctaSubtitle")}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/auth">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                {t("landing.getStarted")}
              </Button>
            </Link>
            <Link href="/exams">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                {t("landing.browseExams")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-coal-200 dark:border-coal-800">
        <div className="mx-auto max-w-[1400px] px-4 py-8 text-center text-sm text-coal-500 dark:text-coal-400 sm:px-6 lg:px-8">
          <p>{t("landing.footer")}</p>
        </div>
      </footer>
    </div>
  );
}
