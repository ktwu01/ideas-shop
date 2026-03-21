import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { IdeaBriefSchema, type IdeaBrief } from "@/lib/schemas/idea";
import { CAPTURE_SYSTEM_PROMPT } from "./prompts";
import { getProvider } from "./provider";

type Message = { role: "user" | "assistant"; content: string };

const EXTRACT_SUFFIX =
  "\n\nThe conversation is complete. Now output ONLY the JSON object.";

async function extractWithAnthropic(messages: Message[]): Promise<string> {
  const client = new Anthropic();
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: CAPTURE_SYSTEM_PROMPT + EXTRACT_SUFFIX,
    messages,
  });
  return response.content[0].type === "text" ? response.content[0].text : "";
}

async function extractWithGemini(messages: Message[]): Promise<string> {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: CAPTURE_SYSTEM_PROMPT + EXTRACT_SUFFIX,
  });

  const history = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const chat = model.startChat({ history });
  const result = await chat.sendMessage(
    "Based on our conversation, output ONLY the JSON object — no explanation, no markdown, just the raw JSON."
  );
  return result.response.text();
}

/**
 * Given the full conversation history, extract a structured brief.
 * Uses AI_PROVIDER env var to choose Gemini or Anthropic.
 * Returns null if output fails Zod validation (→ save as draft).
 */
export async function extractBrief(
  messages: Message[]
): Promise<IdeaBrief | null> {
  try {
    const text =
      getProvider() === "gemini"
        ? await extractWithGemini(messages)
        : await extractWithAnthropic(messages);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const parsed = JSON.parse(jsonMatch[0]);
    // Always override raw_input with everything the user actually said —
    // AI sometimes copies the extraction trigger instead of the user's real words.
    const userWords = messages
      .filter((m) => m.role === "user")
      .map((m) => m.content)
      .join("\n");
    if (userWords) parsed.raw_input = userWords;
    const result = IdeaBriefSchema.safeParse(parsed);
    if (!result.success) {
      console.error("Brief validation failed:", result.error.flatten());
      return null;
    }
    return result.data;
  } catch (err) {
    console.error("extractBrief error:", err);
    return null;
  }
}
