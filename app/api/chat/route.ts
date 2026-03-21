import { streamText } from "ai";
import { CAPTURE_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { getModel } from "@/lib/ai/provider";

export const maxDuration = 30;

export async function POST(req: Request) {
  // Chat is intentionally open to guests — pre-auth capture is a core flow.
  // Saving ideas requires auth (POST /api/ideas). Rate limiting is the next line of defense.
  const { messages } = await req.json();

  const result = await streamText({
    model: getModel(),
    system: CAPTURE_SYSTEM_PROMPT,
    messages,
  });

  return result.toDataStreamResponse();
}
