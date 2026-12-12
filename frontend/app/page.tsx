"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TopologyAnimation } from "@/components/landing/TopologyAnimation";
import { useTranslation } from "@/lib/i18n/context";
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

/* Контент сохранён от прежней версии лендинга (треки, фичи, сертификации),
   подача — новый «лист чертежа»: hero-схема, маршрут, спецификация-таблица,
   основная надпись вместо hero-«большой цифры». */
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

function TitleBlock() {
  const { t } = useTranslation();
  const fields = [
    { value: "9150+", label: t("landing.statsQuestions") },
    { value: "10+", label: t("landing.statsLabs") },
    { value: "6", label: t("landing.statsTracks") },
    { value: "AGPL-3.0", label: t("landing.statsSelfHosted") },
  ];
  return (
    <div className="grid grid-cols-2 border-t-2 border-zinc-900 dark:border-zinc-100 lg:grid-cols-4" aria-label={t("landing.statsTitle")}>
      {fields.map((f, i) => (
        <div key={f.label} className={`px-4 py-3 ${i > 0 ? "border-l border-zinc-300 dark:border-zinc-700" : ""} ${i >= 2 ? "max-lg:border-t max-lg:border-zinc-300 dark:max-lg:border-zinc-700" : ""}`}>
          <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{f.label}</div>
          <div className="mt-0.5 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">{f.value}</div>
        </div>
      ))}
    </div>
  );
}

