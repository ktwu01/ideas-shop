import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { IdeaPlanSchema, type IdeaPlan } from "@/lib/schemas/idea";
import { PLAN_SYSTEM_PROMPT } from "./prompts";
import type { IdeaBrief } from "@/lib/schemas/idea";
import { getProvider } from "./provider";

const userPrompt = (brief: IdeaBrief) =>
  `Here's the idea brief:\n\n${JSON.stringify(brief, null, 2)}\n\nGenerate the plan.`;

async function planWithAnthropic(brief: IdeaBrief): Promise<string> {
  const client = new Anthropic();
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: PLAN_SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt(brief) }],
  });
  return response.content[0].type === "text" ? response.content[0].text : "";
}

async function planWithGemini(brief: IdeaBrief): Promise<string> {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: PLAN_SYSTEM_PROMPT,
  });
  const result = await model.generateContent(userPrompt(brief));
  return result.response.text();
}

/**
 * Generate an execution plan for an idea. Returns null on failure.
 * Uses AI_PROVIDER env var to choose Gemini or Anthropic.
 * Called async after idea is saved — never blocks the capture flow.
 */
export async function generatePlan(brief: IdeaBrief): Promise<IdeaPlan | null> {
  try {
    const text =
      getProvider() === "gemini"
        ? await planWithGemini(brief)
        : await planWithAnthropic(brief);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const parsed = JSON.parse(jsonMatch[0]);
    const result = IdeaPlanSchema.safeParse(parsed);
    if (!result.success) {
      console.error("Plan validation failed:", result.error.flatten());
      return null;
    }
    return result.data;
  } catch (err) {
    console.error("generatePlan error:", err);
    return null;
  }
}
