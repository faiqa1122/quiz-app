/** Client-side helper: converts a NestJS error into a clear message. */
export function errorMessage(data: unknown, fallback = "Something went wrong"): string {
  if (data && typeof data === "object" && "message" in data) {
    const m = (data as { message: unknown }).message;
    if (Array.isArray(m)) return String(m[0]);
    if (typeof m === "string") return m;
  }
  return fallback;
}