export default function LandingPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-zinc-950">
      {/* ─── Лист 01: hero-схема ─── */}
      <section className="mx-auto max-w-[1400px] px-4 pt-6 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="sheet-frame overflow-hidden"
        >
          {/* Верхняя основная надпись */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-zinc-900 px-4 py-3 dark:border-zinc-100 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-emerald-500 text-white">
                <Network className="h-4 w-4" weight="fill" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">NetCert</span>
              <Badge variant="secondary" className="hidden sm:inline-flex">{t("landing.badge")}</Badge>
            </div>
            <div className="flex items-center gap-4 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              <span>SHEET 01 / 01</span>
              <span aria-hidden="true" className="hidden sm:inline">REV 2.0</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                {t("landing.freeForever")}
              </span>
            </div>
          </div>

          <div className="grid lg:grid-cols-12">
            {/* Левая часть листа */}
            <div className="px-4 py-10 sm:px-8 lg:col-span-5 lg:py-14">
              <h1 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl xl:text-6xl">
                {t("landing.title")}
                <span className="block">{t("landing.titleAccent")}</span>
              </h1>
              <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-zinc-600 dark:text-zinc-300">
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
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" weight="fill" aria-hidden="true" />
                  {t("landing.noRegistration")}
                </span>
                <span className="font-mono text-xs">AGPL-3.0</span>
              </div>

              {/* Выноски к схеме: 1/2/3 → маршрут ниже */}
              <ol className="mt-10 space-y-2 text-sm">
                {features.map((f, i) => (
                  <li key={f.titleKey} className="flex items-baseline gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 translate-y-0.5 items-center justify-center rounded-full border border-zinc-400 font-mono text-[11px] text-zinc-600 dark:border-zinc-500 dark:text-zinc-300" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-200">{t(`landing.${f.titleKey}` as never)}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Правая часть: чертёж топологии */}
            <div className="relative border-t border-zinc-300 dark:border-zinc-700 lg:col-span-7 lg:border-l lg:border-t-0" style={{ backgroundColor: "var(--svg-bg)" }}>
              <span className="absolute left-2 top-1 font-mono text-zinc-400 dark:text-zinc-500" aria-hidden="true">+</span>
              <span className="absolute right-2 top-1 font-mono text-zinc-400 dark:text-zinc-500" aria-hidden="true">+</span>
              <span className="absolute bottom-1 left-2 font-mono text-zinc-400 dark:text-zinc-500" aria-hidden="true">+</span>
              <span className="absolute bottom-1 right-2 font-mono text-zinc-400 dark:text-zinc-500" aria-hidden="true">+</span>
              <TopologyAnimation className="p-4 sm:p-8" />
              <div className="dimension-line mx-8 mb-4 h-[7px] text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
            </div>
          </div>

          <TitleBlock />
        </motion.div>
      </section>

      {/* ─── Маршрут подготовки ─── */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            {t("landing.featuresTitle")}
          </h2>
          <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-300">{t("landing.featuresSubtitle")}</p>
        </div>

        <div className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
          <div className="absolute left-0 right-0 top-4 hidden border-t-2 border-dashed border-zinc-300 dark:border-zinc-600 md:block" aria-hidden="true" />
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div key={feature.titleKey} className="relative">
                <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-zinc-900 bg-white font-mono text-sm font-bold text-zinc-900 dark:border-zinc-100 dark:bg-[#102a47] dark:text-zinc-50" aria-hidden="true">
                  {i + 1}
                </span>
                <Icon className="mt-5 h-6 w-6 text-emerald-600 dark:text-emerald-400" weight="fill" aria-hidden="true" />
                <h3 className="mt-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {t(`landing.${feature.titleKey}` as never)}
                </h3>
                <p className="mt-2 leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {t(`landing.${feature.descKey}` as never)}
                </p>
                <p className="mt-4 font-mono text-sm text-zinc-500 dark:text-zinc-400">
                  {feature.value} {t(`landing.${feature.statKey}` as never).toLowerCase()}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── Спецификация треков ─── */}
      <section className="border-y-2 border-zinc-900 bg-white dark:border-zinc-100 dark:bg-[#16324f]">
        <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
              {t("landing.tracksTitle")}
            </h2>
            <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-300">{t("landing.tracksSubtitle")}</p>
          </div>

          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <caption className="sr-only">{t("landing.tracksTitle")}</caption>
              <thead>
                <tr className="border-b-2 border-zinc-900 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:border-zinc-100 dark:text-zinc-400">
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
                    <tr key={track.slug} className={`border-b border-zinc-200 align-top dark:border-zinc-700 ${track.available ? "" : "opacity-60"}`}>
                      <td className="py-4 pr-4 font-mono text-sm text-zinc-500 dark:text-zinc-400">{String(i + 1).padStart(2, "0")}</td>
                      <td className="py-4 pr-4">
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" weight="fill" aria-hidden="true" />
                          <span>
                            <span className="block font-bold text-zinc-900 dark:text-zinc-50">{track.name}</span>
                            <span className="mt-0.5 flex flex-wrap gap-1">
                              {track.levels.map((level) => (
                                <Badge key={level} variant="outline" className="text-[11px]">{level}</Badge>
                              ))}
                            </span>
                          </span>
                        </span>
                      </td>
                      <td className="hidden py-4 pr-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 lg:table-cell">{track.description}</td>
                      <td className="py-4 pr-4">
                        <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm">
                          <span className={`h-2 w-2 rounded-full ${track.available ? "bg-emerald-500" : "border border-zinc-400 bg-transparent dark:border-zinc-500"}`} aria-hidden="true" />
                          <span className="text-zinc-700 dark:text-zinc-200">
                            {track.vendor === "cisco" ? "Cisco" : "Juniper"} · {track.available ? t("landing.trackAvailable") : t("landing.trackRoadmap")}
                          </span>
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        {track.available ? (
                          <Link href={`/exams?track=${track.slug}`} className="text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400">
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

          {/* Указатель сертификаций */}
          <div className="mt-10 border-t border-zinc-300 pt-5 dark:border-zinc-700">
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{t("landing.specIndex")}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {certifications.map((cert) => (
                <li key={cert} className="border border-zinc-300 px-2 py-1 font-mono text-xs text-zinc-600 dark:border-zinc-600 dark:text-zinc-300">
                  {cert}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ─── CTA: нижняя надпись листа ─── */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="sheet-frame px-6 py-12 text-center sm:px-12">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
            {t("landing.ctaTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-600 dark:text-zinc-300">{t("landing.ctaSubtitle")}</p>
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

      <footer className="border-t-2 border-zinc-900 dark:border-zinc-100">
        <div className="mx-auto max-w-[1400px] px-4 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400 sm:px-6 lg:px-8">
          <p>{t("landing.footer")}</p>
        </div>
      </footer>
    </div>
  );
}
