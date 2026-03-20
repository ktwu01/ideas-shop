import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { withErrorHandler } from "@/lib/api";
import { z } from "zod";

const VisibilitySchema = z.object({
  visibility: z.enum(["private", "shared", "open"]),
});

// PATCH /api/ideas/[id]/visibility
export const PATCH = withErrorHandler(async (req: NextRequest, ctx) => {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const result = VisibilitySchema.safeParse(body);
  if (!result.success) return NextResponse.json({ error: "Invalid visibility" }, { status: 400 });

  // Verify ownership
  const { data: idea } = await supabase
    .from("ideas")
    .select("user_id, share_token")
    .eq("id", id)
    .single();

  if (!idea) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (idea.user_id !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { data, error } = await supabase
    .from("ideas")
    .update({ visibility: result.data.visibility })
    .eq("id", id)
    .select("id, visibility, share_token")
    .single();

  if (error) {
    console.error(JSON.stringify({ event: "visibility_update_error", error: error.message, idea_id: id }));
    return NextResponse.json({ error: "Failed to update visibility" }, { status: 500 });
  }

  // Log the share action
  if (result.data.visibility === "shared" || result.data.visibility === "open") {
    await supabase.from("contrib_log").insert({ idea_id: id, user_id: user.id, action: "shared" });
  }

  return NextResponse.json({ visibility: data.visibility, share_token: data.share_token });
});
