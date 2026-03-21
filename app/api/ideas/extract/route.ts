import { NextRequest, NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api";
import { extractBrief } from "@/lib/ai/capture";

type Message = { role: "user" | "assistant"; content: string };

// POST /api/ideas/extract — extract a structured brief from conversation messages.
// Open to guests (same as /api/chat) — saving the idea requires auth via POST /api/ideas.
export const POST = withErrorHandler(async (req: NextRequest) => {
  const { messages } = await req.json() as { messages: Message[] };
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "messages required" }, { status: 400 });
  }

  const brief = await extractBrief(messages);
  if (!brief) {
    return NextResponse.json({ error: "extraction_failed" }, { status: 422 });
  }

  return NextResponse.json({ brief });
});
