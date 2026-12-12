"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Warning,
  CaretDown,
  Spinner,
  ArrowSquareOut,
  BookOpen,
} from "@phosphor-icons/react";

import { withAuth } from "@/lib/with-auth";
import { useTranslation } from "@/lib/i18n/context";
import { attemptsApi } from "@/lib/api";
import { springTransition, fadeInUp } from "@/lib/motion";

import { PageShell, PageHeader } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionReveal } from "@/components/motion/SectionReveal";

function formatDate(locale: string, iso: string) {
  return new Date(iso).toLocaleDateString(locale === "ru" ? "ru-RU" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(seconds: number) {
  const m = Math.floor((seconds || 0) / 60);
  const s = (seconds || 0) % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface ReviewQuestion {
  id: string;
  body: string;
  options?: { id: string; text: string; is_correct?: boolean }[];
  question_type: string;
  difficulty: number;
  explanation?: string;
  reference_urls?: string[];
  user_answer: string;
  is_correct?: boolean;
  was_flagged: boolean;
  time_spent_seconds: number;
}

function QuestionReviewCard({ q, index }: { q: ReviewQuestion; index: number; locale: string }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(true);

  const userAnswerIds = useMemo(() => {
    if (!q.user_answer) return [];
    return q.question_type === "multiple-choice" ? q.user_answer.split(",") : [q.user_answer];
  }, [q.user_answer, q.question_type]);


  return (
    <Card className={q.is_correct === true ? "border-signal-200 dark:border-signal-900/30" : q.is_correct === false ? "border-red-200 dark:border-red-900/30" : ""}>
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-start justify-between gap-4 text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="text-xs">
              {t("exam.question")} {index + 1}
            </Badge>
            {q.is_correct === true ? (
              <Badge variant="success" className="text-xs">
                <CheckCircle className="h-3 w-3 mr-1" weight="fill" />
                {t("review.correct")}
              </Badge>
            ) : q.is_correct === false ? (
              <Badge variant="danger" className="text-xs">
                <XCircle className="h-3 w-3 mr-1" weight="fill" />
                {t("review.incorrect")}
              </Badge>
            ) : (
              <Badge variant="warning" className="text-xs">
                <Warning className="h-3 w-3 mr-1" weight="fill" />
                {t("review.unanswered")}
              </Badge>
            )}
            {q.was_flagged && (
              <Badge variant="outline" className="text-amber-600 border-amber-500/30 text-xs">
                {t("exam.flagged")}
              </Badge>
            )}
          </div>
          <p className="text-coal-900 dark:text-coal-100 font-medium whitespace-pre-wrap">{q.body}</p>
        </div>
        <CaretDown
          className={`h-5 w-5 text-coal-400 transition-transform shrink-0 ${expanded ? "rotate-180" : ""}`}
          weight="bold"
        />
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={springTransition}
            className="overflow-hidden"
          >
            <div className="pt-4 mt-4 border-t border-coal-200 dark:border-coal-800 space-y-4">
              {q.question_type !== "fill-blank" && q.options && q.options.length > 0 ? (
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const selected = userAnswerIds.includes(opt.id);
                    const isCorrect = opt.is_correct;
                    return (
                      <div
                        key={opt.id}
                        className={`flex items-center gap-3 p-3 rounded-xl border text-sm ${
                          isCorrect
                            ? "bg-signal-50 dark:bg-signal-900/10 border-signal-200 dark:border-signal-900/30 text-signal-700 dark:text-signal-300"
                            : selected
                            ? "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-300"
                            : "bg-coal-50 dark:bg-coal-900 border-coal-200 dark:border-coal-800 text-coal-600 dark:text-coal-400"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isCorrect
                              ? "border-signal-500 bg-signal-500"
                              : selected
                              ? "border-red-500 bg-red-500"
                              : "border-coal-400"
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle className="h-3 w-3 text-white" weight="fill" />
                          ) : selected ? (
                            <XCircle className="h-3 w-3 text-white" weight="fill" />
                          ) : null}
                        </div>
                        <span className="flex-1">{opt.text}</span>
                        {selected && (
                          <span className="text-xs font-medium">
                            {t("review.yourAnswer")}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-coal-50 dark:bg-coal-900 border border-coal-200 dark:border-coal-800">
                    <p className="text-xs text-coal-500 mb-1">{t("review.yourAnswer")}</p>
                    <p className="font-mono text-sm text-coal-900 dark:text-coal-100">
                      {q.user_answer || t("review.noAnswer")}
                    </p>
                  </div>
                </div>
              )}

              {q.explanation && (
                <div className="p-4 rounded-xl bg-mint-50 dark:bg-mint-900/10 border border-mint-200 dark:border-mint-900/30">
                  <p className="text-sm font-medium text-mint-800 dark:text-mint-300 mb-1 flex items-center gap-2">
                    <BookOpen className="h-4 w-4" weight="fill" />
                    {t("review.explanation")}
                  </p>
                  <p className="text-sm text-mint-700 dark:text-mint-200 whitespace-pre-wrap">{q.explanation}</p>
                </div>
              )}

              {q.reference_urls && q.reference_urls.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {q.reference_urls.map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-signal-600 hover:text-signal-500"
                    >
                      {t("review.viewDocs")}
                      <ArrowSquareOut className="h-3 w-3" weight="bold" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

function ReviewDetailPageContent() {
  const { t, locale } = useTranslation();
  const params = useParams();
  const attemptId = params.id as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    attemptsApi
      .getDetails(attemptId)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
  }, [attemptId]);

  if (loading) {
    return (
      <PageShell className="min-h-[100dvh] flex items-center justify-center">
        <Spinner className="h-8 w-8 text-signal-500 animate-spin" weight="bold" />
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell className="min-h-[100dvh]">
        <div className="text-center py-24">
          <Warning className="h-16 w-16 mx-auto mb-4 text-coal-300 dark:text-coal-600" weight="light" />
          <h2 className="text-xl font-semibold text-coal-900 dark:text-coal-100 mb-2">
            {t("review.notFound")}
          </h2>
          <p className="text-coal-500 dark:text-coal-400 mb-6">{error || t("review.notFoundDesc")}</p>
          <div className="flex items-center justify-center gap-3">
            <Link href="/review">
              <Button variant="outline">{t("review.backToExams")}</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="primary">{t("review.viewDashboard")}</Button>
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  const attempt = data;
  const questions: ReviewQuestion[] = attempt.questions || [];
  const rawScore = Number.isFinite(attempt.score) ? attempt.score : 0;
  const score = Math.round(rawScore);
  const passingScore = Number.isFinite(attempt.passing_score) ? attempt.passing_score : 70;
  const passed = rawScore >= passingScore;

  return (
    <PageShell className="min-h-[100dvh]">
      <motion.div variants={fadeInUp}>
        <Link
          href="/review"
          className="inline-flex items-center gap-1.5 text-sm text-coal-500 hover:text-signal-600 transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" weight="regular" />
          {t("review.backToExams")}
        </Link>
      </motion.div>

      <PageHeader
        badge={
          <Badge variant={passed ? "success" : "danger"}>
            {passed ? t("review.passed") : t("review.failed")}
          </Badge>
        }
        title={attempt.exam_name || `${t("exam.examLabel")} ${attempt.exam_id?.slice(0, 8)}`}
        subtitle={formatDate(locale, attempt.started_at)}
      />

      <SectionReveal>
        <div className="hud-panel mb-8 grid grid-cols-2 md:grid-cols-4">
          {[
            { value: `${Math.round(score)}%`, label: t("exam.toPass")?.replace(" to pass", "") },
            { value: attempt.questions_correct || 0, label: t("review.correct") },
            { value: attempt.questions_answered || 0, label: t("review.answered") },
            { value: formatDuration(attempt.duration_seconds), label: t("review.duration") },
          ].map((f, i) => (
            <div key={i} className={`px-4 py-3.5 ${i > 0 ? "border-l border-coal-300 dark:border-coal-600" : ""} ${i >= 2 ? "max-md:border-t max-md:border-coal-300 dark:max-md:border-coal-600" : ""}`}>
              <p className="text-2xl font-extrabold tracking-tight text-coal-900 dark:text-coal-50"><span className="tabular-nums font-mono">{f.value}</span></p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-coal-500 dark:text-coal-400">{f.label}</p>
            </div>
          ))}
        </div>
      </SectionReveal>

      <SectionReveal>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-coal-900 dark:text-coal-100">
            {t("review.questionReview")}
          </h2>
          <p className="text-sm text-coal-500 dark:text-coal-400">
            {questions.length} {t("exam.questions")}
          </p>
        </div>
      </SectionReveal>

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <SectionReveal key={q.id} delay={idx * 0.02}>
            <QuestionReviewCard q={q} index={idx} locale={locale} />
          </SectionReveal>
        ))}
      </div>

      <SectionReveal className="mt-10 flex flex-wrap items-center gap-3">
        <Link href="/exams">
          <Button variant="primary">
            {t("review.takeAnother")}
            <ArrowLeft className="h-4 w-4 ml-2 rotate-180" weight="regular" />
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button variant="outline">{t("review.viewDashboard")}</Button>
        </Link>
      </SectionReveal>
    </PageShell>
  );
}

function ReviewDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[100dvh]">
          <Spinner className="h-8 w-8 text-signal-500 animate-spin" weight="bold" />
        </div>
      }
    >
      <ReviewDetailPageContent />
    </Suspense>
  );
}

export default withAuth(ReviewDetailPage);
