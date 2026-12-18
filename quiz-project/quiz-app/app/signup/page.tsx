"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { errorMessage } from "@/lib/client-error";

export default function SignupPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
      }),
    });

    const data = await res.json().catch(() => null);
    setLoading(false);

    if (res.ok) {
      router.push("/login");
    } else {
      setMessage(errorMessage(data));
    }
  }

  return (
    <main className="mx-auto mt-16 max-w-sm p-4">
      <h1 className="mb-4 text-2xl font-bold">Signup</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input name="name" placeholder="Naam" required className="rounded border p-2" />
        <input name="email" type="email" placeholder="Email" required className="rounded border p-2" />
        <input
          name="password"
          type="password"
          placeholder="Password (8+ characters)"
          required
          className="rounded border p-2"
        />
        <button disabled={loading} className="rounded bg-blue-600 p-2 text-white">
          {loading ? "Wait..." : "Account banao"}
        </button>
      </form>
      {message && <p className="mt-3 text-red-600">{message}</p>}
      <p className="mt-4 text-sm">
        Account pehle se hai?{" "}
        <Link href="/login" className="underline">
          Login karein
        </Link>
      </p>
    </main>
  );
}
