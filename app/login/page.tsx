"use client";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginInner() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/confirm?next=${encodeURIComponent(next)}`;
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo },
    });

    setLoading(false);
    if (authError) {
      setError("发送失败，请检查邮箱地址");
    } else {
      setSent(true);
    }
  }

  if (sent) {
    return (
      <main
        className="flex flex-col items-center justify-center min-h-screen px-5 text-center"
        style={{ backgroundColor: "var(--color-bg)" }}
      >
        <p className="text-2xl mb-3" style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}>
          请查收邮件。
        </p>
        <p className="text-sm" style={{ color: "var(--color-muted)" }}>
          点击邮件中的链接，回到这里继续记录你的想法。
        </p>
      </main>
    );
  }

  return (
    <main
      className="flex flex-col items-center justify-center min-h-screen px-5"
      style={{ backgroundColor: "var(--color-bg)" }}
    >
      <div className="w-full max-w-[360px]">
        <h1
          className="text-2xl mb-2 text-center"
          style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}
        >
          登录
        </h1>
        <p className="text-sm text-center mb-8" style={{ color: "var(--color-muted)" }}>
          输入邮箱，我们发一个登录链接给你。
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            autoFocus
            className="px-3 py-2 rounded border text-sm"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-surface)",
              color: "var(--color-text)",
              minHeight: "44px",
            }}
          />
          <button
            type="submit"
            disabled={loading || !email.trim()}
            className="py-2 rounded text-sm font-medium disabled:opacity-40"
            style={{ backgroundColor: "var(--color-accent)", color: "#fff", minHeight: "44px" }}
          >
            {loading ? "发送中……" : "发送登录链接 →"}
          </button>
        </form>
        {error && (
          <p className="text-xs mt-3 text-center" style={{ color: "var(--color-error)" }}>
            {error}
          </p>
        )}
        <p className="text-xs text-center mt-6" style={{ color: "var(--color-muted)" }}>
          没有账号？填入邮箱即可自动创建。
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}
