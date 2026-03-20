"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { loadDraft, clearDraft, loadPendingIdeaId, clearPendingIdeaId } from "@/lib/draft";

export default function AuthConfirmPage() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();

    // Listen for auth state change — Supabase handles the token from the URL
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        // Check if a just-saved idea is waiting — redirect there for the magic moment
        const pendingIdeaId = loadPendingIdeaId();
        if (pendingIdeaId) {
          clearPendingIdeaId();
          router.push(`/ideas/${pendingIdeaId}`);
          return;
        }
        // Otherwise fall back to capture (with draft) or home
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
  }, [router]);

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
