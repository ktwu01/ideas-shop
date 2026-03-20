"use client";
import { useState } from "react";
import Link from "next/link";
import SerendipityCard from "@/components/SerendipityCard";
import IdeaCard from "@/components/IdeaCard";
import type { IdeaListItem } from "@/lib/types";

interface Props {
  initialSerendipity: IdeaListItem | null;
  initialIdeas: IdeaListItem[];
}

export default function DashboardClient({ initialSerendipity, initialIdeas }: Props) {
  const [serendipity, setSerendipity] = useState(initialSerendipity);
  const [ideas, setIdeas] = useState(initialIdeas);

  async function handleArchive(id: string) {
    // Optimistic: hide serendipity card immediately
    setSerendipity(null);
    // Archive via visibility — soft, not delete
    await fetch(`/api/ideas/${id}/visibility`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visibility: "private" }),
    });
  }

  if (ideas.length === 0) {
    return <EmptyState />;
  }

  return (
    <div>
      {/* Serendipity */}
      {serendipity && (
        <SerendipityCard idea={serendipity} onArchive={handleArchive} />
      )}

      {/* Ideas list */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-muted)" }}>
          Your ideas
        </h2>
        <Link
          href="/capture"
          className="text-sm font-medium"
          style={{ color: "var(--color-accent)" }}
        >
          + New idea
        </Link>
      </div>
      <div>
        {ideas.map((idea) => (
          <IdeaCard key={idea.id} idea={idea} />
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div
      className="rounded-lg border-2 border-dashed p-10 text-center"
      style={{ borderColor: "var(--color-border)" }}
    >
      <p
        className="text-2xl mb-2"
        style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}
      >
        💡 Your ideas live here.
      </p>
      <p className="text-sm mb-6" style={{ color: "var(--color-muted)" }}>
        The best ones are the ones you almost forgot. Start somewhere.
      </p>
      <Link
        href="/capture"
        className="inline-block px-5 py-2.5 rounded text-sm font-medium"
        style={{ backgroundColor: "var(--color-accent)", color: "#fff", minHeight: "44px" }}
      >
        Drop your first idea →
      </Link>
    </div>
  );
}
