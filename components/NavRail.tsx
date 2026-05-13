"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

export interface NavItem { href: string; label: string }

// Renders nav as pills with a sliding gradient indicator that animates to the
// currently active item. Indicator position is measured from the DOM on mount,
// resize, and when pathname changes.
export function NavRail({ items }: { items: NavItem[] }) {
  const pathname = usePathname() ?? "/";
  const railRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [ready, setReady] = useState(false);

  const measure = () => {
    const rail = railRef.current;
    if (!rail) return;
    const activeIdx = items.findIndex((i) => i.href === pathname);
    if (activeIdx < 0) {
      rail.style.setProperty("--nav-x", "0px");
      rail.style.setProperty("--nav-w", "0px");
      const ind = rail.querySelector(".indicator") as HTMLElement | null;
      if (ind) ind.classList.add("hidden");
      return;
    }
    const link = linkRefs.current[activeIdx];
    if (!link) return;
    const railRect = rail.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const x = linkRect.left - railRect.left;
    const w = linkRect.width;
    rail.style.setProperty("--nav-x", `${x}px`);
    rail.style.setProperty("--nav-w", `${w}px`);
    const ind = rail.querySelector(".indicator") as HTMLElement | null;
    if (ind) ind.classList.remove("hidden");
    setReady(true);
  };

  useLayoutEffect(() => { measure(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [pathname]);

  useEffect(() => {
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    // Recompute once after web fonts settle
    const t = setTimeout(measure, 150);
    return () => { window.removeEventListener("resize", onResize); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={railRef} className="nav-rail" role="tablist" aria-label="Primary">
      <span className={`indicator ${ready ? "" : "hidden"}`} aria-hidden />
      {items.map((it, i) => {
        const active = it.href === pathname;
        return (
          <Link
            key={it.href}
            href={it.href}
            ref={(el) => { linkRefs.current[i] = el; }}
            className={active ? "active" : ""}
            aria-current={active ? "page" : undefined}
          >
            {it.label}
          </Link>
        );
      })}
    </div>
  );
}
