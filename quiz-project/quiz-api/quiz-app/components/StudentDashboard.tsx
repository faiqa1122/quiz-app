"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ScoreRing from "./ScoreRing";
import Icon from "./ui/Icon";
import { colorFor, formatDate, grade, percent } from "@/lib/utils";
import type { MyAttempt, QuizSummary } from "@/lib/types";

type Filter = "all" | "pending" | "done";

const TITLES = ["Naya student", "Seekhne wala", "Quiz shauqeen", "Quiz master", "Quiz legend"];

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
    const best = percents.length ? Math.max(...percents) : 0;
    const xp = attempts.reduce((s, a) => s + a.score * 10, 0);
    return {
      pending: quizzes.filter((q) => !q.attempted).length,
      done: attempts.length,
      avg,
      best,
      xp,
      level: Math.floor(xp / 100) + 1,
      levelProgress: xp % 100,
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
    { id: "all", label: "Sab", count: quizzes.length },
    { id: "pending", label: "Baqi", count: stats.pending },
    { id: "done", label: "Mukammal", count: stats.done },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-6" style={{ background: "var(--grape)", color: "#fff" }}>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
            Assalam o Alaikum, {firstName}
          </h1>
          <p className="mt-2 max-w-md font-medium text-white/85">
            {stats.pending > 0
              ? `Aapke liye ${stats.pending} naye quizzes intezar kar rahe hain.`
              : stats.done > 0
                ? "Aapne saare quizzes mukammal kar liye. Shabash!"
                : "Abhi koi quiz nahi hai. Teacher ke quiz banate hi yahan nazar aayega."}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="chip text-[#1b1446]" style={{ background: "var(--lemon)" }}>
              <Icon name="trophy" className="h-3.5 w-3.5" /> Level {stats.level}: {TITLES[Math.min(stats.level - 1, 4)]}
            </span>
            <div className="h-3 w-40 overflow-hidden rounded-full border-2 border-edge bg-white/30">
              <div
                className="h-full transition-all duration-700"
                style={{ width: `${stats.levelProgress}%`, background: "var(--lemon)" }}
              />
            </div>
            <span className="text-sm font-semibold">{stats.xp} XP</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1 lg:grid-rows-3 lg:gap-3">
          {[
            { label: "Mukammal quizzes", value: stats.done, bg: "var(--mint)", icon: "check" as const },
            { label: "Average score", value: `${stats.avg}%`, bg: "var(--sky)", icon: "chart" as const },
            { label: "Sabse behtar", value: `${stats.best}%`, bg: "var(--lemon)", icon: "trophy" as const },
          ].map((s) => (
            <div
              key={s.label}
              className="card flex items-center justify-between gap-2 p-4 text-[#1b1446]"
              style={{ background: s.bg }}
            >
              <div>
                <p className="font-display text-3xl font-extrabold leading-none">{s.value}</p>
                <p className="mt-1 text-sm font-bold">{s.label}</p>
              </div>
              <Icon name={s.icon} className="hidden h-8 w-8 opacity-70 sm:block" />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold">Quizzes</h2>
            <label className="relative w-full sm:w-64">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Quiz ya teacher dhoondein"
                className="input py-2 pl-9"
                aria-label="Quiz dhoondein"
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
                {quizzes.length === 0 ? "Abhi koi quiz nahi" : "Is filter mein koi quiz nahi mila"}
              </p>
              <p className="mt-1 text-muted">
                {quizzes.length === 0
                  ? "Jaise hi teacher quiz banayega, wo yahan nazar aayega."
                  : "Search saaf karein ya doosra tab chunein."}
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {visible.map(({ q, color }) => {
                const attempt = attemptByQuiz.get(q.id);
                const p = attempt ? percent(attempt.score, attempt.total) : 0;
                return (
                  <article key={q.id} className="card flex flex-col overflow-hidden">
                    <div className="p-4" style={{ background: color.bg, color: color.fg }}>
                      <h3 className="font-display text-xl font-extrabold leading-snug">{q.title}</h3>
                      <p className="mt-1 text-sm font-semibold opacity-90">Teacher: {q.teacher}</p>
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                      <p className="text-sm text-muted">{q.description || "Koi tafseel nahi di gayi."}</p>
                      <div className="flex items-center justify-between gap-3">
                        <span className="chip">
                          <Icon name="flag" className="h-3.5 w-3.5" /> {q.questionCount} sawal
                        </span>
                        {attempt ? (
                          <div className="flex items-center gap-2">
                            <ScoreRing value={p} size={52} color={grade(p).color} />
                            <span className="text-sm font-bold">
                              {attempt.score}/{attempt.total}
                            </span>
                          </div>
                        ) : (
                          <Link href={`/quizzes/${q.id}`} className="btn btn-grape btn-sm">
                            Start karein <Icon name="arrowRight" className="h-4 w-4" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <aside>
          <h2 className="font-display text-2xl font-extrabold">Mere results</h2>
          {attempts.length === 0 ? (
            <div className="card mt-4 p-6 text-center">
              <Icon name="trophy" className="mx-auto h-9 w-9 text-muted" />
              <p className="mt-2 font-bold">Abhi koi result nahi</p>
              <p className="text-sm text-muted">Pehla quiz dein, score yahan dikhega.</p>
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
                    <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-edge">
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
