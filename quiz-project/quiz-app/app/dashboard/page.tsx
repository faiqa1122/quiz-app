import Link from "next/link";
import { redirect } from "next/navigation";
import Header from "@/components/Header";
import { getUser, serverFetch } from "@/lib/api";
import type { MyAttempt, QuizSummary } from "@/lib/types";

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect("/login");
  // Teacher ka apna panel hai
  if (user.role === "TEACHER") redirect("/teacher");

  const [quizzesRes, attemptsRes] = await Promise.all([
    serverFetch<QuizSummary[]>("/quizzes"),
    serverFetch<MyAttempt[]>("/attempts/mine"),
  ]);
  const quizzes = quizzesRes.data ?? [];
  const attempts = attemptsRes.data ?? [];

  return (
    <main className="mx-auto max-w-2xl p-4">
      <Header user={user} />

      <h2 className="mb-3 text-lg font-semibold">Quizzes</h2>
      {quizzes.length === 0 && <p className="opacity-70">Abhi koi quiz nahi hai.</p>}
      <ul className="mb-8 flex flex-col gap-3">
        {quizzes.map((q) => (
          <li key={q.id} className="flex items-center justify-between rounded border p-3">
            <div>
              <p className="font-medium">{q.title}</p>
              <p className="text-sm opacity-70">
                {q.questionCount} sawal, teacher: {q.teacher}
              </p>
            </div>
            {q.attempted ? (
              <span className="text-sm text-green-600">Ho gaya</span>
            ) : (
              <Link href={`/quizzes/${q.id}`} className="rounded bg-blue-600 px-3 py-1 text-white">
                Start
              </Link>
            )}
          </li>
        ))}
      </ul>

      <h2 className="mb-3 text-lg font-semibold">Mere results</h2>
      {attempts.length === 0 && <p className="opacity-70">Aapne abhi koi quiz nahi diya.</p>}
      <ul className="flex flex-col gap-2">
        {attempts.map((a) => (
          <li key={a.id} className="flex justify-between rounded border p-3">
            <span>{a.quiz.title}</span>
            <span className="font-medium">
              {a.score} / {a.total}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
