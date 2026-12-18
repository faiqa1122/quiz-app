"use client";

import { createContext, useCallback, useContext, useState } from "react";
import Icon from "./ui/Icon";

type ToastType = "success" | "error" | "info";
type ToastItem = { id: number; type: ToastType; message: string };

const ToastContext = createContext<{ toast: (type: ToastType, message: string) => void }>({
  toast: () => {},
});

export const useToast = () => useContext(ToastContext);

let counter = 0;

const STYLES: Record<ToastType, string> = {
  success: "var(--mint)",
  error: "var(--bubblegum)",
  info: "var(--sky)",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback((type: ToastType, message: string) => {
    const id = ++counter;
    setItems((list) => [...list, { id, type, message }]);
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4"
        aria-live="polite"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className="card anim-pop pointer-events-auto flex max-w-md items-center gap-3 px-4 py-3 font-semibold"
            style={{ background: STYLES[t.type], color: "#1b1446", borderRadius: 16 }}
          >
            <Icon name={t.type === "error" ? "x" : t.type === "success" ? "check" : "sparkle"} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
