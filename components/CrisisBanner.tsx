"use client";

import { useState } from "react";

interface Props {
  level: "red" | "amber";
  message: string;
  helplineLabel?: string;
  helplineNumber?: string;
  onAcknowledge?: () => void;
}

export function CrisisBanner({
  level,
  message,
  helplineLabel = "Vandrevala",
  helplineNumber = "1860-2662-345",
  onAcknowledge,
}: Props) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const isRed = level === "red";

  return (
    <div
      role={isRed ? "alert" : "status"}
      aria-live={isRed ? "assertive" : "polite"}
      className="relative rounded-card overflow-hidden p-s5 flex flex-col sm:flex-row sm:items-center gap-s4"
      style={{
        background: isRed
          ? "linear-gradient(135deg, #B5302E 0%, #8C1F1E 100%)"
          : "linear-gradient(135deg, rgba(201,132,43,0.22) 0%, rgba(232,164,66,0.18) 100%)",
        color: isRed ? "#fff" : "var(--text-primary)",
        border: isRed ? "none" : "1px solid rgba(201,132,43,0.45)",
        boxShadow: isRed ? "0 18px 40px -10px rgba(181,48,46,0.45)" : "var(--shadow-md)",
      }}
    >
      <div className="flex items-start gap-s3 flex-1">
        <span
          aria-hidden
          className="flex items-center justify-center rounded-pill flex-shrink-0"
          style={{
            width: 44,
            height: 44,
            background: isRed ? "rgba(255,255,255,0.2)" : "rgba(201,132,43,0.25)",
            fontSize: 22,
          }}
        >
          {isRed ? "⚠" : "ℹ"}
        </span>
        <div className="flex flex-col gap-s1">
          <span className="text-body-md font-semibold">
            {isRed ? "Immediate support available" : "A gentle note from this week"}
          </span>
          <span className="text-body-sm" style={{ opacity: isRed ? 0.95 : 0.85 }}>
            {message}
          </span>
        </div>
      </div>

      <div className="flex gap-s2 flex-shrink-0">
        {isRed ? (
          <a
            href={`tel:${helplineNumber}`}
            className="inline-flex items-center justify-center rounded-pill bg-white font-semibold px-s5 min-h-[56px] hover:opacity-95"
            style={{ color: "var(--status-error)" }}
          >
            Call {helplineLabel}
          </a>
        ) : (
          <button
            onClick={() => { setDismissed(true); onAcknowledge?.(); }}
            className="inline-flex items-center justify-center rounded-pill px-s5 min-h-[56px] font-semibold border bg-white/60 text-text-primary"
            style={{ borderColor: "rgba(42,26,18,0.20)" }}
          >
            Got it
          </button>
        )}
      </div>
    </div>
  );
}
