"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Flag, PaperPlaneTilt } from "@phosphor-icons/react";
import { useTranslation } from "@/lib/i18n/context";

export function formatExamTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

interface QuestionNavProps {
  total: number;
  currentIndex: number;
  answers: Record<string, string>;
  flagged: Set<string>;
  questionIds: string[];
  onGoTo: (index: number) => void;
  onToggleFlag: () => void;
  answeredLabel: string;
  unansweredLabel: string;
  flaggedLabel: string;
  submitLabel: string;
  onSubmit: () => void;
  submitting: boolean;
  /** Верхний блок бывшей шапки экзамена. */
  examCode?: string;
  examLabel?: string;
  timeLeft: number;
  confirmText: string;
}

/* Компактный сайдбар 200px: таймер, прогресс и Submit наверху,
   сетка вопросов 5 колонок по 28px, легенда одной строкой. */
export function QuestionNav({
  total,
  currentIndex,
  answers,
  flagged,
  questionIds,
  onGoTo,
  onToggleFlag,
  answeredLabel,
  unansweredLabel,
  flaggedLabel,
  submitLabel,
  onSubmit,
  submitting,
  examCode,
  examLabel,
  timeLeft,
  confirmText,
}: QuestionNavProps) {
  const { t } = useTranslation();
  const answeredCount = questionIds.filter((id) => !!answers[id]).length;
  const lowTime = timeLeft >= 0 && timeLeft < 300;

  return (
    <div className="hidden w-[200px] shrink-0 overflow-y-auto border-l border-coal-300 bg-white p-3 dark:border-coal-800 dark:bg-coal-950 lg:block">
      {/* Верх: код экзамена, таймер, прогресс, завершение */}
      <div className="space-y-2 border-b border-coal-200 pb-3 dark:border-coal-800">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-mono text-xs font-semibold text-coal-900 dark:text-coal-50">{examCode || examLabel}</span>
          <span className="font-mono text-xs tabular-nums text-coal-500 dark:text-coal-400">
            {currentIndex + 1}/{total}
          </span>
        </div>
        <div
          className={`font-mono text-xl font-bold tabular-nums tracking-wide ${
            lowTime ? "timer-warning text-danger" : "text-coal-950 dark:text-coal-50"
          }`}
          aria-label="time-left"
        >
          {formatExamTime(Math.max(0, timeLeft))}
        </div>
        <p className="text-[11px] text-coal-500 dark:text-coal-400">
          {answeredLabel}: <span className="font-mono tabular-nums">{answeredCount}/{total}</span>
        </p>
        <Button
          variant="outline"
          size="sm"
          className="w-full border-danger/50 text-danger hover:bg-danger/10 dark:border-danger/50 dark:hover:bg-danger/20"
          onClick={() => {
            if (confirm(confirmText)) onSubmit();
          }}
          disabled={submitting}
        >
          {submitting ? <Spinner className="mr-1.5 h-4 w-4" /> : <PaperPlaneTilt className="mr-1.5 h-4 w-4" weight="regular" aria-hidden="true" />}
          {submitLabel}
        </Button>
      </div>

      <div className="mb-2 mt-3 flex items-center justify-between">
        <h3 className="text-xs font-medium capitalize text-coal-600 dark:text-coal-300">{t("exam.questions")}</h3>
        <button
          onClick={onToggleFlag}
          aria-label={flaggedLabel}
          className={`rounded-sm p-1 transition-colors ${
            flagged.has(questionIds[currentIndex])
              ? "text-warning bg-warning/15"
              : "text-coal-500 hover:text-coal-950 dark:hover:text-coal-100"
          }`}
        >
          <Flag className="h-4 w-4" weight="regular" />
        </button>
      </div>

      <div className="grid grid-cols-5 gap-1">
        {questionIds.map((qId, idx) => {
          const isAnswered = !!answers[qId];
          const isFlagged = flagged.has(qId);
          const isCurrent = idx === currentIndex;

          return (
            <button
              key={qId}
              onClick={() => onGoTo(idx)}
              aria-current={isCurrent}
              className={`h-7 w-7 rounded-sm border text-xs font-semibold transition-colors ${
                isCurrent
                  ? "border-signal-600 bg-signal-500 text-white"
                  : isAnswered
                  ? "border-signal-500/50 bg-signal-500/20 text-signal-700 dark:text-signal-300"
                  : "border-coal-300 bg-coal-100 text-coal-700 hover:bg-coal-200 dark:border-coal-700 dark:bg-coal-800 dark:text-coal-300 dark:hover:bg-coal-700"
              } ${isFlagged && !isCurrent ? "ring-2 ring-warning ring-inset" : ""}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-coal-500 dark:text-coal-400">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm border border-signal-500/50 bg-signal-500/20" />
          {answeredLabel} <span className="font-mono tabular-nums">({answeredCount})</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm border border-coal-300 bg-coal-100 dark:border-coal-600 dark:bg-coal-800" />
          {unansweredLabel} <span className="font-mono tabular-nums">({total - answeredCount})</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm border border-warning bg-warning/20" />
          {flaggedLabel} <span className="font-mono tabular-nums">({flagged.size})</span>
        </span>
      </div>
    </div>
  );
}
