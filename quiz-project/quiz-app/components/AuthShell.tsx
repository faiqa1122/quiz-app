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
        className="relative hidden min-h-[460px] overflow-hidden rounded-2xl p-8 text-white md:block"
        style={{ background: "#26324a" }}
      >
        <Link href="/" className="relative z-10 flex items-center gap-2 font-display text-xl font-extrabold">
          <Icon name="bolt" className="h-6 w-6" /> QuizSpark
        </Link>
        <h2 className="relative z-10 mt-6 max-w-xs font-display text-3xl font-extrabold leading-tight">
          Every class quiz in one place.
        </h2>
        <div className="relative z-10 mt-8 space-y-3">
          {[
            ["01", "Create", "Teachers add questions and answers"],
            ["02", "Complete", "Students work through quizzes at their pace"],
            ["03", "Review", "Scores and results stay organized"],
          ].map(([number, title, text]) => (
            <div key={number} className="flex gap-3 rounded-xl border border-white/15 bg-white/5 p-4">
              <span className="text-sm font-bold text-white/60">{number}</span>
              <div>
                <p className="font-bold">{title}</p>
                <p className="mt-0.5 text-sm text-white/70">{text}</p>
              </div>
            </div>
          ))}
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
