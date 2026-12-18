import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/api";

export default async function Home() {
  const user = await getUser();
  if (user) redirect(user.role === "TEACHER" ? "/teacher" : "/dashboard");

  return (
    <main className="mx-auto mt-24 max-w-md p-4 text-center">
      <h1 className="mb-2 text-3xl font-bold">Quiz App</h1>
      <p className="mb-6 opacity-70">Teachers quizzes banayein, students quizzes dein.</p>
      <div className="flex justify-center gap-3">
        <Link href="/login" className="rounded bg-blue-600 px-4 py-2 text-white">
          Login
        </Link>
        <Link href="/signup" className="rounded border px-4 py-2">
          Signup
        </Link>
      </div>
    </main>
  );
}
