import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import QuizPlayer from "@/components/QuizPlayer";
import ScoreRing from "@/components/ScoreRing";
import Icon from "@/components/ui/Icon";
import { getUser, serverFetch } from "@/lib/api";
import { grade, percent } from "@/lib/utils";
import type { MyAttempt, QuizDetail } from "@/lib/types";

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const user = await getUser();
  if (!user) redirect("/login");

  const quizRes = await serverFetch<QuizDetail>(`/quizzes/${encodeURIComponent(id)}`);
  if (quizRes.status === 404) notFound();
  if (!quizRes.data) redirect("/dashboard");
  const quiz = quizRes.data;

  // Teacher: preview questions and correct answers
  if (user.role === "TEACHER") {
    return (
      <>
        <Navbar user={user} />
        <main className="mx-auto w-full max-w-3xl px-4 py-8">
          <Link href="/teacher" className="btn btn-sm">
            <Icon name="arrowLeft" className="h-4 w-4" /> Wapas
          </Link>
          <h1 className="mt-5 font-display text-3xl font-extrabold">{quiz.title}</h1>
          {quiz.description && <p className="mt-1 text-muted">{quiz.description}</p>}
          <p className="mt-2 text-sm font-semibold text-muted">Only you can see the correct answers.</p>
          <ol className="mt-6 flex flex-col gap-4">
            {quiz.questions.map((q, qi) => (
              <li key={q.id} className="card p-5">
                <p className="font-display text-lg font-extrabold">
                  {qi + 1}. {q.text}
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {q.options.map((o, i) => {
                    const correct = i === q.correctIndex;
                    return (
                      <li
                        key={i}
                        className="flex items-center gap-3 rounded-xl border-2 border-edge px-3 py-2 font-semibold"
                        style={correct ? { background: "var(--mint)", color: "#1b1446" } : undefined}
                      >
                        <span className="grid h-7 w-7 place-items-center rounded-lg border-2 border-edge bg-surface text-xs font-extrabold text-ink">
                          {"ABCD"[i]}
                        </span>
                        <span className="flex-1">{o}</span>
                        {correct && <Icon name="check" />}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </main>
      </>
    );
  }

  // Student: show only the score if the quiz was already taken
  const attemptsRes = await serverFetch<MyAttempt[]>("/attempts/mine");
  const done = (attemptsRes.data ?? []).find((a) => a.quiz.id === quiz.id);

  return (
    <>
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-8">
        {done ? (
          <div className="card mx-auto max-w-xl p-8 text-center">
            <h1 className="font-display text-2xl font-extrabold">You have already taken this quiz</h1>
            <p className="mt-1 text-muted">{quiz.title}</p>
            <div className="mt-6 flex justify-center">
              <ScoreRing
                value={percent(done.score, done.total)}
                size={150}
                color={grade(percent(done.score, done.total)).color}
                label={`${done.score} / ${done.total}`}
              />
            </div>
            <Link href="/dashboard" className="btn btn-grape mt-7 px-6 py-3">
              Dashboard par wapas
            </Link>
          </div>
        ) : (
          <QuizPlayer quiz={quiz} />
        )}
      </main>
    </>
  );
}
