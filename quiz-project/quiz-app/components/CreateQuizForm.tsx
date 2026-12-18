"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { errorMessage } from "@/lib/client-error";

type DraftQuestion = { text: string; options: string[]; correctIndex: number };

const emptyQuestion = (): DraftQuestion => ({
  text: "",
  options: ["", "", "", ""],
  correctIndex: 0,
});

export default function CreateQuizForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyQuestion()]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  function updateQuestion(i: number, patch: Partial<DraftQuestion>) {
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  }

  function updateOption(qi: number, oi: number, value: string) {
    setQuestions((qs) =>
      qs.map((q, idx) =>
        idx === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? value : o)) } : q,
      ),
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const res = await fetch("/api/quizzes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: description || undefined,
        questions,
      }),
    });
    const data = await res.json().catch(() => null);
    setLoading(false);

    if (res.ok) {
      setTitle("");
      setDescription("");
      setQuestions([emptyQuestion()]);
      setIsError(false);
      setMessage("Quiz ban gaya");
      router.refresh();
    } else {
      setIsError(true);
      setMessage(errorMessage(data));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded border p-4">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Quiz ka title"
        required
        minLength={3}
        maxLength={100}
        className="rounded border p-2"
      />
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Tafseel (optional)"
        maxLength={500}
        className="rounded border p-2"
      />

      {questions.map((q, qi) => (
        <fieldset key={qi} className="flex flex-col gap-2 rounded border p-3">
          <legend className="px-1 text-sm font-medium">Sawal {qi + 1}</legend>
          <input
            value={q.text}
            onChange={(e) => updateQuestion(qi, { text: e.target.value })}
            placeholder="Sawal likhein"
            required
            maxLength={500}
            className="rounded border p-2"
          />
          {q.options.map((o, oi) => (
            <div key={oi} className="flex items-center gap-2">
              <input
                type="radio"
                name={`correct-${qi}`}
                checked={q.correctIndex === oi}
                onChange={() => updateQuestion(qi, { correctIndex: oi })}
                title="Sahi jawab"
              />
              <input
                value={o}
                onChange={(e) => updateOption(qi, oi, e.target.value)}
                placeholder={`Option ${oi + 1}`}
                required
                maxLength={200}
                className="flex-1 rounded border p-2"
              />
            </div>
          ))}
          <p className="text-xs opacity-70">Sahi jawab wale option ke saath wala gol (radio) chunein.</p>
          {questions.length > 1 && (
            <button
              type="button"
              onClick={() => setQuestions((qs) => qs.filter((_, idx) => idx !== qi))}
              className="self-start text-sm text-red-600 underline"
            >
              Ye sawal hatao
            </button>
          )}
        </fieldset>
      ))}

      <button
        type="button"
        onClick={() => setQuestions((qs) => [...qs, emptyQuestion()])}
        disabled={questions.length >= 50}
        className="self-start rounded border px-3 py-1"
      >
        + Sawal jodein
      </button>

      <button disabled={loading} className="rounded bg-blue-600 p-2 text-white">
        {loading ? "Wait..." : "Quiz banao"}
      </button>
      {message && <p className={isError ? "text-red-600" : "text-green-600"}>{message}</p>}
    </form>
  );
}
