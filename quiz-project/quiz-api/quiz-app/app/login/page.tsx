"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import PasswordInput from "@/components/PasswordInput";
import { useToast } from "@/components/Toast";
import Icon from "@/components/ui/Icon";
import { errorMessage } from "@/lib/client-error";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }).catch(() => null);

    if (!res) {
      setLoading(false);
      setError("Server se rabta nahi ho raha. Internet ya backend check karein.");
      return;
    }

    const data = await res.json().catch(() => null);
    if (res.ok) {
      toast("success", "Login ho gaya, khush amdeed!");
      router.push("/dashboard");
      router.refresh();
    } else {
      setLoading(false);
      setError(errorMessage(data));
    }
  }

  return (
    <AuthShell
      title="Wapas aaye, khush amdeed"
      subtitle="Apne account mein login karein"
      footer={
        <>
          Naya account chahiye?{" "}
          <Link href="/signup" className="font-bold text-grape underline">
            Signup karein
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Email</span>
          <input
            type="email"
            name="email"
            placeholder="aap@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            maxLength={254}
            className={`input ${error ? "input-error" : ""}`}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Password</span>
          <PasswordInput
            name="password"
            placeholder="Apna password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
            invalid={!!error}
          />
        </label>

        {error && (
          <p className="anim-shake flex items-center gap-2 rounded-xl border-2 border-edge bg-pink-soft px-3 py-2 text-sm font-semibold" role="alert">
            <Icon name="x" className="h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        <button disabled={loading} className="btn btn-grape py-3">
          {loading ? "Login ho raha hai..." : "Login karein"}
          {!loading && <Icon name="arrowRight" className="h-5 w-5" />}
        </button>
      </form>
    </AuthShell>
  );
}
