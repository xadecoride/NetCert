"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
      ? "text-signal-400 border-signal-500/30"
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
      <Card>
        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-coal-300 pb-4 dark:border-coal-600">
          <Badge variant="outline" className="text-coal-500 border-coal-300 dark:text-coal-400 dark:border-coal-700 text-xs">
            {`${questionLabel} ${index + 1}/${total}`}
          </Badge>
          {question.difficulty > 0 && (
            <Badge variant="outline" className={`text-xs ${difficultyColor}`}>
              {difficultyLabel}
            </Badge>
          )}
        </div>

        <h2 className="text-xl lg:text-2xl font-semibold mb-8 leading-[1.6] text-coal-900 dark:text-coal-100 whitespace-pre-wrap">
          {question.body}
        </h2>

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
      </Card>
    </motion.div>
  );
}
