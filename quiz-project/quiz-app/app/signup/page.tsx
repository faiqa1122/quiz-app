"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import PasswordInput, { StrengthMeter } from "@/components/PasswordInput";
import { useToast } from "@/components/Toast";
import Icon from "@/components/ui/Icon";
import { errorMessage } from "@/lib/client-error";

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const mismatch = confirm.length > 0 && confirm !== password;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Both passwords must match");
      return;
    }
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    }).catch(() => null);

    if (!res) {
      setLoading(false);
      setError("Unable to connect to the server. Check your internet connection or backend.");
      return;
    }

    const data = await res.json().catch(() => null);
    if (res.ok) {
      toast("success", "Account created! Please log in.");
      router.push("/login");
    } else {
      setLoading(false);
      setError(errorMessage(data));
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="It takes just one minute"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-grape underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Name</span>
          <input
            name="name"
            placeholder="Your name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            maxLength={50}
            className="input"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Email</span>
          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            maxLength={254}
            className="input"
          />
        </label>
        <div>
          <span className="mb-1 block text-sm font-bold">Password</span>
          <PasswordInput
            name="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
          />
          <StrengthMeter password={password} />
        </div>
        <div>
          <span className="mb-1 block text-sm font-bold">Confirm password</span>
          <PasswordInput
            name="confirm"
            placeholder="Enter the password again"
            autoComplete="new-password"
            value={confirm}
            onChange={setConfirm}
            invalid={mismatch}
          />
          {mismatch && <p className="mt-1 text-xs font-semibold text-[#e5254f]">Passwords do not match</p>}
        </div>

        {error && (
          <p className="anim-shake flex items-center gap-2 rounded-xl border-2 border-edge bg-pink-soft px-3 py-2 text-sm font-semibold" role="alert">
            <Icon name="x" className="h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        <button disabled={loading || password.length < 8} className="btn btn-grape py-3">
          {loading ? "Creating account..." : "Create account"}
          {!loading && <Icon name="arrowRight" className="h-5 w-5" />}
        </button>
      </form>
    </AuthShell>
  );
}
