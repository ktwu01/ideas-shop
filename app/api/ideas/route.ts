import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { withErrorHandler } from "@/lib/api";
import { IdeaBriefSchema } from "@/lib/schemas/idea";
import type { IdeaListItem } from "@/lib/types";

// POST /api/ideas — save a captured idea
export const POST = withErrorHandler(async (req: NextRequest) => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const briefResult = IdeaBriefSchema.safeParse(body.brief);
  if (!briefResult.success) {
    return NextResponse.json({ error: "Invalid brief", details: briefResult.error.flatten() }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("ideas")
    .insert({
      user_id:          user.id,
      title:            briefResult.data.title,
      brief:            briefResult.data,
      conversation_log: body.conversation_log ?? [],
      creator_email:    user.email ?? null,
    })
    .select("id, title, visibility, created_at, last_viewed_at")
    .single();

  if (error) {
    console.error(JSON.stringify({ event: "db_insert_error", error: error.message, code: error.code, details: error.details, hint: error.hint, user_id: user.id }));
    return NextResponse.json({ error: "Failed to save idea", detail: error.message }, { status: 500 });
  }

  // Append to contrib_log (best-effort — don't fail the request if this fails)
  await supabase.from("contrib_log").insert({ idea_id: data.id, user_id: user.id, action: "created" });

  return NextResponse.json({ idea: data }, { status: 201 });
});

// GET /api/ideas — list user's ideas
export const GET = withErrorHandler(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("ideas")
    .select("id, title, visibility, created_at, last_viewed_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(JSON.stringify({ event: "db_select_error", error: error.message }));
    return NextResponse.json({ error: "Failed to load ideas" }, { status: 500 });
  }

  return NextResponse.json({ ideas: (data ?? []) as IdeaListItem[] });
});
