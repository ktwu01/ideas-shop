"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { loadDraft, clearDraft, loadPendingIdeaId, clearPendingIdeaId, loadPendingBrief, clearPendingBrief } from "@/lib/draft";

export default function AuthConfirmPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    // Check for error in URL params (e.g. otp_expired)
    const error = searchParams.get("error") ?? searchParams.get("error_code");
    if (error) {
      setExpired(true);
      return;
    }

    const supabase = createClient();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        const pendingIdeaId = loadPendingIdeaId();
        if (pendingIdeaId) {
          clearPendingIdeaId();
          router.push(`/ideas/${pendingIdeaId}`);
          return;
        }

        const pendingBrief = loadPendingBrief();
        if (pendingBrief) {
          clearPendingBrief();
          const res = await fetch("/api/ideas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pendingBrief),
          });
          if (res.ok) {
            const { idea } = await res.json();
            fetch(`/api/ideas/${idea.id}/plan`, { method: "POST" });
            router.push(`/ideas/${idea.id}`);
            return;
          }
        }

        const draft = loadDraft();
        if (draft) {
          clearDraft();
          router.push("/capture");
        } else {
          router.push("/");
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [router, searchParams]);

  if (expired) {
    return (
      <main
        className="flex flex-col items-center justify-center min-h-screen px-5 text-center"
        style={{ backgroundColor: "var(--color-bg)" }}
      >
        <p
          className="text-xl mb-3"
          style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}
        >
          登录链接已过期
        </p>
        <p className="text-sm mb-6" style={{ color: "var(--color-muted)" }}>
          Magic Link 只能使用一次，且有时效限制。
        </p>
        <Link
          href="/login"
          className="inline-block px-5 py-2.5 rounded text-sm font-medium"
          style={{ backgroundColor: "var(--color-accent)", color: "#fff", minHeight: "44px" }}
        >
          重新发送登录链接 →
        </Link>
      </main>
    );
  }

  return (
    <main
      className="flex flex-col items-center justify-center min-h-screen px-5 text-center"
      style={{ backgroundColor: "var(--color-bg)" }}
    >
      <p
        className="text-xl mb-2"
        style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}
      >
        正在登录……
      </p>
      <p className="text-sm" style={{ color: "var(--color-muted)" }}>
        请稍候。
      </p>
    </main>
  );
}
