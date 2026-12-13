"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Flag } from "@phosphor-icons/react";
import { useTranslation } from "@/lib/i18n/context";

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
}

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
}: QuestionNavProps) {
  const { t } = useTranslation();
  const answeredCount = questionIds.filter((id) => !!answers[id]).length;

  return (
    <div className="hidden w-64 overflow-y-auto border-l-2 border-coal-900 bg-white p-4 dark:border-coal-100 dark:bg-coal-950 lg:block">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium capitalize text-coal-600 dark:text-coal-300">{t("exam.questions")}</h3>
        <button
          onClick={onToggleFlag}
          className={`p-1.5 rounded-lg transition-colors ${
            flagged.has(questionIds[currentIndex])
              ? "text-warning bg-warning/15"
              : "text-coal-500 hover:text-coal-300"
          }`}
        >
          <Flag className="h-4 w-4" weight="regular" />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {questionIds.map((qId, idx) => {
          const isAnswered = !!answers[qId];
          const isFlagged = flagged.has(qId);
          const isCurrent = idx === currentIndex;

          return (
            <button
              key={qId}
              onClick={() => onGoTo(idx)}
              className={`h-9 w-9 rounded-sm border text-sm font-semibold transition-colors ${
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

      <div className="mt-6 space-y-2">
        <div className="flex items-center gap-2 text-xs text-coal-500">
          <div className="h-3.5 w-3.5 rounded-sm border border-signal-500/50 bg-signal-500/20" />
          <span>
            {answeredLabel} ({answeredCount})
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-coal-500">
          <div className="h-3.5 w-3.5 rounded-sm border border-coal-300 bg-coal-100 dark:border-coal-600 dark:bg-coal-800" />
          <span>
            {unansweredLabel} ({total - answeredCount})
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-coal-500">
          <div className="h-3.5 w-3.5 rounded-sm border border-warning bg-warning/20" />
          <span>
            {flaggedLabel} ({flagged.size})
          </span>
        </div>
      </div>

      <Button
        variant="outline"
        className="mt-6 w-full border-danger/50 text-danger hover:bg-danger/10 dark:border-danger/50 dark:text-danger dark:hover:bg-danger/20"
        size="sm"
        onClick={onSubmit}
        disabled={submitting}
      >
        {submitting ? <Spinner className="h-4 w-4 mr-2" /> : null}
        {submitLabel}
      </Button>
    </div>
  );
}
