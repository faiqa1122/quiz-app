import { cookies } from "next/headers";
import type { User } from "./types";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

/**
 * Fetches data from NestJS on the server.
 * Sends the browser cookie so the backend knows who is making the request.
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
    // Avoid crashing the page when the backend is unavailable.
    return { status: 503, data: null };
  }
}

/** The logged-in user, or null if not authenticated. */
export async function getUser(): Promise<User | null> {
  const { data } = await serverFetch<User>("/auth/me");
  return data;
}
