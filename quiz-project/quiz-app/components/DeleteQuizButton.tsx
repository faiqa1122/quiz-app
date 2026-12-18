"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteQuizButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function remove() {
    if (!window.confirm("Ye quiz aur uske saare results delete ho jayenge. Pakka?")) return;
    setLoading(true);
    await fetch(`/api/quizzes/${encodeURIComponent(id)}`, { method: "DELETE" });
    setLoading(false);
    router.refresh();
  }

  return (
    <button onClick={remove} disabled={loading} className="text-sm text-red-600 underline">
      {loading ? "..." : "Delete"}
    </button>
  );
}
