"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";
import QuizBuilder from "./QuizBuilder";
import { useToast } from "./Toast";
import Icon, { type IconName } from "./ui/Icon";
import { colorFor, downloadCsv, formatDate, grade, percent } from "@/lib/utils";
import type { MyQuiz, ReceivedAttempt } from "@/lib/types";

type Tab = "overview" | "create" | "quizzes" | "results";
type Sort = "newest" | "high" | "low";

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: "overview", label: "Overview", icon: "chart" },
  { id: "create", label: "Naya quiz", icon: "plus" },
  { id: "quizzes", label: "Mere quizzes", icon: "book" },
  { id: "results", label: "Results", icon: "users" },
];

export default function TeacherDashboard({
  name,
  quizzes,
  attempts,
}: {
  name: string;
  quizzes: MyQuiz[];
  attempts: ReceivedAttempt[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("overview");
  const [toDelete, setToDelete] = useState<MyQuiz | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [query, setQuery] = useState("");
  const [quizFilter, setQuizFilter] = useState("all");
  const [sort, setSort] = useState<Sort>("newest");

  const stats = useMemo(() => {
    const percents = attempts.map((a) => percent(a.score, a.total));
    const avg = percents.length ? Math.round(percents.reduce((s, p) => s + p, 0) / percents.length) : 0;

    // Har student ka average
    const byStudent = new Map<string, { name: string; email: string; sum: number; n: number }>();
    for (const a of attempts) {
      const s = byStudent.get(a.user.email) ?? { name: a.user.name, email: a.user.email, sum: 0, n: 0 };
      s.sum += percent(a.score, a.total);
      s.n += 1;
      byStudent.set(a.user.email, s);
    }
    const top = [...byStudent.values()]
      .map((s) => ({ ...s, avg: Math.round(s.sum / s.n) }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 5);

    // Har quiz ka average
    const byQuiz = new Map<string, { sum: number; n: number }>();
    for (const a of attempts) {
      const q = byQuiz.get(a.quiz.id) ?? { sum: 0, n: 0 };
      q.sum += percent(a.score, a.total);
      q.n += 1;
      byQuiz.set(a.quiz.id, q);
    }
    return { avg, students: byStudent.size, top, byQuiz };
  }, [attempts]);

  const filteredResults = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = attempts.filter((a) => {
      if (quizFilter !== "all" && a.quiz.id !== quizFilter) return false;
      return (
        !needle ||
        a.user.name.toLowerCase().includes(needle) ||
        a.user.email.toLowerCase().includes(needle) ||
        a.quiz.title.toLowerCase().includes(needle)
      );
    });
    if (sort === "high") list.sort((a, b) => percent(b.score, b.total) - percent(a.score, a.total));
    if (sort === "low") list.sort((a, b) => percent(a.score, a.total) - percent(b.score, b.total));
    return list;
  }, [attempts, query, quizFilter, sort]);

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    const res = await fetch(`/api/quizzes/${encodeURIComponent(toDelete.id)}`, { method: "DELETE" }).catch(() => null);
    setDeleting(false);
    if (res?.ok) {
      toast("success", "Quiz delete ho gaya");
      setToDelete(null);
      router.refresh();
    } else {
      toast("error", "Quiz delete nahi ho saka");
    }
  }

  function exportCsv() {
    downloadCsv("quiz-results.csv", [
      ["Student", "Email", "Quiz", "Score", "Total", "Percent", "Date"],
      ...filteredResults.map((a) => [
        a.user.name,
        a.user.email,
        a.quiz.title,
        a.score,
        a.total,
        percent(a.score, a.total),
        formatDate(a.createdAt),
      ]),
    ]);
    toast("success", "CSV file download ho rahi hai");
  }

  const firstName = name.trim().split(" ")[0];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="card p-6" style={{ background: "var(--tangerine)", color: "#1b1446" }}>
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Teacher panel, {firstName}</h1>
        <p className="mt-1 font-semibold">Quizzes banayein aur apne students ka score dekhein.</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className="btn"
            style={tab === t.id ? { background: "var(--text)", color: "var(--paper)" } : undefined}
          >
            <Icon name={t.icon} className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {/* ---------- Overview ---------- */}
        {tab === "overview" && (
          <div className="anim-pop space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: "Quizzes", value: quizzes.length, bg: "var(--grape)", fg: "#fff" },
                { label: "Total attempts", value: attempts.length, bg: "var(--mint)", fg: "#1b1446" },
                { label: "Students", value: stats.students, bg: "var(--sky)", fg: "#1b1446" },
                { label: "Average score", value: `${stats.avg}%`, bg: "var(--lemon)", fg: "#1b1446" },
              ].map((s) => (
                <div key={s.label} className="card p-4" style={{ background: s.bg, color: s.fg }}>
                  <p className="font-display text-4xl font-extrabold leading-none">{s.value}</p>
                  <p className="mt-2 text-sm font-bold">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="card p-5">
                <h2 className="font-display text-xl font-extrabold">Top students</h2>
                {stats.top.length === 0 ? (
                  <p className="mt-3 text-muted">Abhi kisi student ne quiz nahi diya.</p>
                ) : (
                  <ol className="mt-4 space-y-3">
                    {stats.top.map((s, i) => (
                      <li key={s.email} className="flex items-center gap-3">
                        <span
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-edge font-extrabold text-[#1b1446]"
                          style={{ background: i === 0 ? "var(--lemon)" : "var(--surface)", color: i === 0 ? "#1b1446" : "var(--text)" }}
                        >
                          {i === 0 ? <Icon name="trophy" className="h-4 w-4" /> : i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{s.name}</p>
                          <div className="mt-1 h-2.5 overflow-hidden rounded-full border-2 border-edge">
                            <div className="h-full" style={{ width: `${s.avg}%`, background: grade(s.avg).color }} />
                          </div>
                        </div>
                        <span className="font-extrabold">{s.avg}%</span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              <section className="card p-5">
                <h2 className="font-display text-xl font-extrabold">Har quiz ka average</h2>
                {quizzes.length === 0 ? (
                  <p className="mt-3 text-muted">Pehle ek quiz banayein.</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {quizzes.map((q, i) => {
                      const s = stats.byQuiz.get(q.id);
                      const avg = s ? Math.round(s.sum / s.n) : null;
                      return (
                        <li key={q.id}>
                          <div className="flex justify-between gap-2 text-sm font-bold">
                            <span className="truncate">{q.title}</span>
                            <span>{avg === null ? "Abhi koi nahi" : `${avg}%`}</span>
                          </div>
                          <div className="mt-1 h-3 overflow-hidden rounded-full border-2 border-edge">
                            <div className="h-full" style={{ width: `${avg ?? 0}%`, background: colorFor(i).bg }} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>

            <section className="card p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-extrabold">Haal hi ke results</h2>
                {attempts.length > 0 && (
                  <button onClick={() => setTab("results")} className="btn btn-sm">
                    Sab dekhein
                  </button>
                )}
              </div>
              {attempts.length === 0 ? (
                <p className="mt-3 text-muted">Jaise hi koi student quiz dega, yahan nazar aayega.</p>
              ) : (
                <ul className="mt-3 divide-y-2 divide-edge/20">
                  {attempts.slice(0, 5).map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate font-bold">{a.user.name}</p>
                        <p className="truncate text-xs text-muted">{a.quiz.title}</p>
                      </div>
                      <span className="chip text-[#1b1446]" style={{ background: grade(percent(a.score, a.total)).color }}>
                        {a.score}/{a.total}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}

        {/* ---------- Naya quiz ---------- */}
        {tab === "create" && (
          <div className="anim-pop">
            <QuizBuilder onCreated={() => { router.refresh(); setTab("quizzes"); }} />
          </div>
        )}

        {/* ---------- Mere quizzes ---------- */}
        {tab === "quizzes" && (
          <div className="anim-pop">
            {quizzes.length === 0 ? (
              <div className="card p-8 text-center">
                <Icon name="book" className="mx-auto h-10 w-10 text-muted" />
                <p className="mt-3 font-display text-xl font-extrabold">Aapne abhi koi quiz nahi banaya</p>
                <button onClick={() => setTab("create")} className="btn btn-grape mt-4">
                  <Icon name="plus" className="h-4 w-4" /> Pehla quiz banayein
                </button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {quizzes.map((q, i) => {
                  const c = colorFor(i);
                  return (
                    <article key={q.id} className="card flex flex-col overflow-hidden">
                      <div className="p-4" style={{ background: c.bg, color: c.fg }}>
                        <h3 className="font-display text-xl font-extrabold leading-snug">{q.title}</h3>
                        <p className="mt-1 text-sm font-semibold opacity-90">{formatDate(q.createdAt)}</p>
                      </div>
                      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                        <p className="text-sm text-muted">{q.description || "Koi tafseel nahi."}</p>
                        <div className="flex flex-wrap gap-2">
                          <span className="chip bg-grape-soft">{q.questionCount} sawal</span>
                          <span className="chip bg-mint-soft">{q.attemptCount} ne diya</span>
                        </div>
                        <div className="flex gap-2">
                          <Link href={`/quizzes/${q.id}`} className="btn btn-sm flex-1">
                            <Icon name="eye" className="h-4 w-4" /> Dekhein
                          </Link>
                          <button onClick={() => setToDelete(q)} className="btn btn-sm btn-pink" aria-label={`${q.title} delete karein`}>
                            <Icon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ---------- Results ---------- */}
        {tab === "results" && (
          <div className="anim-pop">
            {attempts.length === 0 ? (
              <div className="card p-8 text-center">
                <Icon name="users" className="mx-auto h-10 w-10 text-muted" />
                <p className="mt-3 font-display text-xl font-extrabold">Abhi koi result nahi</p>
                <p className="mt-1 text-muted">Students ke quiz dene par unka score yahan aayega.</p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="relative min-w-52 flex-1">
                    <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Student, email ya quiz dhoondein"
                      className="input py-2 pl-9"
                      aria-label="Results dhoondein"
                    />
                  </label>
                  <select value={quizFilter} onChange={(e) => setQuizFilter(e.target.value)} className="input w-auto py-2" aria-label="Quiz chunein">
                    <option value="all">Saare quizzes</option>
                    {quizzes.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.title}
                      </option>
                    ))}
                  </select>
                  <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input w-auto py-2" aria-label="Tarteeb">
                    <option value="newest">Naye pehle</option>
                    <option value="high">Zyada score pehle</option>
                    <option value="low">Kam score pehle</option>
                  </select>
                  <button onClick={exportCsv} className="btn btn-mint">
                    <Icon name="download" className="h-4 w-4" /> CSV download
                  </button>
                </div>

                <div className="card mt-4 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-b-2 border-edge">
                        <th className="p-3">Student</th>
                        <th className="p-3">Quiz</th>
                        <th className="p-3">Score</th>
                        <th className="p-3">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredResults.map((a) => {
                        const p = percent(a.score, a.total);
                        return (
                          <tr key={a.id} className="border-b border-edge/30 last:border-0">
                            <td className="p-3">
                              <p className="font-bold">{a.user.name}</p>
                              <p className="text-xs text-muted">{a.user.email}</p>
                            </td>
                            <td className="p-3">{a.quiz.title}</td>
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                <div className="h-2.5 w-20 overflow-hidden rounded-full border-2 border-edge">
                                  <div className="h-full" style={{ width: `${p}%`, background: grade(p).color }} />
                                </div>
                                <span className="font-extrabold">
                                  {a.score}/{a.total}
                                </span>
                              </div>
                            </td>
                            <td className="p-3 text-muted">{formatDate(a.createdAt)}</td>
                          </tr>
                        );
                      })}
                      {filteredResults.length === 0 && (
                        <tr>
                          <td colSpan={4} className="p-6 text-center text-muted">
                            Is filter se koi result nahi mila.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Quiz delete karein?"
        message={`"${toDelete?.title ?? ""}" aur uske saare results hamesha ke liye delete ho jayenge.`}
        confirmLabel="Haan, delete karo"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </main>
  );
}
