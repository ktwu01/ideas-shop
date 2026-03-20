import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { withErrorHandler } from "@/lib/api";

/*
 * Serendipity algorithm (weighted random):
 *   weight = (days_since_created * 0.4) + (days_since_viewed * 0.6) + random() * 0.2
 *   Excludes ideas viewed today.
 *   Returns the single highest-weighted idea.
 */
export const GET = withErrorHandler(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const today = new Date().toISOString().split("T")[0];

  const { data, error } = await supabase.rpc("get_serendipity_idea", {
    p_user_id: user.id,
    p_today: today,
  });

  if (error) {
    console.error(JSON.stringify({ event: "serendipity_error", error: error.message }));
    // Fallback: return most recent idea
    const { data: fallback } = await supabase
      .from("ideas")
      .select("id, title, visibility, created_at, last_viewed_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();
    return NextResponse.json({ idea: fallback ?? null });
  }

  return NextResponse.json({ idea: data ?? null });
});
