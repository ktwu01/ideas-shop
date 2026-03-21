const DRAFT_KEY = "ideas-shop:draft";

type SaveResult = { ok: true } | { ok: false; error: "quota_exceeded" | "unavailable" };

/** Save raw idea text to localStorage. Never throws. */
export function saveDraft(text: string): SaveResult {
  if (typeof window === "undefined") return { ok: false, error: "unavailable" };
  try {
    localStorage.setItem(DRAFT_KEY, text);
    return { ok: true };
  } catch (err) {
    if (err instanceof DOMException && err.name === "QuotaExceededError") {
      return { ok: false, error: "quota_exceeded" };
    }
    return { ok: false, error: "unavailable" };
  }
}

/** Load draft text. Returns null if none exists. */
export function loadDraft(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

/** Clear draft after it's been saved to the server. */
export function clearDraft(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}
