import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { withErrorHandler } from "@/lib/api";
import { generatePlan } from "@/lib/ai/plan";
import { IdeaBriefSchema } from "@/lib/schemas/idea";

// POST /api/ideas/[id]/plan — trigger async plan generation
export const POST = withErrorHandler(async (req: NextRequest, ctx) => {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: idea, error } = await supabase
    .from("ideas")
    .select("id, user_id, brief, ai_plan")
    .eq("id", id)
    .single();

  if (error || !idea) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (idea.user_id !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Idempotent: return existing plan without re-calling AI
  if (idea.ai_plan) return NextResponse.json({ plan: idea.ai_plan });

  const briefResult = IdeaBriefSchema.safeParse(idea.brief);
  if (!briefResult.success) return NextResponse.json({ error: "Invalid brief" }, { status: 400 });

  const plan = await generatePlan(briefResult.data);
  if (!plan) return NextResponse.json({ error: "Plan generation failed" }, { status: 500 });

  const { error: updateError } = await supabase
    .from("ideas")
    .update({ ai_plan: plan })
    .eq("id", id);

  if (updateError) {
    console.error(JSON.stringify({ event: "plan_update_error", error: updateError.message, idea_id: id }));
    return NextResponse.json({ error: "Failed to save plan" }, { status: 500 });
  }

  return NextResponse.json({ plan });
});
