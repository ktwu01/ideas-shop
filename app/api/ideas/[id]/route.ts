import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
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

  // Update last_viewed_at once per day for owner (prevents serendipity skew from repeated views)
  if (isOwner) {
    const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
    const lastViewed = idea.last_viewed_at ? idea.last_viewed_at.slice(0, 10) : null;
    if (lastViewed !== today) {
      await supabase.from("ideas").update({ last_viewed_at: new Date().toISOString() }).eq("id", id);
    }
    await supabase.from("contrib_log").insert({ idea_id: id, user_id: user!.id, action: "viewed" });
  }

  // Look up creator email via service role (auth.users not accessible via anon key)
  const serviceClient = createServiceClient();
  const { data: userData } = await serviceClient.auth.admin.getUserById(idea.user_id);
  const creator_email = userData?.user?.email ?? null;

  // Never expose conversation_log to non-owners
  const response = isOwner
    ? { ...idea, creator_email }
    : { ...idea, conversation_log: undefined, creator_email };
  return NextResponse.json({ idea: response });
});
