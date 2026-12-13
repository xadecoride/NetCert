"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { OptionsList } from "./OptionsList";

interface Option {
  id: string;
  text: string;
}

interface Question {
  id: string;
  body: string;
  options: Option[];
  question_type: string;
  difficulty: number;
}

interface QuestionCardProps {
  question: Question;
  index: number;
  total: number;
  selectedAnswer?: string;
  selectedAnswers?: string[];
  textAnswer?: string;
  onSelect: (optionId: string) => void;
  onTextChange: (value: string) => void;
  questionLabel: string;
  easyLabel: string;
  mediumLabel: string;
  hardLabel: string;
  typeCommand: string;
  fillBlankHint: string;
}

const CODE_LINE =
  /(^|\s)(Router|Switch|R\d+|user@)[#>]|^\s*(show|set|delete|configure|exit|commit|ping|traceroute|load|clear)\b|^\s*\[.*\]|^\s*\d+\.\d+\.\d+\.\d+|^\s*ge-\d+\/\d+\/\d+|^\s*[A-Za-z0-9_-]+#|--.*--|^\s*[A-Za-z0-9_-]+>/;

function isCodeBlock(text: string): boolean {
  const lines = text.split("\n").filter((l) => l.trim() !== "");
  if (lines.length < 2) return false;
  const codeish = lines.filter((l) => CODE_LINE.test(l)).length;
  return codeish >= Math.ceil(lines.length / 2);
}

/* Текст вопроса: абзацы разделяются пустыми строками; CLI/конфиги -
   моноширинные блоки с подложкой, остальное - обычный текст с pre-wrap. */
function QuestionBody({ body }: { body: string }) {
  const blocks = body
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <div className="space-y-3 whitespace-pre-wrap text-[1.05rem] leading-[1.6] text-coal-900 dark:text-coal-50">
      {blocks.map((block, i) =>
        isCodeBlock(block) ? (
          <pre
            key={i}
            className="overflow-x-auto rounded-sm border border-coal-200 bg-coal-100 p-3 font-mono text-sm leading-relaxed text-coal-800 dark:border-coal-800 dark:bg-coal-900 dark:text-coal-100"
          >
            {block}
          </pre>
        ) : (
          <p key={i} className={i === 0 ? "text-xl font-semibold leading-[1.45]" : undefined}>
            {block}
          </p>
        )
      )}
    </div>
  );
}

/* Без внешней карточки: вопрос и варианты рендерятся напрямую на фоне
   рабочей области во всю доступную ширину. */
export function QuestionCard({
  question,
  index,
  total,
  selectedAnswer,
  selectedAnswers,
  textAnswer,
  onSelect,
  onTextChange,
  questionLabel,
  easyLabel,
  mediumLabel,
  hardLabel,
  typeCommand,
  fillBlankHint,
}: QuestionCardProps) {
  const difficultyLabel =
    question.difficulty <= 2 ? easyLabel : question.difficulty <= 3 ? mediumLabel : hardLabel;
  const difficultyColor =
    question.difficulty <= 2
      ? "text-mint-600 border-mint-500/40 dark:text-mint-400"
      : question.difficulty <= 3
      ? "text-warning border-warning/40"
      : "text-danger border-danger/40";

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
    >
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="font-mono text-xs text-coal-600 dark:text-coal-300">
          {`${questionLabel} ${index + 1}/${total}`}
        </Badge>
        {question.difficulty > 0 && (
          <Badge variant="outline" className={`text-xs ${difficultyColor}`}>
            {difficultyLabel}
          </Badge>
        )}
      </div>

      <div className="mb-6">
        <QuestionBody body={question.body} />
      </div>

      <OptionsList
        questionType={question.question_type}
        options={question.options}
        selectedAnswer={selectedAnswer}
        selectedAnswers={selectedAnswers}
        textAnswer={textAnswer}
        onSelect={onSelect}
        onTextChange={onTextChange}
        typeCommand={typeCommand}
        fillBlankHint={fillBlankHint}
      />
    </motion.div>
  );
}
