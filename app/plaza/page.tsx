import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import type { PlazaItem } from "@/lib/types";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "今天";
  if (days === 1) return "昨天";
  if (days < 30) return `${days}天前`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}个月前`;
  return `${Math.floor(months / 12)}年前`;
}

function creatorLabel(email: string | null): string {
  if (!email) return "匿名";
  return email.split("@")[0];
}

export default async function PlazaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("ideas")
    .select("id, title, brief, creator_email, created_at")
    .eq("visibility", "open")
    .order("created_at", { ascending: false })
    .limit(50);

  const ideas = (data ?? []) as PlazaItem[];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--color-bg)" }}>
      <NavBar userEmail={user?.email} />
      <main className="mx-auto w-full max-w-[680px] px-5 py-8 pb-24 sm:pb-8">
        <div className="mb-8">
          <h1
            className="text-2xl mb-1"
            style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}
          >
            广场
          </h1>
          <p className="text-sm" style={{ color: "var(--color-muted)" }}>
            所有公开分享的想法
          </p>
        </div>

        {ideas.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--color-muted)" }}>
            还没有公开的想法。去{" "}
            <Link href="/capture" style={{ color: "var(--color-accent)" }}>
              记录一个
            </Link>{" "}
            并设为公开吧。
          </p>
        ) : (
          <div>
            {ideas.map((idea) => (
              <Link
                key={idea.id}
                href={`/ideas/${idea.id}`}
                className="flex flex-col py-4 border-b group"
                style={{ borderColor: "var(--color-border)" }}
              >
                <span
                  className="text-sm font-medium group-hover:underline mb-1"
                  style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}
                >
                  {idea.title}
                </span>
                {idea.brief?.problem && (
                  <span
                    className="text-xs mb-2 line-clamp-2"
                    style={{ color: "var(--color-muted)" }}
                  >
                    {idea.brief.problem}
                  </span>
                )}
                <span className="text-xs" style={{ color: "var(--color-muted)" }}>
                  {creatorLabel(idea.creator_email)} · {timeAgo(idea.created_at)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
