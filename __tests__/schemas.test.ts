import { describe, it, expect } from "vitest";
import { IdeaBriefSchema, IdeaPlanSchema } from "@/lib/schemas/idea";

const validBrief = {
  title: "AI-powered grocery list",
  problem: "People forget what they need at the store.",
  hypothesis: "An AI assistant can generate lists from what's in the fridge.",
  tags: ["ai", "consumer"],
  next_actions: ["Build prototype", "Test with 5 users"],
};

describe("IdeaBriefSchema", () => {
  it("accepts a valid brief", () => {
    expect(IdeaBriefSchema.safeParse(validBrief).success).toBe(true);
  });

  it("rejects empty title", () => {
    expect(IdeaBriefSchema.safeParse({ ...validBrief, title: "" }).success).toBe(false);
  });

  it("rejects title over 200 chars", () => {
    expect(IdeaBriefSchema.safeParse({ ...validBrief, title: "x".repeat(201) }).success).toBe(false);
  });

  it("rejects more than 5 tags", () => {
    expect(IdeaBriefSchema.safeParse({ ...validBrief, tags: ["a","b","c","d","e","f"] }).success).toBe(false);
  });

  it("rejects more than 3 next_actions", () => {
    expect(IdeaBriefSchema.safeParse({ ...validBrief, next_actions: ["1","2","3","4"] }).success).toBe(false);
  });

  it("rejects missing required field", () => {
    const { problem: _p, ...noProblem } = validBrief;
    expect(IdeaBriefSchema.safeParse(noProblem).success).toBe(false);
  });
});

describe("IdeaPlanSchema", () => {
  it("accepts a valid plan", () => {
    expect(IdeaPlanSchema.safeParse({ steps: ["Step 1", "Step 2"] }).success).toBe(true);
  });

  it("rejects empty steps array", () => {
    expect(IdeaPlanSchema.safeParse({ steps: [] }).success).toBe(false);
  });

  it("rejects more than 7 steps", () => {
    expect(IdeaPlanSchema.safeParse({ steps: Array(8).fill("step") }).success).toBe(false);
  });

  it("rejects step over 500 chars", () => {
    expect(IdeaPlanSchema.safeParse({ steps: ["x".repeat(501)] }).success).toBe(false);
  });
});
