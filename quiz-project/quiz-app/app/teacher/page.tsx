import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import TeacherDashboard from "@/components/TeacherDashboard";
import { getUser, serverFetch } from "@/lib/api";
import type { MyQuiz, ReceivedAttempt } from "@/lib/types";

export default async function TeacherPage() {
  const user = await getUser();
  if (!user) redirect("/login");
  // Students are not allowed to access this page.
  if (user.role !== "TEACHER") redirect("/dashboard");

  const [quizzesRes, attemptsRes] = await Promise.all([
    serverFetch<MyQuiz[]>("/quizzes/mine"),
    serverFetch<ReceivedAttempt[]>("/attempts/received"),
  ]);

  return (
    <>
      <Navbar user={user} />
      <TeacherDashboard
        name={user.name}
        quizzes={quizzesRes.data ?? []}
        attempts={attemptsRes.data ?? []}
      />
    </>
  );
}
