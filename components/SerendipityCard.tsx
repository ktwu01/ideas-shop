"use client";
import { useRouter } from "next/navigation";
import type { IdeaListItem } from "@/lib/types";

function daysSince(dateStr: string): number {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

interface SerendipityCardProps {
  idea: IdeaListItem;
  onArchive: (id: string) => void;
}

export default function SerendipityCard({ idea, onArchive }: SerendipityCardProps) {
  const router = useRouter();
  const days = daysSince(idea.created_at);
  const label = days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;

  return (
    <article
      className="rounded-lg p-5 border-2 border-dashed mb-6"
      style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)" }}
      aria-label={`Idea from ${label}`}
    >
      {/* Sparkle + timestamp */}
      <div className="flex items-center gap-2 mb-3">
        <SparkleIcon />
        <span className="text-xs" style={{ color: "var(--color-muted)" }}>
          From {label}
        </span>
      </div>

      {/* Title — user's own words in Playfair */}
      <p
        className="text-lg mb-4 leading-snug"
        style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}
      >
        "{idea.title}"
      </p>

      {/* Still interesting? */}
      <p className="text-sm mb-4" style={{ color: "var(--color-muted)" }}>
        Still interesting?
      </p>

      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push(`/ideas/${idea.id}`)}
          className="px-4 py-2 rounded text-sm font-medium"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "#fff",
            minHeight: "44px",
            minWidth: "44px",
          }}
        >
          Yes, revisit →
        </button>
        <button
          onClick={() => onArchive(idea.id)}
          className="px-4 py-2 rounded text-sm border"
          style={{
            borderColor: "var(--color-border)",
            color: "var(--color-muted)",
            backgroundColor: "transparent",
            minHeight: "44px",
            minWidth: "44px",
          }}
        >
          Archive
        </button>
      </div>
    </article>
  );
}

function SparkleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M7 1l1.2 3.8L12 7l-3.8 1.2L7 13l-1.2-3.8L2 7l3.8-1.2L7 1z"
        fill="var(--color-accent)"
      />
    </svg>
  );
}
