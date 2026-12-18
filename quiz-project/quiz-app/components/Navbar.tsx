import Link from "next/link";
import LogoutButton from "./LogoutButton";
import ThemeToggle from "./ThemeToggle";
import Icon from "./ui/Icon";
import type { User } from "@/lib/types";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-display text-xl font-extrabold">
      <span
        className="grid h-9 w-9 place-items-center rounded-xl border-2 border-edge bg-lemon text-[#1b1446] shadow-hard"
        style={{ boxShadow: "2px 2px 0 var(--shadow-c)" }}
      >
        <Icon name="bolt" className="h-5 w-5" />
      </span>
      QuizSpark
    </Link>
  );
}

export default function Navbar({ user }: { user: User }) {
  const home = user.role === "TEACHER" ? "/teacher" : "/dashboard";
  const initial = user.name.trim().charAt(0).toUpperCase() || "?";

  return (
    <header className="sticky top-0 z-40 border-b-2 border-edge bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Brand href={home} />
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <span
              className="grid h-9 w-9 place-items-center rounded-full border-2 border-edge font-bold text-[#1b1446]"
              style={{ background: user.role === "TEACHER" ? "var(--tangerine)" : "var(--mint)" }}
            >
              {initial}
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold">{user.name}</p>
              <p className="text-xs text-muted">
                {user.role === "TEACHER" ? "Teacher" : "Student"}
              </p>
            </div>
          </div>
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
