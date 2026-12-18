import Link from "next/link";
import { redirect } from "next/navigation";
import HeroDemo from "@/components/HeroDemo";
import { Brand } from "@/components/Navbar";
import ThemeToggle from "@/components/ThemeToggle";
import Icon, { type IconName } from "@/components/ui/Icon";
import { getUser } from "@/lib/api";

const FEATURES: {
  icon: IconName;
  title: string;
  text: string;
  bg: string;
  span: string;
}[] = [
  {
    icon: "book",
    title: "Create your own quizzes",
    text: "Write questions, add 4 options, and choose the correct answer. Duplicate or reorder questions.",
    bg: "var(--tangerine)",
    span: "md:col-span-3",
  },
  {
    icon: "clock",
    title: "Timer and keyboard shortcuts",
    text: "Students choose answers with keys 1 through 4 and navigate questions with arrow keys.",
    bg: "var(--mint)",
    span: "md:col-span-3",
  },
  {
    icon: "chart",
    title: "Results at a glance",
    text: "Each student’s score, quiz averages, and top performers. Downloadable as CSV.",
    bg: "var(--sky)",
    span: "md:col-span-2",
  },
  {
    icon: "shield",
    title: "Answers stay hidden",
    text: "Students never see the correct answers; scores are calculated by the server.",
    bg: "var(--bubblegum)",
    span: "md:col-span-2",
  },
  {
    icon: "moon",
    title: "Light and dark themes",
    text: "Use dark theme for nighttime reading with one click.",
    bg: "var(--lemon)",
    span: "md:col-span-2",
  },
];

const STEPS = [
  { title: "Teacher creates a quiz", text: "Add a title, questions, and correct answers, then publish." },
  { title: "Students take quizzes", text: "Log in and answer one question at a time." },
  { title: "Instant score", text: "Students see their results and teachers see everyone’s." },
];

export default async function Home() {
  const user = await getUser();
  if (user) redirect(user.role === "TEACHER" ? "/teacher" : "/dashboard");

  return (
    <div className="mx-auto w-full max-w-6xl px-4">
      <header className="flex items-center justify-between py-5">
        <Brand />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className="btn btn-sm">
            Login
          </Link>
          <Link href="/signup" className="btn btn-sm btn-grape">
            Signup
          </Link>
        </div>
      </header>

      <section className="grid items-center gap-10 py-10 md:grid-cols-[1.1fr_1fr] md:py-16">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Create quizzes. Take quizzes. See scores instantly.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            A simple place for every class: teachers write questions, students answer them,
            and both sides see results immediately.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/signup" className="btn btn-grape px-6 py-3 text-lg">
              Create a free account
              <Icon name="arrowRight" />
            </Link>
            <Link href="/login" className="btn px-6 py-3 text-lg">
              I already have an account
            </Link>
          </div>
        </div>
        <HeroDemo />
      </section>

      <section className="py-10">
        <h2 className="font-display text-3xl font-extrabold">What you get</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className={`card p-5 ${f.span}`}
              style={{ background: f.bg, color: "#1b1446" }}
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-edge bg-white/70">
                <Icon name={f.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-xl font-extrabold">{f.title}</h3>
              <p className="mt-1 font-medium">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-10">
        <h2 className="font-display text-3xl font-extrabold">Kaise kaam karta hai</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card flex gap-4 p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-edge bg-grape font-display text-lg font-extrabold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className="font-display text-lg font-extrabold">{s.title}</h3>
                <p className="mt-1 text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer className="border-t-2 border-edge py-6 text-sm text-muted">
        QuizSpark, a project built for learning.
      </footer>
    </div>
  );
}
