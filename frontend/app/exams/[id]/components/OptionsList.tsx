"use client";

import { CheckCircle } from "@phosphor-icons/react";

interface Option {
  id: string;
  text: string;
}

interface OptionsListProps {
  questionType: string;
  options: Option[];
  selectedAnswer?: string;
  selectedAnswers?: string[];
  textAnswer?: string;
  onSelect: (optionId: string) => void;
  onTextChange: (value: string) => void;
  typeCommand: string;
  fillBlankHint: string;
}

export function OptionsList({
  questionType,
  options,
  selectedAnswer,
  selectedAnswers = [],
  textAnswer,
  onSelect,
  onTextChange,
  typeCommand,
  fillBlankHint,
}: OptionsListProps) {
  if (questionType === "fill-blank") {
    return (
      <div className="space-y-2.5">
        <input
          type="text"
          value={textAnswer || ""}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={typeCommand}
          className="w-full px-4 py-3 rounded-xl border border-coal-300 bg-coal-50 text-coal-900 placeholder-coal-400 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-signal-500 focus-visible:outline-offset-2 transition-all font-mono text-base dark:border-coal-700 dark:bg-coal-900 dark:text-coal-100 dark:placeholder-coal-500"
          autoComplete="off"
          spellCheck={false}
        />
        <p className="text-xs text-coal-500 dark:text-coal-400">{fillBlankHint}</p>
      </div>
    );
  }

  if (questionType === "multiple-choice") {
    return (
      <div className="space-y-2.5">
        {options.map((opt, idx) => {
          const isSelected = selectedAnswers.includes(opt.id);
          return (
            <button
              key={opt.id}
              onClick={() => onSelect(opt.id)}
              className={`w-full text-left px-5 py-3 text-[15px] font-semibold leading-relaxed rounded-md border transition-colors duration-200 ${
                isSelected
                  ? "border-signal-500 bg-signal-500/10 text-coal-900 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.3)] dark:text-white"
                  : "border-coal-300 bg-white font-semibold text-coal-900 hover:border-signal-500 dark:border-coal-600 dark:bg-coal-900 dark:text-coal-50 dark:hover:border-signal-400"
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    isSelected ? "border-signal-500 bg-signal-500" : "border-coal-400 dark:border-coal-500"
                  }`}
                >
                  {isSelected && <CheckCircle className="h-3 w-3 text-white" weight="bold" />}
                </div>
                <span className="mt-0.5 font-mono text-xs font-bold text-coal-500 dark:text-coal-300">{String.fromCharCode(65 + idx)}</span>
                <span>{opt.text}</span>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {options.map((opt, idx) => {
        const isSelected = selectedAnswer === opt.id;
        return (
          <button
            key={opt.id}
            onClick={() => onSelect(opt.id)}
            className={`w-full text-left px-5 py-3 text-[15px] font-semibold leading-relaxed rounded-md border transition-colors duration-200 ${
              isSelected
                ? "border-signal-500 bg-signal-500/10 text-coal-900 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.3)] dark:text-white"
                : "border-coal-300 bg-white font-semibold text-coal-900 hover:border-signal-500 dark:border-coal-600 dark:bg-coal-900 dark:text-coal-50 dark:hover:border-signal-400"
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  isSelected ? "border-signal-500 bg-signal-500" : "border-coal-400 dark:border-coal-500"
                }`}
              >
                {isSelected && <CheckCircle className="h-3 w-3 text-white" weight="fill" />}
              </div>
              <span className="mt-0.5 font-mono text-xs font-bold text-coal-500 dark:text-coal-300">{String.fromCharCode(65 + idx)}</span>
                <span>{opt.text}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
