import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import StudentDashboard from "@/components/StudentDashboard";
import { getUser, serverFetch } from "@/lib/api";
import type { MyAttempt, QuizSummary } from "@/lib/types";

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect("/login");
  // Teachers use their own panel.
  if (user.role === "TEACHER") redirect("/teacher");

  const [quizzesRes, attemptsRes] = await Promise.all([
    serverFetch<QuizSummary[]>("/quizzes"),
    serverFetch<MyAttempt[]>("/attempts/mine"),
  ]);

  return (
    <>
      <Navbar user={user} />
      <StudentDashboard
        name={user.name}
        quizzes={quizzesRes.data ?? []}
        attempts={attemptsRes.data ?? []}
      />
    </>
  );
}
