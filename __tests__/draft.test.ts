import { describe, it, expect, beforeEach } from "vitest";
import { saveDraft, loadDraft, clearDraft } from "@/lib/draft";

// Simulate browser localStorage in Node test environment
const store: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string) => store[key] ?? null,
  setItem: (key: string, value: string) => { store[key] = value; },
  removeItem: (key: string) => { delete store[key]; },
};

// @ts-expect-error — mock window + localStorage for unit tests
global.window = {};
// @ts-expect-error
global.localStorage = localStorageMock;

beforeEach(() => {
  Object.keys(store).forEach((k) => delete store[k]);
});

describe("saveDraft / loadDraft / clearDraft", () => {
  it("saves and loads a draft", () => {
    saveDraft("my idea text");
    expect(loadDraft()).toBe("my idea text");
  });

  it("returns null when no draft exists", () => {
    expect(loadDraft()).toBeNull();
  });

  it("clears draft after save", () => {
    saveDraft("some text");
    clearDraft();
    expect(loadDraft()).toBeNull();
  });

  it("returns ok: true on successful save", () => {
    const result = saveDraft("test");
    expect(result).toEqual({ ok: true });
  });

  it("returns quota_exceeded when localStorage throws QuotaExceededError", () => {
    const err = new DOMException("quota", "QuotaExceededError");
    localStorageMock.setItem = () => { throw err; };
    const result = saveDraft("text");
    expect(result).toEqual({ ok: false, error: "quota_exceeded" });
    // Restore
    localStorageMock.setItem = (key, value) => { store[key] = value; };
  });
});
