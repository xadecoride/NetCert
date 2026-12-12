"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Сигнатура NetCert — осциллограф-трейс сетевого сигнала.
 * Рисуется один раз при появлении (или статично при reduced-motion);
 * если задан progress (0..1), трейс показывает именно пройденную долю.
 */
export function SignalTrace({
  className = "",
  progress,
  label,
}: {
  className?: string;
  progress?: number;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const target = progress === undefined ? 1 : Math.min(1, Math.max(0, progress));
  const d =
    "M0 28 L30 28 L42 8 L54 48 L66 28 L110 28 L122 14 L134 28 L180 28 L192 4 L204 52 L216 28 L260 20 L272 36 L284 28 L340 28";

  return (
    <svg
      viewBox="0 0 340 56"
      className={className}
      role="img"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      preserveAspectRatio="none"
    >
      <path d={d} fill="none" strokeWidth="1.5" className="text-zinc-300 dark:text-zinc-700" stroke="currentColor" strokeDasharray="3 5" />
      <motion.path
        d={d}
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="text-emerald-500"
        stroke="currentColor"
        initial={{ pathLength: reduce ? target : 0 }}
        animate={{ pathLength: target }}
        transition={reduce ? { duration: 0 } : { duration: 1.2, ease: "easeInOut" }}
      />
      <circle cx="4" cy="28" r="3" className="fill-emerald-500" />
    </svg>
  );
}
