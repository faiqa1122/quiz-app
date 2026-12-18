"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Icon from "./ui/Icon";
import { colorFor, formatDate, grade, percent } from "@/lib/utils";
import type { MyAttempt, QuizSummary } from "@/lib/types";

type Filter = "all" | "pending" | "done";

export default function StudentDashboard({
  name,
  quizzes,
  attempts,
}: {
  name: string;
  quizzes: QuizSummary[];
  attempts: MyAttempt[];
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const attemptByQuiz = useMemo(() => {
    const map = new Map<string, MyAttempt>();
    for (const a of attempts) map.set(a.quiz.id, a);
    return map;
  }, [attempts]);

  const stats = useMemo(() => {
    const percents = attempts.map((a) => percent(a.score, a.total));
    const avg = percents.length ? Math.round(percents.reduce((s, p) => s + p, 0) / percents.length) : 0;
    return {
      pending: quizzes.filter((q) => !q.attempted).length,
      done: attempts.length,
      avg,
    };
  }, [quizzes, attempts]);

  const visible = quizzes
    .map((q, i) => ({ q, color: colorFor(i) }))
    .filter(({ q }) => {
      if (filter === "pending" && q.attempted) return false;
      if (filter === "done" && !q.attempted) return false;
      const needle = query.trim().toLowerCase();
      return !needle || q.title.toLowerCase().includes(needle) || q.teacher.toLowerCase().includes(needle);
    });

  const firstName = name.trim().split(" ")[0];
  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: quizzes.length },
    { id: "pending", label: "Pending", count: stats.pending },
    { id: "done", label: "Completed", count: stats.done },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">Student dashboard</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">
            Welcome back, {firstName}
          </h1>
        </div>
        <p className="max-w-md text-sm leading-6 text-muted">
          {stats.pending > 0
            ? `${stats.pending} ${stats.pending === 1 ? "quiz is" : "quizzes are"} ready for you.`
            : "You have completed every quiz currently assigned."}
        </p>
      </header>

      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: "Available", value: quizzes.length, icon: "book" as const },
          { label: "Completed", value: stats.done, icon: "check" as const },
          { label: "Average score", value: `${stats.avg}%`, icon: "chart" as const },
        ].map((s) => (
          <div key={s.label} className="card flex items-center gap-3 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-grape-soft">
              <Icon name={s.icon} className="h-5 w-5 text-grape" />
            </span>
            <div>
              <p className="font-display text-2xl font-extrabold leading-none">{s.value}</p>
              <p className="mt-1 text-sm text-muted">{s.label}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted">All quizzes for your class</p>
              <h2 className="mt-1 font-display text-2xl font-extrabold">Class quizzes</h2>
            </div>
            <label className="relative w-full sm:w-72">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search quizzes or teachers"
                className="input py-2 pl-9"
                aria-label="Search quizzes"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={filter === t.id}
                onClick={() => setFilter(t.id)}
                className="btn btn-sm"
                style={filter === t.id ? { background: "var(--text)", color: "var(--paper)" } : undefined}
              >
                {t.label}
                <span className="rounded-full bg-grape px-1.5 text-xs text-white">{t.count}</span>
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <div className="card mt-5 p-8 text-center">
              <Icon name="book" className="mx-auto h-10 w-10 text-muted" />
              <p className="mt-3 font-display text-xl font-extrabold">
                {quizzes.length === 0 ? "No quizzes yet" : "No quizzes found for this filter"}
              </p>
              <p className="mt-1 text-muted">
                {quizzes.length === 0
                  ? "Quizzes will appear here as soon as a teacher creates them."
                  : "Clear the search or choose another tab."}
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-edge/30 rounded-xl border border-edge/30 bg-surface">
              {visible.map(({ q, color }) => {
                const attempt = attemptByQuiz.get(q.id);
                const p = attempt ? percent(attempt.score, attempt.total) : 0;
                return (
                  <article key={q.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-lg"
                        style={{ background: color.bg, color: color.fg }}
                      >
                        <Icon name="book" className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-extrabold">{q.title}</h3>
                        <p className="mt-1 text-sm text-muted">
                          {q.teacher} · {q.questionCount} {q.questionCount === 1 ? "question" : "questions"}
                        </p>
                        {q.description && (
                          <p className="mt-1 line-clamp-1 text-sm text-muted">{q.description}</p>
                        )}
                      </div>
                    </div>
                    {attempt ? (
                      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                        <div className="text-right">
                          <p className="text-sm font-bold">{attempt.score}/{attempt.total}</p>
                          <p className="text-xs text-muted">{grade(p).label}</p>
                        </div>
                        <Link href={`/quizzes/${q.id}`} className="btn btn-sm">
                          Review
                        </Link>
                      </div>
                    ) : (
                      <Link href={`/quizzes/${q.id}`} className="btn btn-grape btn-sm shrink-0">
                        Start quiz <Icon name="arrowRight" className="h-4 w-4" />
                      </Link>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <aside>
          <h2 className="font-display text-2xl font-extrabold">My results</h2>
          {attempts.length === 0 ? (
            <div className="card mt-4 p-6 text-center">
              <Icon name="trophy" className="mx-auto h-9 w-9 text-muted" />
              <p className="mt-2 font-bold">No results yet</p>
              <p className="text-sm text-muted">Take your first quiz to see your score here.</p>
            </div>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {attempts.map((a) => {
                const p = percent(a.score, a.total);
                const g = grade(p);
                return (
                  <li key={a.id} className="card p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold leading-snug">{a.quiz.title}</p>
                      <span className="chip text-[#1b1446]" style={{ background: g.color }}>
                        {a.score}/{a.total}
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-edge/40">
                      <div className="h-full" style={{ width: `${p}%`, background: g.color }} />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-muted">
                      {g.label} • {formatDate(a.createdAt)}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </section>
    </main>
  );
}
