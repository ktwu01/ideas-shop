"use client";
import { useEffect, useState, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import type { Message } from "ai";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { saveDraft, loadDraft, clearDraft } from "@/lib/draft";
import DraftRecoveryBanner from "@/components/DraftRecoveryBanner";
import IdeaBrief from "@/components/IdeaBrief";
import type { IdeaBrief as IdeaBriefType } from "@/lib/schemas/idea";

type Stage = "chat" | "extracting" | "brief" | "draft_saved";

export default function CapturePage() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("chat");
  const [brief, setBrief] = useState<IdeaBriefType | null>(null);
  const [savedIdeaId, setSavedIdeaId] = useState<string | null>(null);
  const [hasDraft, setHasDraft] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, input, handleInputChange, handleSubmit, isLoading, setInput } = useChat({
    api: "/api/chat",
  });

  // Check for draft on mount
  useEffect(() => {
    const draft = loadDraft();
    if (draft) setHasDraft(true);
  }, []);

  // Auto-save draft on input change
  useEffect(() => {
    if (!input) return;
    const result = saveDraft(input);
    if (!result.ok && result.error === "quota_exceeded") {
      setStorageError(true);
    }
  }, [input]);

  // Save draft on tab close
  useEffect(() => {
    function onBeforeUnload() {
      if (input) saveDraft(input);
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [input]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-extract when AI outputs JSON (it decided the conversation is complete)
  useEffect(() => {
    if (stage !== "chat" || isLoading) return;
    const last = messages[messages.length - 1];
    if (last?.role === "assistant" && typeof last.content === "string") {
      // Strip markdown code fences if present
      const stripped = last.content.trim().replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
      if (stripped.startsWith("{") && stripped.endsWith("}")) {
        handleExtract();
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, isLoading]);

  function handleRecoverDraft() {
    const draft = loadDraft();
    if (draft) setInput(draft);
    setHasDraft(false);
  }

  function handleDiscardDraft() {
    clearDraft();
    setHasDraft(false);
  }

  async function handleExtract() {
    setStage("extracting");
    const chatMessages = messages.map((m: Message) => ({
      role: m.role as "user" | "assistant",
      content: typeof m.content === "string" ? m.content.trim() : "",
    }));

    const extractRes = await fetch("/api/ideas/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: chatMessages }),
    });
    const extractedBrief = extractRes.ok ? (await extractRes.json()).brief : null;
    if (!extractedBrief) {
      setStage("draft_saved");
      return;
    }

    // Stamp the capture time client-side — not AI-generated, not server-guessed
    extractedBrief.captured_at = new Date().toISOString();

    setBrief(extractedBrief);

    // Save to server
    const res = await fetch("/api/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brief: extractedBrief,
        conversation_log: messages.map((m: Message) => ({ role: m.role, content: typeof m.content === "string" ? m.content : "" })),
      }),
    });

    if (res.ok) {
      const { idea } = await res.json();
      setSavedIdeaId(idea.id);
      clearDraft();
      // Trigger plan generation async (fire and forget)
      fetch(`/api/ideas/${idea.id}/plan`, { method: "POST" });
      setStage("brief");
      setTimeout(() => router.push(`/ideas/${idea.id}`), 2000);
    } else if (res.status === 401) {
      // Should not happen — middleware requires auth for /capture
      // Fall through to draft_saved as a safety net
      setStage("draft_saved");
    } else {
      setStage("draft_saved");
    }
  }

  async function handleExtractManually() {
    await handleExtract();
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--color-bg)" }}
    >
      {/* Back link */}
      <div className="px-5 pt-5">
        <Link
          href="/"
          className="text-sm"
          style={{ color: "var(--color-muted)" }}
        >
          ← 首页
        </Link>
      </div>

      <main className="flex-1 mx-auto w-full max-w-[680px] px-5 py-6 pb-24 sm:pb-8">
        {/* Draft recovery */}
        {hasDraft && (
          <DraftRecoveryBanner onContinue={handleRecoverDraft} onDismiss={handleDiscardDraft} />
        )}

        {/* Storage error */}
        {storageError && (
          <div
            className="rounded border p-3 mb-4 text-sm"
            style={{ borderColor: "var(--color-error)", color: "var(--color-error)" }}
          >
            存储已满 — 内容无法自动保存。{" "}
            <button
              onClick={() => navigator.clipboard.writeText(input)}
              className="underline"
            >
              复制到剪贴板
            </button>
          </div>
        )}

        {/* Stage: chat */}
        {(stage === "chat" || stage === "extracting") && (
          <div>
            {/* Messages */}
            <div className="space-y-4 mb-6 min-h-[100px]">
              {messages.length === 0 && (
                <p
                  className="text-lg"
                  style={{ fontFamily: "var(--font-serif)", fontStyle: "italic", color: "var(--color-muted)" }}
                >
                  你在想什么？
                </p>
              )}
              {messages.map((m: Message) => {
                // Hide AI JSON output — it triggers auto-extract, no need to show raw JSON
                const content = typeof m.content === "string" ? m.content.trim() : "";
                const stripped = content.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
                if (m.role === "assistant" && stripped.startsWith("{") && stripped.endsWith("}")) {
                  return null;
                }
                return (
                  <div key={m.id} className={m.role === "user" ? "text-right" : "text-left"}>
                    <span
                      className="inline-block px-4 py-2 rounded-lg text-sm max-w-[85%]"
                      style={{
                        backgroundColor: m.role === "user" ? "var(--color-accent)" : "var(--color-surface)",
                        color: m.role === "user" ? "#fff" : "var(--color-text)",
                        borderRadius: "12px",
                        fontStyle: m.role === "assistant" ? "italic" : "normal",
                      }}
                    >
                      {m.content}
                    </span>
                  </div>
                );
              })}
              {(isLoading || stage === "extracting") && (
                <div className="text-left">
                  <span
                    className="inline-block px-4 py-2 rounded-lg text-sm"
                    style={{ backgroundColor: "var(--color-surface)", color: "var(--color-muted)", fontStyle: "italic" }}
                  >
                    {stage === "extracting" ? "正在整理你的想法……" : "思考中……"}
                  </span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Amber divider */}
            <div className="border-t mb-4" style={{ borderColor: "var(--color-border)" }} />

            {/* Input */}
            <form onSubmit={handleSubmit} className="flex gap-3">
              <textarea
                value={input}
                onChange={handleInputChange}
                placeholder="继续说……"
                rows={3}
                aria-label="描述你的想法"
                className="flex-1 resize-none rounded border px-3 py-2 text-sm"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-surface)",
                  color: "var(--color-text)",
                  fontFamily: "var(--font-sans)",
                }}
                autoFocus
              />
              <div className="flex flex-col gap-2">
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="px-4 py-2 rounded text-sm font-medium disabled:opacity-40"
                  style={{ backgroundColor: "var(--color-accent)", color: "#fff", minHeight: "44px" }}
                >
                  发送
                </button>
                {messages.length >= 1 && (
                  <button
                    type="button"
                    onClick={handleExtractManually}
                    disabled={stage === "extracting"}
                    className="px-3 py-2 rounded text-xs border disabled:opacity-40"
                    style={{ borderColor: "var(--color-border)", color: "var(--color-muted)" }}
                  >
                    {stage === "extracting" ? "保存中……" : "完成 →"}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Stage: brief saved */}
        {stage === "brief" && brief && (
          <div>
            <IdeaBrief brief={brief} />
            <p className="text-sm mt-4" style={{ color: "var(--color-muted)" }}>
              已保存！正在跳转到你的想法……
            </p>
          </div>
        )}

        {/* Stage: draft saved (AI failed) */}
        {stage === "draft_saved" && (
          <div
            className="rounded border p-5"
            style={{ borderColor: "var(--color-accent)", backgroundColor: "var(--color-surface)" }}
          >
            <p className="font-medium mb-2" style={{ color: "var(--color-text)" }}>
              已保存为草稿
            </p>
            <p className="text-sm" style={{ color: "var(--color-muted)" }}>
              无法连接 AI — 你的内容已保存。准备好后可以重试。
            </p>
            <button
              onClick={() => {
                setStage("chat");
              }}
              className="mt-4 text-sm underline"
              style={{ color: "var(--color-accent)" }}
            >
              重试
            </button>
          </div>
        )}

      </main>
    </div>
  );
}
