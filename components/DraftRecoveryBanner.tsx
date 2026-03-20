"use client";

interface DraftRecoveryBannerProps {
  onContinue: () => void;
  onDismiss: () => void;
}

export default function DraftRecoveryBanner({ onContinue, onDismiss }: DraftRecoveryBannerProps) {
  return (
    <div
      className="rounded-lg border p-4 mb-6 flex items-center justify-between"
      style={{ borderColor: "var(--color-accent)", backgroundColor: "var(--color-surface)" }}
      role="status"
    >
      <p className="text-sm" style={{ color: "var(--color-text)" }}>
        We recovered a draft. Continue?
      </p>
      <div className="flex gap-2 ml-4">
        <button
          onClick={onContinue}
          className="text-sm font-medium px-3 py-1.5"
          style={{ color: "var(--color-accent)", minHeight: "44px" }}
        >
          Continue
        </button>
        <button
          onClick={onDismiss}
          className="text-sm px-3 py-1.5"
          style={{ color: "var(--color-muted)", minHeight: "44px" }}
        >
          Discard
        </button>
      </div>
    </div>
  );
}
