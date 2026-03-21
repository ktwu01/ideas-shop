const DRAFT_KEY = "ideas-shop:draft";
const PENDING_IDEA_KEY = "ideas-shop:pending-idea-id";
const PENDING_BRIEF_KEY = "ideas-shop:pending-brief";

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

/** Save a captured brief + conversation for a guest — claimed after login. */
export function savePendingBrief(payload: { brief: unknown; conversation_log: unknown[] }): void {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(PENDING_BRIEF_KEY, JSON.stringify(payload)); } catch { /* ignore */ }
}

/** Load pending brief. Returns null if none. */
export function loadPendingBrief(): { brief: unknown; conversation_log: unknown[] } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PENDING_BRIEF_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

/** Clear pending brief after it's been saved to the server. */
export function clearPendingBrief(): void {
  if (typeof window === "undefined") return;
  try { localStorage.removeItem(PENDING_BRIEF_KEY); } catch { /* ignore */ }
}

/** Persist idea ID so auth/confirm can redirect to the right idea after magic link. */
export function savePendingIdeaId(id: string): void {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(PENDING_IDEA_KEY, id); } catch { /* ignore */ }
}

/** Load pending idea ID. Returns null if none. */
export function loadPendingIdeaId(): string | null {
  if (typeof window === "undefined") return null;
  try { return localStorage.getItem(PENDING_IDEA_KEY); } catch { return null; }
}

/** Clear pending idea ID after redirect. */
export function clearPendingIdeaId(): void {
  if (typeof window === "undefined") return;
  try { localStorage.removeItem(PENDING_IDEA_KEY); } catch { /* ignore */ }
}
