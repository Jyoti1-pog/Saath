"use client";

import { useCallback, useRef } from "react";

// Wraps a section so the cursor casts a soft spotlight that follows the pointer.
// Pure CSS variables — no React state, no re-renders.
export function Spotlight({
  children,
  className = "",
  as: As = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = useCallback((e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <As
      ref={ref as any}
      onPointerMove={onMove}
      className={`spotlight ${className}`}
    >
      {children}
    </As>
  );
}
