import { cookies } from "next/headers";
import type { User } from "./types";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

/**
 * Server par NestJS se data mangwata hai.
 * Browser ki cookie saath bhejta hai, taake backend jaan sake ke kaun hai.
 */
export async function serverFetch<T>(
  path: string,
): Promise<{ status: number; data: T | null }> {
  try {
    const cookie = (await cookies()).toString();
    const res = await fetch(`${API_URL}/api${path}`, {
      headers: { cookie },
      cache: "no-store",
    });
    if (!res.ok) return { status: res.status, data: null };
    return { status: res.status, data: (await res.json()) as T };
  } catch {
    // Backend band ho to bhi page crash na ho
    return { status: 503, data: null };
  }
}

/** Login hua user, ya login na ho to null */
export async function getUser(): Promise<User | null> {
  const { data } = await serverFetch<User>("/auth/me");
  return data;
}
