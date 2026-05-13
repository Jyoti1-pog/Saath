"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "subtle";
type Size = "sm" | "md" | "lg";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

const sizeMap: Record<Size, string> = {
  sm: "min-h-[44px] px-s4 text-body-sm",
  md: "min-h-[56px] px-s5 text-button",
  lg: "min-h-[64px] px-s6 text-button",
};

const variantMap: Record<Variant, string> = {
  primary:
    "text-white shadow-[0_10px_28px_-8px_rgba(181,70,46,0.55)] hover:shadow-[0_14px_36px_-8px_rgba(181,70,46,0.7)]",
  secondary:
    "bg-bg-surface/80 backdrop-blur-md text-text-primary border border-border-default hover:bg-bg-surface",
  ghost:
    "bg-transparent text-text-secondary hover:text-text-primary hover:bg-white/40 dark:hover:bg-white/5",
  subtle:
    "bg-bg-elevated text-text-primary hover:bg-bg-elevated/70",
  danger:
    "bg-status-error text-white shadow-[0_10px_28px_-8px_rgba(181,48,46,0.55)] hover:opacity-95",
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "primary", size = "md", fullWidth, className = "", style, children, ...rest },
  ref
) {
  const isPrimary = variant === "primary";
  return (
    <button
      ref={ref}
      className={[
        "inline-flex items-center justify-center gap-s2 rounded-pill font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed",
        sizeMap[size],
        variantMap[variant],
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      style={{
        ...(isPrimary
          ? { background: "linear-gradient(135deg, var(--action-primary) 0%, var(--action-primary-2) 100%)" }
          : {}),
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
});
