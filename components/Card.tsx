"use client";

import { HTMLAttributes } from "react";

interface Props extends HTMLAttributes<HTMLDivElement> {
  variant?: "glass" | "solid" | "tinted";
  hoverLift?: boolean;
  padding?: "md" | "lg" | "xl";
}

const padMap = { md: "p-s4", lg: "p-s5", xl: "p-s7" } as const;

export function Card({
  variant = "glass",
  hoverLift = false,
  padding = "lg",
  className = "",
  children,
  ...rest
}: Props) {
  const base =
    variant === "glass"
      ? "glass rounded-card"
      : variant === "tinted"
        ? "rounded-card border border-border-default"
        : "rounded-card bg-bg-surface border border-border-default shadow-[var(--shadow-md)]";

  const tintedStyle =
    variant === "tinted"
      ? {
          background:
            "linear-gradient(135deg, rgba(232,164,66,0.10), rgba(14,92,94,0.06))",
        }
      : undefined;

  return (
    <div
      className={[
        base,
        padMap[padding],
        hoverLift ? "transition-transform duration-300 ease-out-soft hover:-translate-y-1" : "",
        className,
      ].join(" ")}
      style={tintedStyle}
      {...rest}
    >
      {children}
    </div>
  );
}
