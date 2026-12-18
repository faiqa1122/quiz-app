"use client";

import { useEffect, useState } from "react";

type Props = {
  value: number; // 0 se 100
  size?: number;
  color?: string;
  label?: string;
};

/** Circular progress ring; starts empty and fills after rendering. */
export default function ScoreRing({ value, size = 120, color = "var(--grape)", label }: Props) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setShown(true), 80);
    return () => clearTimeout(id);
  }, []);

  const stroke = Math.max(8, Math.round(size / 9));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - (shown ? Math.min(100, Math.max(0, value)) : 0) / 100);

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="color-mix(in srgb, var(--edge) 18%, transparent)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="absolute text-center leading-none">
        <p className="font-display font-extrabold" style={{ fontSize: size / 3.4 }}>
          {value}%
        </p>
        {label && <p className="mt-1 text-xs font-semibold text-muted">{label}</p>}
      </div>
    </div>
  );
}
