import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import DashboardClient from "./DashboardClient";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Not logged in — show landing page
  if (!user) {
    return <LandingPage />;
  }

  // Logged in — fetch serendipity + ideas list server-side for initial render
  const [serendipityRes, ideasRes] = await Promise.all([
    supabase.rpc("get_serendipity_idea", {
      p_user_id: user.id,
      p_today: new Date().toISOString().split("T")[0],
    }),
    supabase
      .from("ideas")
      .select("id, title, visibility, created_at, last_viewed_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <>
      <NavBar userEmail={user.email} />
      <main className="mx-auto w-full max-w-[680px] px-5 py-8 pb-24 sm:pb-8">
        <DashboardClient
          initialSerendipity={serendipityRes.data ?? null}
          initialIdeas={ideasRes.data ?? []}
        />
      </main>
    </>
  );
}

function LandingPage() {
  return (
    <main
      className="flex flex-col items-center justify-center min-h-screen px-5"
      style={{ backgroundColor: "var(--color-bg)" }}
    >
      <div className="max-w-[480px] w-full text-center">
        <h1
          className="mb-4"
          style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}
        >
          好创意不会消失在这里。
        </h1>
        <p className="mb-10 text-base" style={{ color: "var(--color-muted)" }}>
          AI 帮你捕捉、重温，
          <br />
          并发展你最好的想法。
        </p>
        <Link
          href="/capture"
          className="inline-block px-6 py-3 rounded text-base font-medium"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "#fff",
            minHeight: "44px",
          }}
        >
          记录一个想法 →
        </Link>
      </div>
    </main>
  );
}
