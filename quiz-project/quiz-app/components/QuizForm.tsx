"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { errorMessage } from "@/lib/client-error";
import type { QuizDetail } from "@/lib/types";

export default function QuizForm({ quiz }: { quiz: QuizDetail }) {
  const router = useRouter();
  // questionId -> chuna hua option ka number
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);

  const allAnswered = quiz.questions.every((q) => answers[q.id] !== undefined);

  async function submit() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quizId: quiz.id,
        answers: quiz.questions.map((q) => ({
          questionId: q.id,
          selectedIndex: answers[q.id],
        })),
      }),
    });
    const data = await res.json().catch(() => null);
    setLoading(false);

    if (res.ok) {
      setResult({ score: data.score, total: data.total });
      router.refresh();
    } else {
      setError(errorMessage(data));
    }
  }

  if (result) {
    return (
      <div className="rounded border p-4">
        <p className="mb-2">Quiz mukammal!</p>
        <p className="text-2xl font-bold">
          Score: {result.score} / {result.total}
        </p>
        <Link href="/dashboard" className="mt-4 inline-block underline">
          Dashboard par wapas
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {quiz.questions.map((q, qi) => (
        <fieldset key={q.id} className="rounded border p-3">
          <legend className="px-1 font-medium">
            {qi + 1}. {q.text}
          </legend>
          <div className="mt-2 flex flex-col gap-2">
            {q.options.map((o, oi) => (
              <label key={oi} className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name={`q-${q.id}`}
                  checked={answers[q.id] === oi}
                  onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                />
                {o}
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      {error && <p className="text-red-600">{error}</p>}
      <button
        onClick={submit}
        disabled={!allAnswered || loading}
        className="rounded bg-blue-600 p-2 text-white disabled:opacity-50"
      >
        {loading ? "Wait..." : "Submit"}
      </button>
    </div>
  );
}
