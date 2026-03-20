import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { withErrorHandler } from "@/lib/api";

// GET /api/ideas/[id] — get single idea
// Returns full row (including conversation_log) for owner; brief-only for others
export const GET = withErrorHandler(async (req: NextRequest, ctx) => {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: idea, error } = await supabase
    .from("ideas")
    .select("id, user_id, title, brief, conversation_log, ai_plan, visibility, share_token, created_at, last_viewed_at")
    .eq("id", id)
    .single();

  if (error || !idea) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isOwner = user?.id === idea.user_id;

  // Non-owners can only see shared/open ideas
  if (!isOwner && idea.visibility === "private") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Update last_viewed_at + contrib_log for owner
  if (isOwner) {
    await supabase.from("ideas").update({ last_viewed_at: new Date().toISOString() }).eq("id", id);
    await supabase.from("contrib_log").insert({ idea_id: id, user_id: user!.id, action: "viewed" });
  }

  // Never expose conversation_log to non-owners
  const response = isOwner ? idea : { ...idea, conversation_log: undefined };
  return NextResponse.json({ idea: response });
});
