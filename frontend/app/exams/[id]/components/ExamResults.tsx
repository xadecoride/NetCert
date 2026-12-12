"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface ExamResultsProps {
  score: number;
  passingScore: number;
  congratulations: string;
  keepPracticing: string;
  youPassed: string;
  youFailed: string;
  requiredToPass: string;
  reviewAnswers: string;
  backToExams: string;
  attemptId?: string;
}

export function ExamResults({
  score,
  passingScore,
  congratulations,
  keepPracticing,
  youPassed,
  youFailed,
  requiredToPass,
  reviewAnswers,
  backToExams,
  attemptId,
}: ExamResultsProps) {
  const router = useRouter();
  const passed = score >= passingScore;

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-4 bg-coal-50 dark:bg-coal-1000 text-coal-900 dark:text-coal-100">
      <div className="max-w-md text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 150, damping: 15 }}
        >
          <div className="mb-6 flex justify-center">
            <span className={`inline-block -rotate-2 border-2 px-3 py-1 font-mono text-lg font-bold ${passed ? "text-signal-600 dark:text-signal-400" : "text-red-600 dark:text-red-400"}`}>
              {passed ? youPassed : youFailed}
            </span>
          </div>
        </motion.div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight mb-2 text-coal-900 dark:text-coal-100">
          {passed ? congratulations : keepPracticing}
        </h1>
                <div className="font-mono text-6xl font-bold tracking-tighter mb-2 text-coal-900 dark:text-coal-100">
          {Math.round(score)}%
        </div>
        <p className="text-coal-500 dark:text-coal-500 mb-8">
          {passingScore}
          {requiredToPass}
        </p>
        <div className="flex justify-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.push(attemptId ? `/review/${attemptId}` : "/review")}
          >
            {reviewAnswers}
          </Button>
          <Button variant="primary" onClick={() => router.push("/exams")}>
            {backToExams}
          </Button>
        </div>
      </div>
    </div>
  );
}
