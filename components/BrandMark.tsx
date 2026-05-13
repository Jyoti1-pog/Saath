// Two strokes meeting — gradient to match the aurora palette.
export function BrandMark({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden role="img">
      <defs>
        <linearGradient id="bm-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--action-primary)" />
          <stop offset="1" stopColor="var(--saffron)" />
        </linearGradient>
        <linearGradient id="bm-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent-deep)" />
          <stop offset="1" stopColor="var(--coral)" />
        </linearGradient>
      </defs>
      <circle cx="19" cy="19" r="17" stroke="var(--border-strong)" strokeWidth="1" opacity="0.4" />
      <path d="M9 27 C 14 14, 19 9, 19 9" stroke="url(#bm-a)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M29 27 C 24 14, 19 9, 19 9" stroke="url(#bm-b)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="19" cy="9.5" r="2.3" fill="var(--saffron)" />
    </svg>
  );
}
