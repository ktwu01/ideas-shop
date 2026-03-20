import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import IdeaBrief from "@/components/IdeaBrief";
import PlanSteps from "@/components/PlanSteps";
import { IdeaBriefSchema } from "@/lib/schemas/idea";
import { IdeaPlanSchema } from "@/lib/schemas/idea";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function SharedIdeaPage({ params }: Props) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: idea, error } = await supabase
    .from("ideas")
    .select("id, title, brief, ai_plan, visibility, created_at")
    .eq("share_token", token)
    .in("visibility", ["shared", "open"])
    .single();

  if (error || !idea) {
    return (
      <main
        className="flex flex-col items-center justify-center min-h-screen px-5 text-center"
        style={{ backgroundColor: "var(--color-bg)" }}
      >
        <h1 style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}>
          找不到该想法
        </h1>
        <p className="mt-2 mb-6 text-sm" style={{ color: "var(--color-muted)" }}>
          该链接可能已过期或已设为私密。
        </p>
        <Link href="/" style={{ color: "var(--color-accent)" }}>← 创意仓库</Link>
      </main>
    );
  }

  const briefResult = IdeaBriefSchema.safeParse(idea.brief);
  const planResult = IdeaPlanSchema.safeParse(idea.ai_plan);

  if (!briefResult.success) {
    return (
      <main className="flex items-center justify-center min-h-screen px-5">
        <p style={{ color: "var(--color-muted)" }}>无法加载该想法。</p>
      </main>
    );
  }

  return (
    <main
      className="mx-auto w-full max-w-[680px] px-5 py-12 space-y-8"
      style={{ backgroundColor: "var(--color-bg)" }}
    >
      {/* Brief — conversation_log is intentionally NOT passed here */}
      <IdeaBrief brief={briefResult.data} />

      <div className="border-t" style={{ borderColor: "var(--color-border)" }} />

      {/* Plan */}
      <PlanSteps plan={planResult.success ? planResult.data : null} />

      <div className="border-t" style={{ borderColor: "var(--color-border)" }} />

      {/* Soft acquisition CTA — not a popup, not a modal */}
      <p className="text-sm" style={{ color: "var(--color-muted)" }}>
        你也有自己的想法？{" "}
        <Link href="/" style={{ color: "var(--color-accent)" }}>
          创意仓库 →
        </Link>
      </p>
    </main>
  );
}
