"use client";

import { useState } from "react";
import { useToast } from "./Toast";
import Icon from "./ui/Icon";
import { errorMessage } from "@/lib/client-error";

type Draft = { text: string; options: string[]; correctIndex: number };

const blank = (): Draft => ({ text: "", options: ["", "", "", ""], correctIndex: 0 });

const isComplete = (q: Draft) => q.text.trim() !== "" && q.options.every((o) => o.trim() !== "");

export default function QuizBuilder({ onCreated }: { onCreated: () => void }) {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<Draft[]>([blank()]);
  const [tried, setTried] = useState(false);
  const [loading, setLoading] = useState(false);

  const completeCount = questions.filter(isComplete).length;
  const titleOk = title.trim().length >= 3;

  const patch = (i: number, p: Partial<Draft>) =>
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, ...p } : q)));

  const setOption = (qi: number, oi: number, value: string) =>
    setQuestions((qs) =>
      qs.map((q, idx) =>
        idx === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? value : o)) } : q,
      ),
    );

  const move = (i: number, dir: -1 | 1) =>
    setQuestions((qs) => {
      const j = i + dir;
      if (j < 0 || j >= qs.length) return qs;
      const copy = [...qs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const duplicate = (i: number) =>
    setQuestions((qs) => {
      if (qs.length >= 50) return qs;
      const copy = [...qs];
      copy.splice(i + 1, 0, { ...qs[i], options: [...qs[i].options] });
      return copy;
    });

  async function submit() {
    setTried(true);
    if (!titleOk || completeCount !== questions.length) {
      toast("error", "Enter a title and complete every question");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/quizzes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: description.trim() || undefined,
        questions,
      }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => null) : null;
    setLoading(false);

    if (res?.ok) {
      toast("success", "Quiz created!");
      setTitle("");
      setDescription("");
      setQuestions([blank()]);
      setTried(false);
      onCreated();
    } else {
      toast("error", errorMessage(data, "Could not create the quiz"));
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="flex flex-col gap-5">
        <div className="card p-5">
          <label className="block">
            <span className="mb-1 flex justify-between text-sm font-bold">
              Quiz title <span className="text-muted">{title.length}/100</span>
            </span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              placeholder="Example: JavaScript Basics"
              className={`input ${tried && !titleOk ? "input-error" : ""}`}
            />
          </label>
          <label className="mt-4 block">
            <span className="mb-1 flex justify-between text-sm font-bold">
              Description (optional) <span className="text-muted">{description.length}/500</span>
            </span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              rows={2}
              placeholder="What topic does this quiz cover?"
              className="input resize-none"
            />
          </label>
        </div>

        {questions.map((q, qi) => (
          <fieldset key={qi} className="card p-5">
            <legend className="sr-only">Question {qi + 1}</legend>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="chip text-white" style={{ background: "var(--grape)" }}>
                Question {qi + 1}
              </span>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => move(qi, -1)} disabled={qi === 0} className="btn btn-sm" aria-label="Move up">
                  <Icon name="up" className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => move(qi, 1)} disabled={qi === questions.length - 1} className="btn btn-sm" aria-label="Move down">
                  <Icon name="down" className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => duplicate(qi)} disabled={questions.length >= 50} className="btn btn-sm" aria-label="Duplicate question" title="Copy">
                  <Icon name="copy" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setQuestions((qs) => qs.filter((_, idx) => idx !== qi))}
                  disabled={questions.length === 1}
                  className="btn btn-sm btn-pink"
                  aria-label="Remove question"
                >
                  <Icon name="trash" className="h-4 w-4" />
                </button>
              </div>
            </div>

            <input
              value={q.text}
              onChange={(e) => patch(qi, { text: e.target.value })}
              maxLength={500}
              placeholder="Enter the question"
              className={`input mt-3 ${tried && q.text.trim() === "" ? "input-error" : ""}`}
            />

            <div className="mt-3 flex flex-col gap-2.5">
              {q.options.map((o, oi) => {
                const correct = q.correctIndex === oi;
                return (
                  <div key={oi} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => patch(qi, { correctIndex: oi })}
                      aria-pressed={correct}
                      aria-label={`Mark option ${"ABCD"[oi]} as the correct answer`}
                      title="Choose the correct answer"
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-edge font-extrabold text-[#1b1446] transition-transform active:scale-90"
                      style={{ background: correct ? "var(--mint)" : "var(--surface)", color: correct ? "#1b1446" : "var(--text)" }}
                    >
                      {correct ? <Icon name="check" className="h-5 w-5" /> : "ABCD"[oi]}
                    </button>
                    <input
                      value={o}
                      onChange={(e) => setOption(qi, oi, e.target.value)}
                      maxLength={200}
                      placeholder={`Option ${"ABCD"[oi]}`}
                      className={`input ${tried && o.trim() === "" ? "input-error" : ""}`}
                    />
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted">Click the circular button beside the correct answer (it will turn green).</p>
          </fieldset>
        ))}

        <button
          type="button"
          onClick={() => setQuestions((qs) => [...qs, blank()])}
          disabled={questions.length >= 50}
          className="btn btn-lemon self-start"
        >
          <Icon name="plus" className="h-4 w-4" /> Add question
        </button>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card p-5">
          <h3 className="font-display text-lg font-extrabold">Quiz status</h3>
          <ul className="mt-3 space-y-2 text-sm font-semibold">
            <li className="flex items-center gap-2">
              <Icon name={titleOk ? "check" : "x"} className={`h-4 w-4 ${titleOk ? "text-[#0e9f77]" : "text-muted"}`} />
              Title added
            </li>
            <li className="flex items-center gap-2">
              <Icon name={completeCount === questions.length ? "check" : "x"} className={`h-4 w-4 ${completeCount === questions.length ? "text-[#0e9f77]" : "text-muted"}`} />
              {completeCount} / {questions.length} questions complete
            </li>
          </ul>
          <div className="mt-4 h-3 overflow-hidden rounded-full border-2 border-edge">
            <div className="h-full transition-all" style={{ width: `${(completeCount / questions.length) * 100}%`, background: "var(--mint)" }} />
          </div>
          <button type="button" onClick={submit} disabled={loading} className="btn btn-grape mt-5 w-full py-3">
            {loading ? "Creating..." : "Create quiz"}
          </button>
        </div>
      </aside>
    </div>
  );
}
