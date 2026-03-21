"use client";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

function AuthConfirmInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const error = searchParams.get("error") ?? searchParams.get("error_code");
    if (error) {
      setExpired(true);
      return;
    }

    const supabase = createClient();
    const next = searchParams.get("next") ?? "/";

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        router.push(next);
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

export default function AuthConfirmPage() {
  return (
    <Suspense>
      <AuthConfirmInner />
    </Suspense>
  );
}
