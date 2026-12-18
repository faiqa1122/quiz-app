import Link from "next/link";
import { Brand } from "./Navbar";
import ThemeToggle from "./ThemeToggle";
import Icon from "./ui/Icon";

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-5xl items-center gap-10 px-4 py-8 md:grid-cols-[1fr_1.05fr]">
      <aside
        className="relative hidden min-h-[460px] overflow-hidden rounded-[28px] border-2 border-edge p-8 text-white shadow-hard md:block"
        style={{ background: "var(--grape)" }}
      >
        <Link href="/" className="relative z-10 flex items-center gap-2 font-display text-xl font-extrabold">
          <Icon name="bolt" className="h-6 w-6" /> QuizSpark
        </Link>
        <h2 className="relative z-10 mt-6 max-w-xs font-display text-3xl font-extrabold leading-tight">
          Class ka har quiz, ek jagah.
        </h2>
        <div className="anim-float absolute left-8 top-44 w-56 rounded-2xl border-2 border-edge p-4 text-[#1b1446] shadow-hard" style={{ background: "var(--tangerine)", ["--r" as string]: "-4deg" }}>
          <p className="font-bold">A teacher creates a quiz</p>
          <p className="text-sm">Questions, 4 options, and correct answers</p>
        </div>
        <div className="anim-float absolute right-6 top-64 w-56 rounded-2xl border-2 border-edge p-4 text-[#1b1446] shadow-hard" style={{ background: "var(--mint)", ["--r" as string]: "3deg", animationDelay: "-1.5s" }}>
          <p className="font-bold">A student takes the quiz</p>
          <p className="text-sm">Answer questions one at a time with a timer</p>
        </div>
        <div className="anim-float absolute bottom-8 left-14 w-56 rounded-2xl border-2 border-edge p-4 text-[#1b1446] shadow-hard" style={{ background: "var(--lemon)", ["--r" as string]: "-2deg", animationDelay: "-3s" }}>
          <p className="font-bold">Scores arrive instantly</p>
          <p className="text-sm">Results are also visible to the teacher</p>
        </div>
      </aside>

      <section className="card relative p-6 sm:p-8">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <div className="md:hidden">
          <Brand />
        </div>
        <h1 className="mt-4 font-display text-3xl font-extrabold md:mt-0">{title}</h1>
        <p className="mt-1 text-muted">{subtitle}</p>
        <div className="mt-6">{children}</div>
        <p className="mt-6 text-sm text-muted">{footer}</p>
      </section>
    </main>
  );
}
