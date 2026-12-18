import Link from "next/link";
import { redirect } from "next/navigation";
import CreateQuizForm from "@/components/CreateQuizForm";
import DeleteQuizButton from "@/components/DeleteQuizButton";
import Header from "@/components/Header";
import { getUser, serverFetch } from "@/lib/api";
import type { MyQuiz, ReceivedAttempt } from "@/lib/types";

export default async function TeacherPage() {
  const user = await getUser();
  if (!user) redirect("/login");
  // Student ko ijazat nahi
  if (user.role !== "TEACHER") redirect("/dashboard");

  const [quizzesRes, attemptsRes] = await Promise.all([
    serverFetch<MyQuiz[]>("/quizzes/mine"),
    serverFetch<ReceivedAttempt[]>("/attempts/received"),
  ]);
  const quizzes = quizzesRes.data ?? [];
  const attempts = attemptsRes.data ?? [];

  return (
    <main className="mx-auto max-w-2xl p-4">
      <Header user={user} />

      <h2 className="mb-3 text-lg font-semibold">Naya quiz banayein</h2>
      <div className="mb-8">
        <CreateQuizForm />
      </div>

      <h2 className="mb-3 text-lg font-semibold">Mere quizzes</h2>
      {quizzes.length === 0 && <p className="mb-8 opacity-70">Abhi aapne koi quiz nahi banaya.</p>}
      <ul className="mb-8 flex flex-col gap-3">
        {quizzes.map((q) => (
          <li key={q.id} className="flex items-center justify-between rounded border p-3">
            <div>
              <Link href={`/quizzes/${q.id}`} className="font-medium underline">
                {q.title}
              </Link>
              <p className="text-sm opacity-70">
                {q.questionCount} sawal, {q.attemptCount} students ne diya
              </p>
            </div>
            <DeleteQuizButton id={q.id} />
          </li>
        ))}
      </ul>

      <h2 className="mb-3 text-lg font-semibold">Students ke results</h2>
      {attempts.length === 0 && <p className="opacity-70">Abhi kisi student ne quiz nahi diya.</p>}
      {attempts.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-2">Student</th>
                <th className="p-2">Quiz</th>
                <th className="p-2">Score</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a.id} className="border-b">
                  <td className="p-2">
                    {a.user.name}
                    <span className="block text-xs opacity-70">{a.user.email}</span>
                  </td>
                  <td className="p-2">{a.quiz.title}</td>
                  <td className="p-2">
                    {a.score} / {a.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
