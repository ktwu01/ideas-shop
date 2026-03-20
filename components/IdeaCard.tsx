import Link from "next/link";
import type { IdeaListItem, Visibility } from "@/lib/types";

function VisibilityDot({ v }: { v: Visibility }) {
  const colors: Record<Visibility, string> = {
    private: "var(--color-border)",
    shared:  "var(--color-accent)",
    open:    "var(--color-success)",
  };
  const labels: Record<Visibility, string> = {
    private: "Private",
    shared:  "Shared",
    open:    "Open",
  };
  return (
    <span
      className="inline-block w-2 h-2 rounded-full"
      style={{ backgroundColor: colors[v] }}
      title={labels[v]}
      aria-label={labels[v]}
    />
  );
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export default function IdeaCard({ idea }: { idea: IdeaListItem }) {
  return (
    <Link
      href={`/ideas/${idea.id}`}
      className="flex items-center justify-between py-3 px-1 border-b group"
      style={{ borderColor: "var(--color-border)" }}
    >
      <span
        className="text-sm font-medium truncate mr-3 group-hover:underline"
        style={{ color: "var(--color-text)", fontFamily: "var(--font-serif)" }}
      >
        {idea.title}
      </span>
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs" style={{ color: "var(--color-muted)" }}>
          {timeAgo(idea.created_at)}
        </span>
        <VisibilityDot v={idea.visibility} />
      </div>
    </Link>
  );
}
