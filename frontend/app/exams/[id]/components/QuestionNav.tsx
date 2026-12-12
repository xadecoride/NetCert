"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Flag } from "@phosphor-icons/react";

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
  const answeredCount = questionIds.filter((id) => !!answers[id]).length;

  return (
    <div className="hidden w-64 overflow-y-auto border-l-2 border-coal-900 bg-white p-4 dark:border-coal-100 dark:bg-[#16324f] lg:block">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-coal-500 dark:text-coal-400">Questions</h3>
        <button
          onClick={onToggleFlag}
          className={`p-1.5 rounded-lg transition-colors ${
            flagged.has(questionIds[currentIndex])
              ? "text-amber-400 bg-amber-400/10"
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
              className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${
                isCurrent
                  ? "ring-2 ring-signal-500 bg-signal-500/20 text-coal-900 dark:text-white"
                  : isAnswered
                  ? "bg-signal-500/20 text-signal-600 dark:text-signal-400"
                  : "bg-coal-100 text-coal-600 hover:bg-coal-200 dark:bg-coal-800 dark:text-coal-400 dark:hover:bg-coal-700"
              } ${isFlagged ? "ring-1 ring-amber-500" : ""}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-2">
        <div className="flex items-center gap-2 text-xs text-coal-500">
          <div className="h-3.5 w-3.5 rounded-sm border border-signal-500 bg-signal-500/30" />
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
          <div className="h-3.5 w-3.5 rounded-sm border border-amber-500 bg-amber-500/20" />
          <span>
            {flaggedLabel} ({flagged.size})
          </span>
        </div>
      </div>

      <Button
        variant="primary"
        className="w-full mt-6"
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
