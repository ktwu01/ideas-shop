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
          Idea not found
        </h1>
        <p className="mt-2 mb-6 text-sm" style={{ color: "var(--color-muted)" }}>
          This link may have expired or been made private.
        </p>
        <Link href="/" style={{ color: "var(--color-accent)" }}>← Ideas Shop</Link>
      </main>
    );
  }

  const briefResult = IdeaBriefSchema.safeParse(idea.brief);
  const planResult = IdeaPlanSchema.safeParse(idea.ai_plan);

  if (!briefResult.success) {
    return (
      <main className="flex items-center justify-center min-h-screen px-5">
        <p style={{ color: "var(--color-muted)" }}>Couldn't load this idea.</p>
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
        Have your own ideas?{" "}
        <Link href="/" style={{ color: "var(--color-accent)" }}>
          Ideas Shop →
        </Link>
      </p>
    </main>
  );
}
