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
    title: "Teacher apna quiz khud banaye",
    text: "Sawal likhein, 4 options dein, sahi jawab chunein. Sawal duplicate karein ya upar neeche karein.",
    bg: "var(--tangerine)",
    span: "md:col-span-3",
  },
  {
    icon: "clock",
    title: "Timer aur keyboard shortcuts",
    text: "Student 1 se 4 dabake jawab chun sakta hai aur arrow keys se sawal badal sakta hai.",
    bg: "var(--mint)",
    span: "md:col-span-3",
  },
  {
    icon: "chart",
    title: "Results ek nazar mein",
    text: "Har student ka score, quiz ka average aur top performers. CSV mein download bhi.",
    bg: "var(--sky)",
    span: "md:col-span-2",
  },
  {
    icon: "shield",
    title: "Jawab chhupe rehte hain",
    text: "Student ko sahi jawab kabhi nahi milta, score server par banta hai.",
    bg: "var(--bubblegum)",
    span: "md:col-span-2",
  },
  {
    icon: "moon",
    title: "Light aur dark theme",
    text: "Raat ko parhna ho to dark theme, ek click mein.",
    bg: "var(--lemon)",
    span: "md:col-span-2",
  },
];

const STEPS = [
  { title: "Teacher quiz banata hai", text: "Title, sawal aur sahi jawab likh kar publish." },
  { title: "Students quiz dete hain", text: "Apne account se login karke, ek ek sawal." },
  { title: "Score foran milta hai", text: "Student apna result dekhta hai, teacher sab ka." },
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
            Quiz banayein. Quiz dein. Score foran dekhein.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Class ke liye ek simple jagah: teacher sawal likhta hai, students jawab dete hain, aur
            result dono ko usi waqt nazar aata hai.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/signup" className="btn btn-grape px-6 py-3 text-lg">
              Free account banayein
              <Icon name="arrowRight" />
            </Link>
            <Link href="/login" className="btn px-6 py-3 text-lg">
              Mere paas account hai
            </Link>
          </div>
        </div>
        <HeroDemo />
      </section>

      <section className="py-10">
        <h2 className="font-display text-3xl font-extrabold">Kya kya milta hai</h2>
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
        QuizSpark, seekhne ke liye banaya gaya project.
      </footer>
    </div>
  );
}
