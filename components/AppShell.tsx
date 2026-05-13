"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { BrandMark } from "./BrandMark";
import { NavRail } from "./NavRail";

const PARENT_NAV = [
  { href: "/", label: "Home" },
  { href: "/settings", label: "Settings" },
];
const CHILD_NAV = [
  { href: "/child/onboarding", label: "Onboarding" },
  { href: "/child/digest", label: "Weekly digest" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const inChildArea = pathname.startsWith("/child");
  const inCall = pathname.startsWith("/call");
  const nav = inChildArea ? CHILD_NAV : PARENT_NAV;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 glass border-x-0 border-t-0">
        <div className="mx-auto max-w-6xl px-s5 py-s3 flex items-center gap-s5">
          <Link href="/" className="flex items-center gap-s3" aria-label="Saath home">
            <BrandMark />
            <span className="flex items-baseline gap-s2">
              <span className="font-display text-heading-md font-semibold tracking-tight">Saath</span>
              <span className="font-devanagari text-body-md text-text-secondary">साथ</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-s2 ml-auto">
            <NavRail items={nav} />

            <Link
              href={inChildArea ? "/" : "/child/digest"}
              className="ml-s2 px-s4 py-s2 rounded-pill text-body-sm font-semibold border border-border-default text-text-secondary hover:text-text-primary hover:bg-white/40 dark:hover:bg-white/5 transition-colors"
              title={`Switch to ${inChildArea ? "Parent" : "Child"} view`}
            >
              {inChildArea ? "→ Parent" : "→ Child"}
            </Link>
          </div>

          <div className="ml-auto md:ml-0 flex items-center gap-s2">
            <PersonaPill inChildArea={inChildArea} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className={`flex-1 w-full ${inCall ? "" : "pb-s9"}`}>{children}</main>

      {!inCall && (
        <footer className="border-t border-border-default mt-s9">
          <div className="mx-auto max-w-6xl px-s5 py-s5 flex flex-wrap items-center gap-s4 text-caption text-text-tertiary">
            <span>Saath is your child's voice helper, not your child.</span>
            <span aria-hidden>·</span>
            <span>Crisis support: Vandrevala 1860-2662-345 · iCall 9152987821</span>
          </div>
        </footer>
      )}
    </div>
  );
}

function PersonaPill({ inChildArea }: { inChildArea: boolean }) {
  return (
    <span
      className="hidden sm:inline-flex items-center gap-s2 px-s3 py-s1 rounded-pill text-caption font-semibold"
      style={{
        background: inChildArea
          ? "linear-gradient(135deg, rgba(156,138,255,0.18), rgba(110,92,255,0.10))"
          : "linear-gradient(135deg, rgba(255,107,149,0.18), rgba(255,160,120,0.10))",
        color: inChildArea ? "var(--accent-deep)" : "var(--action-primary)",
        border: "1px solid var(--glass-border)",
      }}
    >
      <span
        className="w-2 h-2 rounded-pill"
        style={{ background: inChildArea ? "var(--accent-deep)" : "var(--action-primary)" }}
        aria-hidden
      />
      {inChildArea ? "Child view" : "Parent view"}
    </span>
  );
}
