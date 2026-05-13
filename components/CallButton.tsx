"use client";

import { useRef, useState } from "react";

interface Props {
  childName: string;
  onCall: () => void;
  size?: number;
}

interface RippleSpec { id: number; x: number; y: number; size: number }

export function CallButton({ childName, onCall, size = 300 }: Props) {
  const [ripples, setRipples] = useState<RippleSpec[]>([]);
  const idRef = useRef(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(14);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const r = Math.max(rect.width, rect.height);
    const id = ++idRef.current;
    setRipples((rs) => [...rs, { id, x: x - r, y: y - r, size: r * 2 }]);
    setTimeout(() => setRipples((rs) => rs.filter((rip) => rip.id !== id)), 700);
    onCall();
  };

  return (
    <div className="relative flex flex-col items-center gap-s5">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Ambient outer glow */}
        <span
          aria-hidden
          className="absolute rounded-pill glow"
          style={{
            inset: -100,
            background:
              "radial-gradient(closest-side, rgba(230,68,122,0.45), rgba(255,179,71,0.18) 50%, transparent 75%)",
            filter: "blur(10px)",
          }}
        />
        {/* Three expanding rings */}
        <span aria-hidden className="halo-ring" />
        <span aria-hidden className="halo-ring delay-1" />
        <span aria-hidden className="halo-ring delay-2" />

        {/* Rotating conic ring */}
        <span
          aria-hidden
          className="absolute rounded-pill conic-rotate"
          style={{
            inset: -3,
            background:
              "conic-gradient(from 0deg, var(--action-primary) 0deg, var(--saffron) 90deg, var(--accent-deep) 180deg, var(--coral) 270deg, var(--action-primary) 360deg)",
            filter: "blur(0.5px)",
          }}
        />

        {/* The button */}
        <button
          type="button"
          onClick={handleClick}
          aria-label={`Call ${childName}`}
          className="core-pulse relative w-full h-full rounded-pill flex items-center justify-center text-white font-display font-semibold active:scale-[0.97] transition-transform duration-150 overflow-hidden"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.22), transparent 55%), linear-gradient(160deg, var(--action-primary) 0%, var(--action-primary-pressed) 100%)",
            boxShadow:
              "inset 0 2px 0 rgba(255,255,255,0.30), inset 0 -10px 28px rgba(0,0,0,0.30), var(--shadow-rose)",
          }}
        >
          {ripples.map((r) => (
            <span
              key={r.id}
              className="ripple"
              style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
            />
          ))}

          <span className="relative flex flex-col items-center gap-s3 pointer-events-none">
            <PhoneIcon size={size * 0.18} />
            <span style={{ fontSize: `calc(${size * 0.105}px * var(--type-scale))`, lineHeight: 1.05 }}>
              Call {childName}
            </span>
            <span className="font-sans text-caption font-semibold opacity-85 tracking-[0.18em] uppercase">
              Tap once
            </span>
          </span>
        </button>
      </div>

      <p className="text-body-md text-text-secondary text-center max-w-sm">
        {childName} will pick up in their voice. Speak naturally, in any language.
      </p>
    </div>
  );
}

function PhoneIcon({ size = 56 }: { size?: number }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
