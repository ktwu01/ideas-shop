"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import IdeaBrief from "@/components/IdeaBrief";
import PlanSteps from "@/components/PlanSteps";
import VisibilityStrip from "@/components/VisibilityStrip";
import Toast, { useToast } from "@/components/Toast";
import SkeletonCard from "@/components/SkeletonCard";
import type { IdeaPublic, Visibility } from "@/lib/types";

export default function IdeaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToast();
  const [idea, setIdea] = useState<IdeaPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [planLoading, setPlanLoading] = useState(false);
  const [visibilityUpdating, setVisibilityUpdating] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/ideas/${id}`)
      .then((r) => {
        if (r.status === 404 || r.status === 403) { setNotFound(true); return null; }
        return r.json();
      })
      .then((data) => {
        if (!data) return;
        setIdea(data.idea);
        // Trigger plan generation if not yet available
        if (!data.idea.ai_plan) {
          setPlanLoading(true);
          fetch(`/api/ideas/${id}/plan`, { method: "POST" })
            .then((r) => r.json())
            .then(({ plan }) => {
              if (plan) setIdea((prev) => prev ? { ...prev, ai_plan: plan } : prev);
            })
            .finally(() => setPlanLoading(false));
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleVisibilityChange(v: Visibility) {
    setVisibilityUpdating(true);
    const res = await fetch(`/api/ideas/${id}/visibility`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visibility: v }),
    });
    setVisibilityUpdating(false);
    if (res.ok) {
      const { visibility, share_token } = await res.json();
      setIdea((prev) => prev ? { ...prev, visibility, share_token } : prev);
    } else {
      addToast("Couldn't update — try again", "error");
    }
  }

  async function copyShareLink() {
    if (!idea) return;
    const url = `${window.location.origin}/ideas/share/${idea.share_token}`;
    try {
      await navigator.clipboard.writeText(url);
      addToast("Link copied!");
    } catch {
      addToast(`Copy failed — ${url}`, "error");
    }
  }

  if (loading) {
    return (
      <div>
        <NavBar />
        <main className="mx-auto w-full max-w-[680px] px-5 py-8">
          <SkeletonCard lines={5} />
        </main>
      </div>
    );
  }

  if (notFound || !idea) {
    return (
      <div>
        <NavBar />
        <main className="mx-auto w-full max-w-[680px] px-5 py-16 text-center">
          <h1 style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}>
            Idea not found
          </h1>
          <p className="mt-2 mb-6 text-sm" style={{ color: "var(--color-muted)" }}>
            This idea may be private or deleted.
          </p>
          <Link href="/" style={{ color: "var(--color-accent)" }}>← Back home</Link>
        </main>
      </div>
    );
  }

  return (
    <div>
      <NavBar />
      <main className="mx-auto w-full max-w-[680px] px-5 py-8 pb-24 sm:pb-8 space-y-8">
        {/* Brief */}
        <IdeaBrief brief={idea.brief} />

        {/* Divider */}
        <div className="border-t" style={{ borderColor: "var(--color-border)" }} />

        {/* AI Plan */}
        <PlanSteps plan={idea.ai_plan} loading={planLoading} />

        {/* Divider */}
        <div className="border-t" style={{ borderColor: "var(--color-border)" }} />

        {/* Visibility controls */}
        <section>
          <p className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--color-muted)" }}>
            Visibility
          </p>
          <VisibilityStrip
            value={idea.visibility}
            onChange={handleVisibilityChange}
            disabled={visibilityUpdating}
          />
          {(idea.visibility === "shared" || idea.visibility === "open") && (
            <button
              onClick={copyShareLink}
              className="mt-3 text-sm underline"
              style={{ color: "var(--color-accent)" }}
            >
              Copy share link
            </button>
          )}
        </section>

        {/* Meta */}
        <p className="text-xs" style={{ color: "var(--color-muted)" }}>
          Created {new Date(idea.created_at).toLocaleDateString()}
        </p>
      </main>

      <Toast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
