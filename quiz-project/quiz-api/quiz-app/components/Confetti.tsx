"use client";

import { useEffect, useState } from "react";

const COLORS = ["#6c3bff", "#ff7a1a", "#ff5fa2", "#19d3a2", "#ffd23f", "#3bb6ff"];

/** Jeet ke waqt rang birangay kagaz girte hain (4 second baad khud hat jate hain) */
export default function Confetti() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setVisible(false), 4500);
    return () => clearTimeout(id);
  }, []);
  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 48 }, (_, i) => (
        <span
          key={i}
          className="absolute top-0 block"
          style={{
            left: `${(i * 37) % 100}%`,
            width: 8 + (i % 4) * 3,
            height: 12 + (i % 3) * 4,
            background: COLORS[i % COLORS.length],
            borderRadius: i % 3 === 0 ? 999 : 2,
            animation: `confetti-fall ${2.4 + (i % 7) * 0.35}s linear ${(i % 11) * 0.12}s both`,
          }}
        />
      ))}
    </div>
  );
}
