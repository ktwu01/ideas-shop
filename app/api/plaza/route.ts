import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { withErrorHandler } from "@/lib/api";
import type { PlazaItem } from "@/lib/types";

// GET /api/plaza — list all open ideas from all users, newest first.
// Public endpoint — no auth required. RLS policy "ideas_open_readable" enforces visibility.
export const GET = withErrorHandler(async () => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("ideas")
    .select("id, title, brief, creator_email, created_at")
    .eq("visibility", "open")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error(JSON.stringify({ event: "plaza_select_error", error: error.message }));
    return NextResponse.json({ error: "Failed to load plaza" }, { status: 500 });
  }

  return NextResponse.json({ ideas: (data ?? []) as PlazaItem[] });
});
