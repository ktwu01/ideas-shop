"use client";
import { useEffect, useState } from "react";

export interface ToastMessage {
  id: string;
  message: string;
  type?: "success" | "error" | "info";
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export default function Toast({ toasts, onDismiss }: ToastProps) {
  useEffect(() => {
    toasts.forEach((t) => {
      const timer = setTimeout(() => onDismiss(t.id), 2000);
      return () => clearTimeout(timer);
    });
  }, [toasts, onDismiss]);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="px-4 py-2 rounded text-sm shadow-md cursor-pointer"
          style={{
            backgroundColor: t.type === "error" ? "var(--color-error)" : "var(--color-text)",
            color: "var(--color-bg)",
          }}
          onClick={() => onDismiss(t.id)}
          onKeyDown={(e) => e.key === "Escape" && onDismiss(t.id)}
          tabIndex={0}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}

/** Simple hook for managing toasts */
export function useToast() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function addToast(message: string, type: ToastMessage["type"] = "success") {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
  }

  function dismiss(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  return { toasts, addToast, dismiss };
}
