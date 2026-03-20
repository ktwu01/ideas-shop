import { streamText } from "ai";
import { CAPTURE_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { getModel } from "@/lib/ai/provider";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = await streamText({
    model: getModel(),
    system: CAPTURE_SYSTEM_PROMPT,
    messages,
  });

  return result.toDataStreamResponse();
}
