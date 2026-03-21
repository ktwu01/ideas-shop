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
  const [planError, setPlanError] = useState(false);
  const [visibilityUpdating, setVisibilityUpdating] = useState(false);
  const [notFound, setNotFound] = useState(false);

  function triggerPlanGeneration(ideaId: string) {
    setPlanLoading(true);
    setPlanError(false);
    fetch(`/api/ideas/${ideaId}/plan`, { method: "POST" })
      .then((r) => {
        if (!r.ok) { setPlanError(true); return null; }
        return r.json();
      })
      .then((data) => {
        if (data?.plan) setIdea((prev) => prev ? { ...prev, ai_plan: data.plan } : prev);
        else if (data !== null) setPlanError(true);
      })
      .catch(() => setPlanError(true))
      .finally(() => setPlanLoading(false));
  }

  useEffect(() => {
    fetch(`/api/ideas/${id}`)
      .then((r) => {
        if (r.status === 404 || r.status === 403) { setNotFound(true); return null; }
        return r.json();
      })
      .then((data) => {
        if (!data) return;
        setIdea(data.idea);
        if (!data.idea.ai_plan) triggerPlanGeneration(id);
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
      addToast("更新失败 — 请重试", "error");
    }
  }

  async function copyShareLink() {
    if (!idea) return;
    const url = `${window.location.origin}/ideas/share/${idea.share_token}`;
    try {
      await navigator.clipboard.writeText(url);
      addToast("链接已复制！");
    } catch {
      addToast(`复制失败 — ${url}`, "error");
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
            找不到该想法
          </h1>
          <p className="mt-2 mb-6 text-sm" style={{ color: "var(--color-muted)" }}>
            该想法可能已设为私密或已被删除。
          </p>
          <Link href="/" style={{ color: "var(--color-accent)" }}>← 返回首页</Link>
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
        <PlanSteps
          plan={idea.ai_plan}
          loading={planLoading}
          error={planError}
          onRetry={() => triggerPlanGeneration(id)}
        />

        {/* Divider */}
        <div className="border-t" style={{ borderColor: "var(--color-border)" }} />

        {/* Visibility controls */}
        <section>
          <p className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--color-muted)" }}>
            可见性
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
              复制分享链接
            </button>
          )}
        </section>

        {/* Meta */}
        <div className="text-xs space-y-1" style={{ color: "var(--color-muted)" }}>
          {idea.creator_email && (
            <p>作者：{idea.creator_email}</p>
          )}
          <p>创建于 {new Date(idea.created_at).toLocaleDateString("zh-CN")}</p>
        </div>
      </main>

      <Toast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
