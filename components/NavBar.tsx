"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

interface NavBarProps {
  userEmail?: string | null;
}

export default function NavBar({ userEmail }: NavBarProps) {
  const pathname = usePathname();
  const isCapture = pathname === "/capture";
  const isPlaza = pathname === "/plaza";

  return (
    <>
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-bg)" }}>
        <div className="mx-auto flex max-w-[680px] items-center justify-between px-5 h-14">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="创意仓库" width={28} height={28} priority />
            <span className="font-serif text-lg" style={{ color: "var(--color-text)", fontFamily: "var(--font-serif)" }}>创意仓库</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/plaza"
              className="text-sm hidden sm:block"
              style={{ color: isPlaza ? "var(--color-accent)" : "var(--color-muted)" }}
            >
              广场
            </Link>
            {userEmail ? (
              <Link
                href="/api/auth/signout"
                className="text-sm"
                style={{ color: "var(--color-muted)" }}
                title={userEmail}
              >
                {userEmail.split("@")[0]}
              </Link>
            ) : (
              <Link href="/login" className="text-sm" style={{ color: "var(--color-muted)" }}>
                登录
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-10 flex sm:hidden border-t"
        style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-bg)" }}
        aria-label="主导航"
      >
        <Link
          href="/"
          className="flex flex-1 flex-col items-center justify-center h-14 text-xs gap-0.5"
          style={{ color: pathname === "/" ? "var(--color-accent)" : "var(--color-muted)", minHeight: "44px" }}
        >
          <HomeIcon />
          首页
        </Link>
        <Link
          href="/plaza"
          className="flex flex-1 flex-col items-center justify-center h-14 text-xs gap-0.5"
          style={{ color: isPlaza ? "var(--color-accent)" : "var(--color-muted)", minHeight: "44px" }}
        >
          <PlazaIcon />
          广场
        </Link>
        <Link
          href="/capture"
          className="flex flex-1 flex-col items-center justify-center h-14 text-xs gap-0.5"
          style={{ color: isCapture ? "var(--color-accent)" : "var(--color-muted)", minHeight: "44px" }}
        >
          <PlusIcon />
          新想法
        </Link>
      </nav>
    </>
  );
}

function HomeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 9.5L10 3l7 6.5V17a1 1 0 01-1 1h-4v-4H8v4H4a1 1 0 01-1-1V9.5z" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function PlazaIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 14h14M3 10h14M3 6h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 7v6M7 10h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
