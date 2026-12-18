"use client";

import { useState } from "react";
import Icon from "./ui/Icon";

type Props = {
  name: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  invalid?: boolean;
};

export default function PasswordInput({
  name,
  placeholder,
  value,
  onChange,
  autoComplete,
  invalid,
}: Props) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        name={name}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required
        maxLength={72}
        className={`input pr-12 ${invalid ? "input-error" : ""}`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted hover:text-ink"
        aria-label={show ? "Password chhupayein" : "Password dikhayein"}
      >
        <Icon name={show ? "eyeOff" : "eye"} />
      </button>
    </div>
  );
}

/** Password kitna mazboot hai: 0 se 4 */
export function passwordStrength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return s;
}

const LEVELS = [
  { label: "Bohot kamzor", color: "var(--bubblegum)" },
  { label: "Kamzor", color: "var(--tangerine)" },
  { label: "Theek hai", color: "var(--lemon)" },
  { label: "Achha", color: "var(--sky)" },
  { label: "Mazboot", color: "var(--mint)" },
];

export function StrengthMeter({ password }: { password: string }) {
  if (!password) return null;
  const s = passwordStrength(password);
  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="h-2 flex-1 rounded-full border-2 border-edge transition-colors"
            style={{ background: i < s ? LEVELS[s].color : "transparent" }}
          />
        ))}
      </div>
      <p className="mt-1 text-xs font-semibold text-muted">{LEVELS[s].label}</p>
    </div>
  );
}
