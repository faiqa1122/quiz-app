import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Header from "@/components/Header";
import QuizForm from "@/components/QuizForm";
import { getUser, serverFetch } from "@/lib/api";
import type { MyAttempt, QuizDetail } from "@/lib/types";

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const user = await getUser();
  if (!user) redirect("/login");

  const quizRes = await serverFetch<QuizDetail>(`/quizzes/${encodeURIComponent(id)}`);
  if (quizRes.status === 404) notFound();
  if (!quizRes.data) redirect("/dashboard");
  const quiz = quizRes.data;

  const back = user.role === "TEACHER" ? "/teacher" : "/dashboard";

  // Teacher sirf sawal aur sahi jawab dekhta hai
  if (user.role === "TEACHER") {
    return (
      <main className="mx-auto max-w-2xl p-4">
        <Header user={user} />
        <h1 className="mb-4 text-xl font-bold">{quiz.title}</h1>
        <ol className="flex list-decimal flex-col gap-4 pl-5">
          {quiz.questions.map((q) => (
            <li key={q.id}>
              <p className="mb-1 font-medium">{q.text}</p>
              <ul className="flex flex-col gap-1">
                {q.options.map((o, i) => (
                  <li key={i} className={i === q.correctIndex ? "font-medium text-green-600" : ""}>
                    {i === q.correctIndex ? "✓ " : "• "}
                    {o}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <Link href={back} className="mt-6 inline-block underline">
          Wapas
        </Link>
      </main>
    );
  }

  // Student pehle de chuka ho to dobara form nahi dikhate
  const attemptsRes = await serverFetch<MyAttempt[]>("/attempts/mine");
  const done = (attemptsRes.data ?? []).find((a) => a.quiz.id === quiz.id);

  return (
    <main className="mx-auto max-w-2xl p-4">
      <Header user={user} />
      <h1 className="mb-1 text-xl font-bold">{quiz.title}</h1>
      {quiz.description && <p className="mb-4 opacity-70">{quiz.description}</p>}

      {done ? (
        <div className="rounded border p-4">
          <p className="mb-2">Aap ye quiz de chuke hain.</p>
          <p className="text-lg font-medium">
            Score: {done.score} / {done.total}
          </p>
          <Link href={back} className="mt-4 inline-block underline">
            Wapas
          </Link>
        </div>
      ) : (
        <QuizForm quiz={quiz} />
      )}
    </main>
  );
}
