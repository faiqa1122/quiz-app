"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";
import Confetti from "./Confetti";
import ScoreRing from "./ScoreRing";
import { useToast } from "./Toast";
import Icon from "./ui/Icon";
import { errorMessage } from "@/lib/client-error";
import { formatTime, grade, percent } from "@/lib/utils";
import type { QuizDetail } from "@/lib/types";

type Phase = "intro" | "playing" | "review" | "result";

export default function QuizPlayer({ quiz }: { quiz: QuizDetail }) {
  const { toast } = useToast();
  const questions = quiz.questions;

  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [elapsed, setElapsed] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const unanswered = questions.length - answeredCount;
  const current = questions[index];

  // Timer (sirf dikhane ke liye, quiz is par band nahi hota)
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Keyboard: 1-4 jawab chunein, left/right arrow sawal badlein
  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const q = questions[index];
      if (["1", "2", "3", "4"].includes(e.key)) {
        setAnswers((a) => ({ ...a, [q.id]: Number(e.key) - 1 }));
      } else if (e.key === "ArrowRight") {
        setIndex((i) => Math.min(i + 1, questions.length - 1));
      } else if (e.key === "ArrowLeft") {
        setIndex((i) => Math.max(i - 1, 0));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, index, questions]);

  async function submit() {
    setLoading(true);
    const res = await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quizId: quiz.id,
        answers: questions.map((q) => ({ questionId: q.id, selectedIndex: answers[q.id] })),
      }),
    }).catch(() => null);

    const data = res ? await res.json().catch(() => null) : null;
    setLoading(false);
    setConfirmOpen(false);

    if (res?.ok) {
      setResult({ score: data.score, total: data.total });
      setPhase("result");
    } else {
      toast("error", errorMessage(data, "Submit nahi ho saka, dobara koshish karein"));
    }
  }

  /* ---------- Shuruaat ---------- */
  if (phase === "intro") {
    return (
      <div className="card anim-pop mx-auto max-w-xl p-6 sm:p-8">
        <span className="chip bg-lemon-soft">
          <Icon name="bolt" className="h-3.5 w-3.5" /> Quiz tayyar hai
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold">{quiz.title}</h1>
        {quiz.description && <p className="mt-2 text-muted">{quiz.description}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="chip bg-grape-soft">
            <Icon name="flag" className="h-3.5 w-3.5" /> {questions.length} sawal
          </span>
          <span className="chip bg-mint-soft">
            <Icon name="clock" className="h-3.5 w-3.5" /> Timer chalega
          </span>
          <span className="chip bg-pink-soft">Sirf ek dafa de sakte hain</span>
        </div>
        <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-muted">
          <li>Keyboard se 1, 2, 3, 4 dabake jawab chun sakte hain</li>
          <li>Left aur right arrow se sawal badal sakte hain</li>
          <li>Mushkil sawal par flag laga kar baad mein wapas aa sakte hain</li>
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={() => setPhase("playing")} className="btn btn-grape px-6 py-3">
            Quiz shuru karein <Icon name="arrowRight" />
          </button>
          <Link href="/dashboard" className="btn px-6 py-3">
            Wapas
          </Link>
        </div>
      </div>
    );
  }

  /* ---------- Result ---------- */
  if (phase === "result" && result) {
    const p = percent(result.score, result.total);
    const g = grade(p);
    return (
      <div className="card anim-pop mx-auto max-w-xl p-6 text-center sm:p-8">
        {p >= 70 && <Confetti />}
        <h1 className="font-display text-3xl font-extrabold">{g.label}</h1>
        <p className="mt-1 text-muted">{quiz.title}</p>
        <div className="mt-6 flex justify-center">
          <ScoreRing value={p} size={170} color={g.color} label="score" />
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <span className="chip bg-mint-soft">
            <Icon name="check" className="h-3.5 w-3.5" /> {result.score} sahi
          </span>
          <span className="chip bg-pink-soft">
            <Icon name="x" className="h-3.5 w-3.5" /> {result.total - result.score} galat
          </span>
          <span className="chip bg-lemon-soft">
            <Icon name="clock" className="h-3.5 w-3.5" /> {formatTime(elapsed)}
          </span>
        </div>
        <Link href="/dashboard" className="btn btn-grape mt-7 px-6 py-3">
          Dashboard par wapas
        </Link>
      </div>
    );
  }

  /* ---------- Review ---------- */
  if (phase === "review") {
    return (
      <div className="card anim-pop mx-auto max-w-2xl p-6 sm:p-8">
        <h1 className="font-display text-3xl font-extrabold">Jawab check karein</h1>
        <p className="mt-1 text-muted">
          {unanswered === 0
            ? "Saare sawalon ke jawab ho gaye. Submit se pehle aakhri nazar dal lein."
            : `${unanswered} sawal ka jawab baqi hai. Submit karne ke liye sab ka jawab dein.`}
        </p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {questions.map((q, i) => {
            const done = answers[q.id] !== undefined;
            return (
              <li key={q.id}>
                <button
                  onClick={() => {
                    setIndex(i);
                    setPhase("playing");
                  }}
                  className="btn w-full justify-between text-left"
                  style={{ background: done ? "color-mix(in srgb, var(--mint) 30%, var(--surface))" : "color-mix(in srgb, var(--bubblegum) 30%, var(--surface))" }}
                >
                  <span className="truncate">
                    {i + 1}. {q.text}
                  </span>
                  <span className="flex items-center gap-1">
                    {flagged[q.id] && <Icon name="flag" className="h-4 w-4" />}
                    <Icon name={done ? "check" : "x"} className="h-4 w-4" />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={() => setPhase("playing")} className="btn">
            <Icon name="arrowLeft" className="h-4 w-4" /> Sawalon par wapas
          </button>
          <button onClick={() => setConfirmOpen(true)} disabled={unanswered > 0} className="btn btn-mint">
            Submit karein <Icon name="check" className="h-4 w-4" />
          </button>
        </div>
        <ConfirmDialog
          open={confirmOpen}
          title="Quiz submit karein?"
          message="Submit karne ke baad jawab badle nahi ja sakte aur quiz dobara nahi diya ja sakta."
          confirmLabel="Haan, submit karo"
          loading={loading}
          onConfirm={submit}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    );
  }

  /* ---------- Sawal ---------- */
  const isLast = index === questions.length - 1;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="chip bg-grape-soft">
          Sawal {index + 1} / {questions.length}
        </span>
        <span className="chip bg-lemon-soft tabular-nums">
          <Icon name="clock" className="h-3.5 w-3.5" /> {formatTime(elapsed)}
        </span>
      </div>

      <div className="h-4 overflow-hidden rounded-full border-2 border-edge bg-surface" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answeredCount}>
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${(answeredCount / questions.length) * 100}%`, background: "var(--mint)" }}
        />
      </div>

      <nav className="mt-4 flex flex-wrap gap-2" aria-label="Sawalon ki list">
        {questions.map((q, i) => {
          const done = answers[q.id] !== undefined;
          return (
            <button
              key={q.id}
              onClick={() => setIndex(i)}
              aria-label={`Sawal ${i + 1}${done ? ", jawab ho gaya" : ""}${flagged[q.id] ? ", flag laga hai" : ""}`}
              aria-current={i === index}
              className="relative grid h-9 w-9 place-items-center rounded-lg border-2 border-edge text-sm font-extrabold text-[#1b1446] transition-transform hover:-translate-y-0.5"
              style={{
                background: i === index ? "var(--lemon)" : done ? "var(--mint)" : "var(--surface)",
                color: i === index || done ? "#1b1446" : "var(--text)",
                boxShadow: i === index ? "2px 2px 0 var(--shadow-c)" : undefined,
              }}
            >
              {i + 1}
              {flagged[q.id] && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-edge bg-bubblegum" />}
            </button>
          );
        })}
      </nav>

      <div key={current.id} className="card anim-pop mt-5 p-5 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-2xl font-extrabold leading-snug">{current.text}</h2>
          <button
            onClick={() => setFlagged((f) => ({ ...f, [current.id]: !f[current.id] }))}
            className="btn btn-sm shrink-0"
            aria-pressed={!!flagged[current.id]}
            style={flagged[current.id] ? { background: "var(--bubblegum)", color: "#1b1446" } : undefined}
            title="Baad mein dekhne ke liye flag lagayein"
          >
            <Icon name="flag" className="h-4 w-4" />
            <span className="hidden sm:inline">Flag</span>
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          {current.options.map((o, i) => (
            <button
              key={i}
              onClick={() => setAnswers((a) => ({ ...a, [current.id]: i }))}
              aria-pressed={answers[current.id] === i}
              className="key"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-edge bg-surface text-sm font-extrabold text-ink">
                {"ABCD"[i]}
              </span>
              <span className="flex-1">{o}</span>
              <kbd className="hidden rounded border border-current px-1.5 text-xs opacity-60 sm:block">{i + 1}</kbd>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex justify-between gap-3">
        <button onClick={() => setIndex((i) => i - 1)} disabled={index === 0} className="btn">
          <Icon name="arrowLeft" className="h-4 w-4" /> Pichla
        </button>
        {isLast ? (
          <button onClick={() => setPhase("review")} className="btn btn-grape">
            Jawab check karein <Icon name="check" className="h-4 w-4" />
          </button>
        ) : (
          <button onClick={() => setIndex((i) => i + 1)} className="btn btn-grape">
            Agla <Icon name="arrowRight" className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
