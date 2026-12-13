"use client";

import { useReducedMotion } from "framer-motion";

/**
 * NetworkSchematic — статичная инженерная схема сети (v3, с нуля):
 * ортогональные связи, устройства рамками с LED и подписями,
 * пакеты бегут по линкам (SMIL animateMotion, отключаются при
 * prefers-reduced-motion). Никаких старых компонентов не использует.
 */

type Kind = "core" | "dist" | "acc" | "host";

interface DeviceProps {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub: string;
  kind: Kind;
}

const STROKE: Record<Kind, string> = {
  core: "#38bdf8",
  dist: "#57bfa9",
  acc: "#63636b",
  host: "#2a2a30",
};

function Device({ x, y, w, h, label, sub, kind }: DeviceProps) {
  const cx = x + w / 2;
  return (
    <g className="group cursor-pointer">
      {/* hover-подсветка */}
      <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx={8} fill="none" stroke="#38bdf8" strokeWidth={1.5} opacity={0} className="transition-opacity duration-150 group-hover:opacity-100" />
      <rect x={x} y={y} width={w} height={h} rx={5} fill="#0e0e11" stroke={STROKE[kind]} strokeWidth={kind === "core" ? 2 : 1.5} />
      {/* LED-индикаторы */}
      <circle cx={x + w - 18} cy={y + 9} r={2.4} fill="#2fbf71" className="animate-pulse" />
      <circle cx={x + w - 10} cy={y + 9} r={2.4} fill={kind === "core" ? "#ff5500" : "#3f3f46"} />
      {/* Глифы по ролям */}
      {kind === "core" && (
        <g stroke="#38bdf8" strokeWidth={1.6} fill="none" aria-hidden="true">
          <line x1={x + 10} y1={y + h - 12} x2={x + 26} y2={y + h - 12} />
          <line x1={x + 10} y1={y + h - 18} x2={x + 26} y2={y + h - 18} />
          <line x1={x + 10} y1={y + h - 24} x2={x + 26} y2={y + h - 24} />
        </g>
      )}
      {kind === "acc" && (
        <g fill="#2a2a30" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={cx - 21 + i * 12} y={y + h - 13} width={8} height={6} rx={1} />
          ))}
        </g>
      )}
      {kind === "host" && (
        <g stroke="#8e8e96" strokeWidth={1.4} aria-hidden="true">
          <line x1={cx} y1={y + h} x2={cx} y2={y + h + 6} />
          <line x1={cx - 9} y1={y + h + 7} x2={cx + 9} y2={y + h + 7} />
        </g>
      )}
      <text x={cx} y={y + h / 2 - 1} textAnchor="middle" className="fill-coal-50 font-mono text-[12px] font-bold" stroke="none">
        {label}
      </text>
      <text x={cx} y={y + h / 2 + 12} textAnchor="middle" className="fill-coal-400 font-mono text-[9px]" stroke="none">
        {sub}
      </text>
    </g>
  );
}

interface LinkProps {
  d: string;
  backbone?: boolean;
  packet?: { dur: string; begin: string; color?: string };
}

function Link({ d, backbone, packet }: LinkProps) {
  return (
    <>
      <path d={d} fill="none" stroke={backbone ? "#0288c2" : "#3f3f46"} strokeWidth={backbone ? 2.4 : 1.8} strokeLinejoin="round" strokeLinecap="round" />
      {backbone && (
        <path d={d} fill="none" stroke="#38bdf8" strokeWidth={2.4} strokeDasharray="1 9" strokeLinecap="round" className=" schematic-dash" />
      )}
      {packet && (
        <circle r={3.4} fill={packet.color ?? "#38bdf8"}>
          <animateMotion dur={packet.dur} begin={packet.begin} repeatCount="indefinite" path={d} />
        </circle>
      )}
    </>
  );
}

export function NetworkSchematic({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  const packets = !reduced;

  return (
    <svg viewBox="0 0 800 500" className={className} role="img" aria-label="Network topology: core router, two distribution routers, four access switches and four hosts">
      <defs>
        <pattern id="schemadots" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.2" r="1.2" fill="#222226" />
        </pattern>
      </defs>
      <rect x={0} y={0} width={800} height={500} fill="url(#schemadots)" />

      {/* Линки (под устройствами) */}
      <g fill="none">
        <Link d="M 360 104 V 150 H 185 V 181" backbone packet={packets ? { dur: "3.4s", begin: "-1.2s" } : undefined} />
        <Link d="M 440 104 V 150 H 615 V 181" backbone packet={packets ? { dur: "3.9s", begin: "-2.4s" } : undefined} />
        <Link d="M 247 205 H 553" backbone packet={packets ? { dur: "4.6s", begin: "-0.6s", color: "#57bfa9" } : undefined} />
        <Link d="M 150 229 V 280 H 110 V 310" packet={packets ? { dur: "2.8s", begin: "-0.9s" } : undefined} />
        <Link d="M 220 229 V 280 H 300 V 310" />
        <Link d="M 580 229 V 280 H 500 V 310" packet={packets ? { dur: "3.1s", begin: "-1.8s" } : undefined} />
        <Link d="M 650 229 V 280 H 690 V 310" />
        <Link d="M 110 350 V 416" packet={packets ? { dur: "2.2s", begin: "-0.4s", color: "#57bfa9" } : undefined} />
        <Link d="M 300 350 V 416" />
        <Link d="M 500 350 V 416" packet={packets ? { dur: "2.5s", begin: "-1.5s" } : undefined} />
        <Link d="M 690 350 V 416" />
      </g>

      {/* Устройства */}
      <Device x={325} y={48} w={150} h={56} label="CORE" sub="AS 65000" kind="core" />
      <Device x={122} y={181} w={125} h={48} label="DIST-1" sub="10.0.0.1" kind="dist" />
      <Device x={552} y={181} w={125} h={48} label="DIST-2" sub="10.0.0.2" kind="dist" />
      <Device x={62} y={310} w={96} h={40} label="SW-ACC-1" sub="VLAN 10" kind="acc" />
      <Device x={252} y={310} w={96} h={40} label="SW-ACC-2" sub="VLAN 20" kind="acc" />
      <Device x={452} y={310} w={96} h={40} label="SW-ACC-3" sub="VLAN 30" kind="acc" />
      <Device x={642} y={310} w={96} h={40} label="SW-ACC-4" sub="VLAN 40" kind="acc" />
      <Device x={78} y={416} w={64} h={38} label="HOST-1" sub="10.0.1.10" kind="host" />
      <Device x={268} y={416} w={64} h={38} label="HOST-2" sub="10.0.2.10" kind="host" />
      <Device x={468} y={416} w={64} h={38} label="HOST-3" sub="10.0.3.10" kind="host" />
      <Device x={658} y={416} w={64} h={38} label="HOST-4" sub="10.0.4.10" kind="host" />

      {/* Подписи сегментов */}
      <text x={400} y={140} textAnchor="middle" className="fill-coal-500 font-mono text-[10px]" stroke="none">BACKBONE</text>
      <text x={400} y={196} textAnchor="middle" className="fill-coal-500 font-mono text-[10px]" stroke="none">OSPF AREA 0</text>
    </svg>
  );
}
