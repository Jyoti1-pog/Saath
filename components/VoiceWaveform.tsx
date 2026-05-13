"use client";

interface Props {
  state: "idle" | "listening" | "thinking" | "speaking";
  bars?: number;
}

const STATE_OPACITY: Record<Props["state"], number> = {
  idle: 0.25, listening: 1, thinking: 0.5, speaking: 1,
};

export function VoiceWaveform({ state, bars = 40 }: Props) {
  const opacity = STATE_OPACITY[state];
  const animated = state === "listening" || state === "speaking";

  return (
    <div
      className="flex items-end justify-center gap-[3px] h-36"
      role="img"
      aria-label={`Voice ${state}`}
      style={{ opacity }}
    >
      {Array.from({ length: bars }).map((_, i) => {
        const dist = Math.abs(i - bars / 2) / (bars / 2);
        const baseHeight = 14 + (1 - dist) * (state === "speaking" ? 110 : 84);
        const delay = (i * 45) % 900;
        // Bar color shifts across the row: rose → saffron → indigo
        const hueT = i / bars;
        const color =
          hueT < 0.5
            ? "linear-gradient(180deg, var(--action-primary-2), var(--action-primary))"
            : hueT < 0.8
              ? "linear-gradient(180deg, var(--saffron), var(--action-primary))"
              : "linear-gradient(180deg, var(--accent-deep-2), var(--accent-deep))";
        return (
          <span
            key={i}
            className="voice-bar"
            style={{
              height: `${baseHeight}px`,
              animationDelay: `${delay}ms`,
              animationPlayState: animated ? "running" : "paused",
              opacity: 0.55 + (1 - dist) * 0.45,
              transform: animated ? undefined : "scaleY(0.45)",
              background: color,
            }}
          />
        );
      })}
    </div>
  );
}

export function ThinkingDots() {
  return (
    <div className="flex items-center justify-center gap-s3 h-36" role="img" aria-label="Thinking">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="rounded-pill"
          style={{
            width: 18, height: 18,
            background: i === 0 ? "var(--action-primary)" : i === 1 ? "var(--saffron)" : "var(--accent-deep)",
            animation: "wave 1.2s ease-in-out infinite",
            animationDelay: `${i * 180}ms`,
            boxShadow: "0 8px 22px -4px rgba(230,68,122,0.45)",
          }}
        />
      ))}
    </div>
  );
}
