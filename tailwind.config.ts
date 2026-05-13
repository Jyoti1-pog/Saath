import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "bg-canvas": "var(--bg-canvas)",
        "bg-surface": "var(--bg-surface)",
        "bg-elevated": "var(--bg-elevated)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "text-tertiary": "var(--text-tertiary)",
        "action-primary": "var(--action-primary)",
        "action-primary-2": "var(--action-primary-2)",
        "action-primary-pressed": "var(--action-primary-pressed)",
        "action-muted": "var(--action-muted)",
        "saffron": "var(--saffron)",
        "accent-deep": "var(--accent-deep)",
        "accent-deep-2": "var(--accent-deep-2)",
        "status-success": "var(--status-success)",
        "status-warning": "var(--status-warning)",
        "status-error": "var(--status-error)",
        "border-default": "var(--border-default)",
        "border-strong": "var(--border-strong)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
        devanagari: ["var(--font-devanagari)"],
      },
      fontSize: {
        "display-2xl": ["calc(64px * var(--type-scale))", { lineHeight: "1.04", fontWeight: "600", letterSpacing: "-0.02em" }],
        "display-xl": ["calc(48px * var(--type-scale))", { lineHeight: "1.08", fontWeight: "600", letterSpacing: "-0.02em" }],
        "display-lg": ["calc(36px * var(--type-scale))", { lineHeight: "1.15", fontWeight: "600", letterSpacing: "-0.015em" }],
        "heading-lg": ["calc(28px * var(--type-scale))", { lineHeight: "1.25", fontWeight: "600" }],
        "heading-md": ["calc(22px * var(--type-scale))", { lineHeight: "1.3", fontWeight: "600" }],
        "heading-sm": ["calc(20px * var(--type-scale))", { lineHeight: "1.35", fontWeight: "600" }],
        "body-lg": ["calc(20px * var(--type-scale))", { lineHeight: "1.55", fontWeight: "400" }],
        "body-md": ["calc(17px * var(--type-scale))", { lineHeight: "1.6", fontWeight: "400" }],
        "body-sm": ["calc(15px * var(--type-scale))", { lineHeight: "1.55", fontWeight: "400" }],
        "caption": ["calc(13px * var(--type-scale))", { lineHeight: "1.5", fontWeight: "500", letterSpacing: "0.02em" }],
        "button": ["calc(17px * var(--type-scale))", { lineHeight: "1.2", fontWeight: "600" }],
      },
      spacing: {
        s0: "0", s1: "4px", s2: "8px", s3: "12px", s4: "16px",
        s5: "24px", s6: "32px", s7: "48px", s8: "64px", s9: "96px", s10: "128px",
      },
      borderRadius: { card: "20px", "card-lg": "28px", pill: "999px" },
      transitionTimingFunction: {
        "ease-soft": "cubic-bezier(0.4, 0, 0.2, 1)",
        "ease-out-soft": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
