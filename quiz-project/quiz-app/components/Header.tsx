import Link from "next/link";
import LogoutButton from "./LogoutButton";
import type { User } from "@/lib/types";

export default function Header({ user }: { user: User }) {
  return (
    <header className="mb-6 flex items-center justify-between border-b pb-3">
      <div>
        <Link href="/" className="text-xl font-bold">
          Quiz App
        </Link>
        <p className="text-sm opacity-70">
          {user.name} ({user.role === "TEACHER" ? "Teacher" : "Student"})
        </p>
      </div>
      <LogoutButton />
    </header>
  );
}
