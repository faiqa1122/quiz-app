"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "./Toast";
import Icon from "./ui/Icon";

export default function LogoutButton() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    toast("info", "Logout ho gaya");
    router.push("/login");
    router.refresh();
  }

  return (
    <button onClick={logout} disabled={loading} className="btn btn-sm btn-pink">
      <Icon name="logout" className="h-4 w-4" />
      <span className="hidden sm:inline">Logout</span>
    </button>
  );
}
