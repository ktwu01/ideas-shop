import { z } from "zod";

export const IdeaBriefSchema = z.object({
  raw_input: z.string().min(1),        // user's exact words, never modified by AI
  captured_at: z.string(),             // ISO 8601 UTC timestamp set by client
  title: z.string().min(1).max(200),
  problem: z.string().min(1).max(1000),
  hypothesis: z.string().min(1).max(1000),
  tags: z.array(z.string().max(50)).max(5),
  next_actions: z.array(z.string().max(300)).max(3),
});

export const IdeaPlanSchema = z.object({
  steps: z.array(z.string().max(500)).min(1).max(7),
});

export type IdeaBrief = z.infer<typeof IdeaBriefSchema>;
export type IdeaPlan = z.infer<typeof IdeaPlanSchema>;
