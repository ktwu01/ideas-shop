"use client";
import type { Visibility } from "@/lib/types";

const OPTIONS: { value: Visibility; label: string; description: string }[] = [
  { value: "private", label: "Private",  description: "Only you" },
  { value: "shared",  label: "Shared",   description: "Anyone with the link" },
  { value: "open",    label: "Open",     description: "Discoverable by anyone" },
];

interface VisibilityStripProps {
  value: Visibility;
  onChange: (v: Visibility) => void;
  disabled?: boolean;
}

export default function VisibilityStrip({ value, onChange, disabled }: VisibilityStripProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Idea visibility"
      className="flex rounded-lg border overflow-hidden"
      style={{ borderColor: "var(--color-border)" }}
    >
      {OPTIONS.map((opt, i) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            role="radio"
            aria-checked={selected}
            aria-label={`${opt.label}: ${opt.description}`}
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") onChange(OPTIONS[(i + 1) % OPTIONS.length].value);
              if (e.key === "ArrowLeft")  onChange(OPTIONS[(i - 1 + OPTIONS.length) % OPTIONS.length].value);
            }}
            className="flex-1 py-2 px-3 text-sm text-center border-r last:border-r-0 disabled:opacity-50"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: selected ? "var(--color-accent)" : "var(--color-surface)",
              color: selected ? "#fff" : "var(--color-muted)",
              minHeight: "44px",
            }}
          >
            <span className="block font-medium">{opt.label}</span>
            <span className="text-xs opacity-75 hidden sm:block">{opt.description}</span>
          </button>
        );
      })}
    </div>
  );
}
