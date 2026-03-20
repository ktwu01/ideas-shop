"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface MagicLinkPromptProps {
  onDismiss: () => void;
  onSent: () => void;
}

export default function MagicLinkPrompt({ onDismiss, onSent }: MagicLinkPromptProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/confirm` },
    });

    setLoading(false);
    if (authError) {
      setError("发送失败 — 请检查邮箱地址");
    } else {
      onSent();
    }
  }

  return (
    <div
      className="rounded-lg border p-4 mt-4"
      style={{ borderColor: "var(--color-accent)", backgroundColor: "var(--color-surface)" }}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium" style={{ color: "var(--color-text)" }}>
          给这个想法找个家
        </p>
        <button
          onClick={onDismiss}
          className="text-lg leading-none p-1"
          style={{ color: "var(--color-muted)", minHeight: "44px", minWidth: "44px" }}
          aria-label="关闭"
        >
          ×
        </button>
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="你的邮箱地址"
          required
          className="flex-1 px-3 py-2 rounded border text-sm min-h-[44px]"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-bg)",
            color: "var(--color-text)",
          }}
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded text-sm font-medium min-h-[44px]"
          style={{ backgroundColor: "var(--color-accent)", color: "#fff" }}
        >
          {loading ? "……" : "保存 →"}
        </button>
      </form>
      {error && (
        <p className="text-xs mt-2" style={{ color: "var(--color-error)" }}>
          {error}
        </p>
      )}
    </div>
  );
}
