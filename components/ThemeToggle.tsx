"use client";

import { useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const next = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
  const label = `Theme: ${theme}. Switch to ${next}.`;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={label}
      title={label}
      className="inline-flex items-center gap-s2 px-s3 py-s2 rounded-pill border border-border-default bg-bg-surface/70 backdrop-blur text-text-secondary hover:text-text-primary hover:bg-bg-surface transition-colors"
      style={{ minHeight: 44, minWidth: 44 }}
    >
      <span aria-hidden className="text-body-md leading-none">
        {resolvedTheme === "dark" ? "☾" : "☀"}
      </span>
      <span className="text-caption hidden lg:inline capitalize">{theme}</span>
    </button>
  );
}
