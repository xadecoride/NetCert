"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Clock, CheckCircle, BookOpen, PaperPlaneTilt } from "@phosphor-icons/react";

interface ExamHeaderProps {
  code: string;
  label: string;
  currentIndex: number;
  total: number;
  answeredCount: number;
  timeLeft: number;
  submitting: boolean;
  onSubmit: () => void;
  confirmText: string;
  submitLabel: string;
}

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s
    .toString()
    .padStart(2, "0")}`;
}

export function ExamHeader({
  code,
  label,
  currentIndex,
  total,
  answeredCount,
  timeLeft,
  submitting,
  onSubmit,
  confirmText,
  submitLabel,
}: ExamHeaderProps) {
  const progress = total > 0 ? ((currentIndex + 1) / total) * 100 : 0;

  return (
    <div className="flex flex-col gap-3 border-b-2 border-coal-900 bg-white px-4 py-3 dark:border-coal-100 dark:bg-coal-950 sm:px-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BookOpen className="h-5 w-5 text-signal-500" weight="regular" />
          <span className="whitespace-nowrap font-medium text-sm text-coal-900 dark:text-coal-100">{code || label}</span>
          <span className="text-sm font-mono tabular-nums text-coal-600 dark:text-coal-300">
            {currentIndex + 1}/{total}
          </span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden items-center gap-1.5 text-sm text-coal-500 dark:text-coal-400 min-[420px]:flex">
            <CheckCircle className="h-4 w-4 text-signal-500" weight="fill" />
            <span className="font-mono">
              {answeredCount}/{total}
            </span>
          </div>
          <Badge
            variant="outline"
            className={`flex items-center gap-2 text-sm font-mono px-3 py-1 rounded-lg ${
              timeLeft < 300
                ? "border-danger/40 bg-danger/10 text-danger dark:border-danger/50 dark:bg-danger/20 timer-warning"
                : "bg-coal-100 text-coal-700 border-coal-200 dark:bg-coal-800 dark:text-coal-200 dark:border-coal-700"
            }`}
          >
            <Clock className="h-4 w-4" weight="regular" />
            {formatTime(timeLeft)}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (confirm(confirmText)) {
                onSubmit();
              }
            }}
            disabled={submitting}
            className="border-danger/50 text-danger hover:bg-danger/10 dark:border-danger/50 dark:hover:bg-danger/20"
          >
            {submitting ? (
              <Spinner className="h-4 w-4 mr-1.5" />
            ) : (
              <PaperPlaneTilt className="h-4 w-4 mr-1.5" weight="regular" />
            )}
            <span className="hidden sm:inline">{submitLabel}</span>
          </Button>
        </div>
      </div>
      <div className="tick-rule h-[7px] w-full text-coal-400 dark:text-coal-500" aria-hidden="true" />
      <div className="w-full h-1.5 bg-coal-200 dark:bg-coal-700 overflow-hidden">
        <motion.div
          className="h-full bg-signal-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
