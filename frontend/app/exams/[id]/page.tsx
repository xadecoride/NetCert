"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useTranslation } from "@/lib/i18n/context";
import { attemptsApi, examsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Spinner } from "@/components/ui/spinner";
import { QuestionCard } from "./components/QuestionCard";
import { QuestionNav, formatExamTime } from "./components/QuestionNav";
import { ExamResults } from "./components/ExamResults";
import {
  BookOpen,
  ArrowLeft,
  CaretLeft,
  PaperPlaneTilt,
  CaretRight,
  Flag,
} from "@phosphor-icons/react";

interface Question {
  id: string;
  body: string;
  options: { id: string; text: string }[];
  question_type: string;
  difficulty: number;
}

export default function ExamSessionPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const examId = params.id as string;
  const { t } = useTranslation();

  const [exam, setExam] = useState<any>(null);
  const [attempt, setAttempt] = useState<any>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [multiAnswers, setMultiAnswers] = useState<Record<string, string[]>>({});
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [timeLeft, setTimeLeft] = useState(-1);
  const [pageReady, setPageReady] = useState(false);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [_questionTimes, setQuestionTimes] = useState<Record<string, number>>({});

  const questionTimesRef = useRef<Record<string, number>>({});
  const questionStartRef = useRef(Date.now());
  const submittingRef = useRef(false);
  const handleCompleteRef = useRef<() => Promise<void>>(async () => {});

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
    if (examId) {
      examsApi
        .get(examId)
        .then(setExam)
        .catch((err) => {
          console.error("Failed to load exam:", err);
          setError(err.message || t("exam.loadQuestionsError"));
        })
        .finally(() => setPageReady(true));
    }
  }, [isAuthenticated, authLoading, examId, router, t]);

  const startExam = async () => {
    setStarting(true);
    setError(null);
    try {
      const att = await attemptsApi.start({
        exam_id: examId,
        mode: "exam",
      });
      setAttempt(att);

      const qs = await attemptsApi.getQuestions(att.id);
      if (!qs || qs.length === 0) {
        throw new Error(t("exam.noQuestionsError"));
      }

      const sanitized = qs.map((q: any) => ({
        ...q,
        body: q.body.replace(/\\n/g, "\n").replace(/^Exhibit:\s*---/gm, "---"),
        options: (q.options || []).map((opt: any) => ({
          id: opt.id,
          text: opt.text,
        })),
      }));

      for (let i = sanitized.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [sanitized[i], sanitized[j]] = [sanitized[j], sanitized[i]];
      }

      setQuestions(sanitized);
      setTimeLeft(att.duration_seconds || exam?.duration_minutes * 60 || 5400);
      questionStartRef.current = Date.now();
    } catch (err: any) {
      console.error("Failed to start exam:", err);
      setError(err.message || t("exam.loadQuestionsError"));
    } finally {
      setStarting(false);
    }
  };

  useEffect(() => {
    if (!timeLeft || completed || paused) return;
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft, completed, paused]);

  useEffect(() => {
    if (timeLeft === 0 && attempt && !completed && !paused && !submittingRef.current) {
      handleCompleteRef.current().catch((err) =>
        console.error("Timer-triggered completion failed:", err)
      );
    }
  }, [timeLeft, attempt, completed]);

  const handleAnswer = (optionId: string) => {
    if (!currentQuestion) return;
    if (currentQuestion.question_type === "multiple-choice") {
      const current = multiAnswers[currentQuestion.id] || [];
      const exists = current.includes(optionId);
      const next = exists ? current.filter((id) => id !== optionId) : [...current, optionId];
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: next.join(",") }));
      setMultiAnswers((prev) => ({ ...prev, [currentQuestion.id]: next }));
    } else {
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
    }
  };

  const handleTextAnswer = (value: string) => {
    if (!currentQuestion) return;
    setTextAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
  };

  const toggleFlag = () => {
    if (!currentQuestion) return;
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  };

  const recordTimeForCurrentQuestion = useCallback(() => {
    if (!currentQuestion) return;
    const spent = Math.floor((Date.now() - questionStartRef.current) / 1000);
    if (spent > 0) {
      questionTimesRef.current[currentQuestion.id] =
        (questionTimesRef.current[currentQuestion.id] || 0) + spent;
    }
    questionStartRef.current = Date.now();
  }, [currentQuestion]);

  const goToQuestion = (index: number) => {
    recordTimeForCurrentQuestion();
    setCurrentIndex(index);
    questionStartRef.current = Date.now();
  };

  useEffect(() => {
    if (!questions.length || completed) return;
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;

      if (paused) {
        if (e.key === " " || e.key === "Escape") {
          e.preventDefault();
          setPaused(false);
        }
        return;
      }

      switch (e.key) {
        case "ArrowRight":
        case "d":
        case "D":
        case "л":
        case "Л":
          e.preventDefault();
          if (currentIndex < totalQuestions - 1) goToQuestion(currentIndex + 1);
          break;
        case "ArrowLeft":
        case "a":
        case "A":
        case "ф":
        case "Ф":
          e.preventDefault();
          if (currentIndex > 0) goToQuestion(currentIndex - 1);
          break;
        case " ":
          e.preventDefault();
          setPaused(true);
          break;
        case "Enter":
          e.preventDefault();
          if (answers[currentQuestion?.id] && currentIndex < totalQuestions - 1) {
            goToQuestion(currentIndex + 1);
          }
          break;
        default: {
          const num = parseInt(e.key, 10);
          const opt = currentQuestion?.options?.[num - 1];
          if (!isNaN(num) && num >= 1 && opt && currentQuestion.question_type !== "fill-blank" && currentQuestion.question_type !== "drag-drop") {
            e.preventDefault();
            handleAnswer(opt.id);
          }
          break;
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [questions.length, completed, paused, currentIndex, totalQuestions, answers, multiAnswers, currentQuestion]);

  const handleComplete = useCallback(async () => {
    if (!attempt || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      recordTimeForCurrentQuestion();
      setQuestionTimes({ ...questionTimesRef.current });

      for (const [qId, answer] of Object.entries(answers)) {
        if (!answer) continue;
        await attemptsApi.submitAnswer(attempt.id, {
          question_id: qId,
          answer,
          time_spent_seconds: questionTimesRef.current[qId] || 0,
          was_flagged: flagged.has(qId),
        });
      }
      const res = await attemptsApi.complete(attempt.id);
      setResult(res);
      setCompleted(true);
    } catch (err) {
      console.error("Failed to complete exam:", err);
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg || t("exam.submitError"));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [attempt, answers, flagged, t, recordTimeForCurrentQuestion]);

  handleCompleteRef.current = handleComplete;

  if (!pageReady) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-coal-50 dark:bg-coal-1000" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-4">
          <div className="tick-rule h-[7px] w-44 text-coal-400 dark:text-coal-500" aria-hidden="true" />
          <p className="font-mono text-sm text-coal-500 dark:text-coal-400">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-coal-50 px-4 text-coal-900 dark:bg-coal-1000 dark:text-coal-100">
        <div className="hud-panel w-full max-w-lg p-8 text-center">
          <BookOpen className="h-16 w-16 mx-auto mb-6 text-signal-500" weight="light" />
          <h1 className="text-3xl font-bold tracking-tight mb-2 text-coal-900 dark:text-coal-100">
            {exam?.name || t("exam.examLabel")}
          </h1>
          <p className="text-coal-400 mb-2 font-mono text-sm">{exam?.code}</p>
          <div className="flex justify-center gap-4 mb-8 text-sm text-coal-500">
            <span>
              {exam?.total_questions || 10} {t("exam.questions")}
            </span>
            <span>
              {exam?.duration_minutes || 90} {t("exam.minutes")}
            </span>
            <span>
              {exam?.passing_score || 65}
              {t("exam.toPass")}
            </span>
          </div>
          <p className="text-coal-600 text-sm mb-8 max-w-sm mx-auto">
            {t("exam.startDescription")}
          </p>
          {error && (
            <div className="hud-panel mb-6 p-4 text-left" role="alert">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm leading-relaxed text-danger">{error}</p>
                <span className="shrink-0 -rotate-2 border-2 border-danger px-2 py-0.5 font-mono text-[11px] font-bold text-danger">RETURNED</span>
              </div>
              <div className="mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (!exam) window.location.reload();
                    else { setError(null); void startExam(); }
                  }}
                >
                  {t("common.retry")}
                </Button>
              </div>
            </div>
          )}
          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={() => router.push("/exams")}>
              <ArrowLeft className="h-4 w-4 mr-2" weight="regular" />
              {t("exam.backToExams")}
            </Button>
            <Button variant="primary" onClick={startExam} disabled={starting} size="lg">
              {starting ? <Spinner className="h-5 w-5 mr-2" /> : null}
              {t("exam.startExam")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (completed && result) {
    return (
      <div className="exam-mode">
        <ExamResults
          score={result?.score || 0}
          passingScore={exam?.passing_score || 65}
          congratulations={t("exam.congratulations")}
          keepPracticing={t("exam.keepPracticing")}
          youPassed={t("exam.youPassed")}
          youFailed={t("exam.youFailed")}
          requiredToPass={t("exam.requiredToPass")}
          reviewAnswers={t("exam.reviewAnswers")}
          backToExams={t("exam.backToExamsBtn")}
          attemptId={attempt?.id}
        />
      </div>
    );
  }

  return (
    <div className="exam-mode flex flex-col">

      {paused && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-coal-950/85" role="dialog" aria-label={t("common.paused")}>
          <div className="text-center">
            <p className="font-display text-2xl font-bold tracking-wide text-coal-50">{t("common.paused")}</p>
            <p className="mt-2 text-sm text-coal-400">{t("common.pressSpaceToResume")}</p>
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto px-6 py-6 lg:px-8">
          {currentQuestion && (
            <div className="w-full">
              <QuestionCard
                question={currentQuestion}
                index={currentIndex}
                total={totalQuestions}
                selectedAnswer={answers[currentQuestion.id]}
                selectedAnswers={multiAnswers[currentQuestion.id] || []}
                textAnswer={textAnswers[currentQuestion.id]}
                onSelect={handleAnswer}
                onTextChange={handleTextAnswer}
                questionLabel={t("exam.question")}
                easyLabel={t("exam.easy")}
                mediumLabel={t("exam.medium")}
                hardLabel={t("exam.hard")}
                typeCommand={t("exam.typeCommand")}
                fillBlankHint={t("exam.fillBlankHint")}
              />
            </div>
          )}
        </div>
        {/* Bottom navigation bar (desktop): одна тонкая строка, закреплена внизу */}
        {currentQuestion && (
        <div className="hidden border-t border-coal-300 bg-white px-6 py-2 dark:border-coal-800 dark:bg-coal-950 lg:block">
          <div className="flex w-full items-center justify-between gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="h-8"
              onClick={() => goToQuestion(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
            >
              <CaretLeft className="h-4 w-4 mr-2" weight="regular" />
              {t("exam.previous")}
            </Button>
            <div className="hidden items-center gap-4 text-[11px] text-coal-500 dark:text-coal-400 xl:flex" aria-hidden="true">
              <span className="inline-flex items-center gap-1"><Kbd>1</Kbd>–<Kbd>4</Kbd> {t("exam.selectAnswer")}</span>
              <span className="inline-flex items-center gap-1"><Kbd>Enter</Kbd> {t("exam.next")}</span>
              <span className="inline-flex items-center gap-1"><Kbd>Space</Kbd> {t("common.paused")}</span>
              <span className="inline-flex items-center gap-1"><Kbd>←</Kbd><Kbd>→</Kbd> {t("exam.question")}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className={`h-8 ${flagged.has(currentQuestion.id) ? "border-warning/50 text-warning" : ""}`}
                onClick={toggleFlag}
              >
                <Flag className="h-4 w-4 mr-2" weight="regular" />
                {flagged.has(currentQuestion.id) ? t("exam.flagged") : t("exam.flag")}
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="h-8"
                onClick={() => goToQuestion(Math.min(totalQuestions - 1, currentIndex + 1))}
                disabled={currentIndex === totalQuestions - 1}
              >
                {t("exam.next")}
                <CaretRight className="h-4 w-4 ml-2" weight="regular" />
              </Button>
            </div>
          </div>
        </div>
        )}
        </div>

        <QuestionNav
          total={totalQuestions}
          currentIndex={currentIndex}
          answers={answers}
          flagged={flagged}
          questionIds={questions.map((q) => q.id)}
          onGoTo={goToQuestion}
          onToggleFlag={toggleFlag}
          answeredLabel={t("exam.answered")}
          unansweredLabel={t("exam.unanswered")}
          flaggedLabel={t("exam.flagged")}
          submitLabel={t("exam.submitExam")}
          onSubmit={handleComplete}
          submitting={submitting}
          examCode={exam?.code}
          examLabel={t("exam.examLabel")}
          timeLeft={timeLeft}
          confirmText={t("exam.confirmSubmit")}
        />
      </div>

      {/* Mobile bottom nav */}
      <div className="flex items-center justify-between border-t border-coal-300 bg-white px-4 py-2 dark:border-coal-800 dark:bg-coal-950 lg:hidden">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => goToQuestion(Math.max(0, currentIndex - 1))}
          disabled={currentIndex === 0}
        >
          <CaretLeft className="h-4 w-4" weight="regular" />
        </Button>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleFlag}
            className={`p-2 rounded-lg ${
              flagged.has(currentQuestion?.id || "") ? "text-warning" : "text-coal-500"
            }`}
          >
            <Flag className="h-4 w-4" weight="regular" />
          </button>
          <span className="font-mono text-xs tabular-nums text-coal-500 dark:text-coal-400">
            {currentIndex + 1}/{totalQuestions} · {formatExamTime(Math.max(0, timeLeft))}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => goToQuestion(Math.min(totalQuestions - 1, currentIndex + 1))}
            disabled={currentIndex === totalQuestions - 1}
            aria-label={t("exam.next")}
          >
            <CaretRight className="h-4 w-4" weight="regular" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 px-0 border-danger/50 text-danger dark:border-danger/50"
            aria-label={t("exam.submitExam")}
            disabled={submitting}
            onClick={() => { if (confirm(t("exam.confirmSubmit"))) void handleComplete(); }}
          >
            <PaperPlaneTilt className="h-4 w-4" weight="regular" />
          </Button>
        </div>
      </div>
    </div>
  );
}
