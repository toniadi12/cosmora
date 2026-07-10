"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui";
import { quizzesApi, coursesApi, ApiError } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { ApiQuizTake, ApiQuizResult } from "@/types";

export default function Quiz({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: course } = useApi(() => coursesApi.get(id), [id]);

  const [quiz, setQuiz] = useState<ApiQuizTake | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<ApiQuizResult | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setQuizError(null);
    quizzesApi
      .take(id)
      .then((q) => active && setQuiz(q))
      .catch((e) => active && setQuizError(e instanceof ApiError ? e.message : "Gagal memuat kuis"));
    return () => {
      active = false;
    };
  }, [id]);

  if (quizError) {
    return (
      <div className="mx-auto grid max-w-2xl place-items-center gap-4 py-24 text-center text-sm text-text-secondary">
        <p>{quizError}</p>
        <Link href={`/employee/player/${id}`}>
          <Button variant="secondary">Kembali ke Player</Button>
        </Link>
      </div>
    );
  }

  if (!quiz) {
    return <p className="mx-auto max-w-2xl text-sm text-text-secondary">Memuat kuis...</p>;
  }

  // ── Layar hasil ──
  if (result) {
    return (
      <div className="mx-auto max-w-2xl py-12">
        <div className="flex flex-col items-center gap-4 rounded-[16px] border border-border-mid bg-white-off p-10 text-center">
          {result.passed ? (
            <CheckCircle2 size={48} className="text-forest-mid" />
          ) : (
            <XCircle size={48} className="text-text-secondary" />
          )}
          <h1 className="text-2xl font-extrabold text-forest-dark">
            {result.passed ? "Lulus!" : "Belum Lulus"}
          </h1>
          <p className="text-4xl font-extrabold tabular-nums text-forest-dark">{result.score}%</p>
          <p className="text-sm text-text-secondary">
            {result.correct} dari {result.total} benar · Percobaan {result.attemptsUsed}/{result.maxAttempts}
            {" · "}nilai lulus {quiz.passingScore}%
          </p>
          <div className="mt-2 flex gap-3">
            {!result.passed && result.attemptsUsed < result.maxAttempts && (
              <Button
                variant="primary"
                onClick={() => {
                  setResult(null);
                  setAnswers({});
                  setIndex(0);
                  setQuiz((q) => (q ? { ...q, attemptsUsed: result.attemptsUsed } : q));
                }}
              >
                Coba Lagi
              </Button>
            )}
            <Link href="/employee/courses">
              <Button variant="secondary">Kembali ke Kursus</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const selected = answers[question.id];
  const allAnswered = quiz.questions.every((q) => answers[q.id] !== undefined);
  const attemptsLeft = quiz.maxAttempts - quiz.attemptsUsed;

  const select = (optionIndex: number) =>
    setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }));

  async function submit() {
    setBusy(true);
    try {
      const res = await quizzesApi.submit(
        id,
        quiz!.questions.map((q) => ({ questionId: q.id, answerIndex: answers[q.id] })),
      );
      setResult(res);
    } catch (e) {
      setQuizError(e instanceof ApiError ? e.message : "Gagal mengirim jawaban");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-sm text-text-secondary">
          <span className="font-semibold">Soal {index + 1} dari {total}</span>
          <span>
            {course?.title ?? ""} · sisa {attemptsLeft} percobaan
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-border-light">
          <div
            className="h-full rounded-full bg-forest-dark transition-[width] duration-300"
            style={{ width: `${((index + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      <div className="rounded-[16px] border border-border-mid bg-white-off p-8 text-center">
        <h1 className="text-xl font-extrabold tracking-[-0.5px] text-forest-dark">
          {question.text}
        </h1>

        <div className="mt-6 space-y-3 text-left">
          {question.options.map((option, i) => (
            <button
              key={i}
              onClick={() => select(i)}
              className={cn(
                "flex w-full items-center gap-3 rounded-[10px] border px-4 py-3.5 text-sm transition-colors",
                selected === i
                  ? "border-forest-dark bg-surface-light font-semibold text-forest-dark"
                  : "border-border-mid text-text-secondary hover:border-border-mid hover:bg-surface-light",
              )}
            >
              <span
                className={cn(
                  "grid h-6 w-6 place-items-center rounded-full border text-xs font-bold",
                  selected === i
                    ? "border-forest-dark bg-forest-dark text-white-off"
                    : "border-border-mid text-text-tertiary",
                )}
              >
                {String.fromCharCode(65 + i)}
              </span>
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button
          variant="secondary"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
        >
          Sebelumnya
        </Button>
        {index === total - 1 ? (
          <Button variant="primary" onClick={submit} disabled={!allAnswered || busy || attemptsLeft <= 0}>
            {busy ? "Mengirim..." : "Kirim Jawaban"}
          </Button>
        ) : (
          <Button variant="primary" onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}>
            Selanjutnya
          </Button>
        )}
      </div>
    </div>
  );
}
