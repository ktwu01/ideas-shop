import { streamText } from "ai";
import { NextResponse } from "next/server";
import { CAPTURE_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { getModel } from "@/lib/ai/provider";
import { createClient } from "@/lib/supabase/server";

export const maxDuration = 30;

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { messages } = await req.json();

  const result = await streamText({
    model: getModel(),
    system: CAPTURE_SYSTEM_PROMPT,
    messages,
  });

  return result.toDataStreamResponse();
}
