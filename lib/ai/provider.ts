import { anthropic } from "@ai-sdk/anthropic";
import { google } from "@ai-sdk/google";
import type { LanguageModelV1 } from "ai";

/**
 * Set AI_PROVIDER=gemini to use Gemini, otherwise defaults to Anthropic.
 * Used by the /api/chat streaming route.
 */
export function getModel(): LanguageModelV1 {
  if (process.env.AI_PROVIDER === "gemini") {
    return google("gemini-2.0-flash");
  }
  return anthropic("claude-sonnet-4-6");
}

export type Provider = "anthropic" | "gemini";

export function getProvider(): Provider {
  return process.env.AI_PROVIDER === "gemini" ? "gemini" : "anthropic";
}
