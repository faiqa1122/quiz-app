export const percent = (score: number, total: number) =>
  total === 0 ? 0 : Math.round((score / total) * 100);

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Karachi",
  });
}

export function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Percent ke hisaab se message aur rang */
export function grade(p: number) {
  if (p >= 90) return { label: "Zabardast!", color: "var(--mint)" };
  if (p >= 75) return { label: "Bohot achha", color: "var(--sky)" };
  if (p >= 60) return { label: "Achha", color: "var(--lemon)" };
  if (p >= 40) return { label: "Thori aur mehnat", color: "var(--tangerine)" };
  return { label: "Dobara koshish karein", color: "var(--bubblegum)" };
}

/** Har quiz ko apna rang milta hai (index ke hisaab se) */
export const QUIZ_COLORS = [
  { bg: "var(--grape)", fg: "#ffffff" },
  { bg: "var(--tangerine)", fg: "#1b1446" },
  { bg: "var(--mint)", fg: "#1b1446" },
  { bg: "var(--bubblegum)", fg: "#1b1446" },
  { bg: "var(--sky)", fg: "#1b1446" },
  { bg: "var(--lemon)", fg: "#1b1446" },
];

export const colorFor = (i: number) => QUIZ_COLORS[i % QUIZ_COLORS.length];

/** CSV mein Excel formulas ko rokta hai (=, +, -, @ se shuru hone wale text) */
function csvCell(value: string | number) {
  let s = String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
