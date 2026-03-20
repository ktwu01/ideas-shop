import Link from "next/link";
import type { IdeaListItem, Visibility } from "@/lib/types";

function VisibilityDot({ v }: { v: Visibility }) {
  const colors: Record<Visibility, string> = {
    private: "var(--color-border)",
    shared:  "var(--color-accent)",
    open:    "var(--color-success)",
  };
  const labels: Record<Visibility, string> = {
    private: "私密",
    shared:  "共享",
    open:    "公开",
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
  if (days === 0) return "今天";
  if (days === 1) return "昨天";
  if (days < 30) return `${days}天前`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}个月前`;
  return `${Math.floor(months / 12)}年前`;
}

/** Ideas older than 30 days fade to signal they're dormant — serendipity will surface them. */
function ageFade(dateStr: string): number {
  const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
  if (days < 30) return 1;
  if (days < 90) return 0.75;
  if (days < 365) return 0.6;
  return 0.45;
}

export default function IdeaCard({ idea }: { idea: IdeaListItem }) {
  const opacity = ageFade(idea.created_at);
  return (
    <Link
      href={`/ideas/${idea.id}`}
      className="flex items-center justify-between py-3 px-1 border-b group"
      style={{ borderColor: "var(--color-border)" }}
    >
      <span
        className="text-sm font-medium truncate mr-3 group-hover:underline"
        style={{ color: "var(--color-text)", fontFamily: "var(--font-serif)", opacity }}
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
