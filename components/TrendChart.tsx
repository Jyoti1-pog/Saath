"use client";

import { useMemo } from "react";

// 7-day loneliness trend — animated path draw on mount.
// Lower values = better (less lonely). Demo data unless points provided.
export function TrendChart({
  points,
  labels,
  height = 140,
  className = "",
}: {
  points?: number[]; // 0–10 scale
  labels?: string[];
  height?: number;
  className?: string;
}) {
  const data = (points && points.length > 1 ? points : [5.8, 6.2, 5.4, 5.0, 4.6, 4.2, 3.6]);
  const xLabels =
    labels && labels.length === data.length
      ? labels
      : data.length === 7
        ? ["M", "T", "W", "T", "F", "S", "S"]
        : data.map((_, i) => String(i + 1));
  const width = 560;
  const padX = 24;
  const padY = 18;

  const { d, area, dots, len } = useMemo(() => {
    const xs = data.map((_, i) => padX + (i / (data.length - 1)) * (width - 2 * padX));
    const yMax = 10, yMin = 0;
    const ys = data.map((v) => padY + (1 - (v - yMin) / (yMax - yMin)) * (height - 2 * padY));

    // Smooth curve through points (Catmull-Rom-ish)
    let path = `M ${xs[0]} ${ys[0]}`;
    for (let i = 0; i < xs.length - 1; i++) {
      const x0 = i === 0 ? xs[0] : xs[i - 1];
      const y0 = i === 0 ? ys[0] : ys[i - 1];
      const x1 = xs[i], y1 = ys[i];
      const x2 = xs[i + 1], y2 = ys[i + 1];
      const x3 = i === xs.length - 2 ? xs[i + 1] : xs[i + 2];
      const y3 = i === xs.length - 2 ? ys[i + 1] : ys[i + 2];
      const cp1x = x1 + (x2 - x0) / 6;
      const cp1y = y1 + (y2 - y0) / 6;
      const cp2x = x2 - (x3 - x1) / 6;
      const cp2y = y2 - (y3 - y1) / 6;
      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x2} ${y2}`;
    }
    const areaPath = `${path} L ${xs[xs.length - 1]} ${height - padY} L ${xs[0]} ${height - padY} Z`;

    const dotEls = xs.map((x, i) => ({ x, y: ys[i] }));
    // Approximate path length for the dash animation
    const approxLen = Math.round(width * 1.4);

    return { d: path, area: areaPath, dots: dotEls, len: approxLen };
  }, [data, height]);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="none"
      style={{ width: "100%", height }}
      role="img"
      aria-label="Loneliness trend over the past 7 days, decreasing"
    >
      <defs>
        <linearGradient id="trendStroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--accent-deep)" />
          <stop offset="50%" stopColor="var(--saffron)" />
          <stop offset="100%" stopColor="var(--action-primary)" />
        </linearGradient>
        <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--action-primary)" stopOpacity="0.30" />
          <stop offset="100%" stopColor="var(--action-primary)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Light grid lines */}
      {[0.25, 0.5, 0.75].map((t) => (
        <line
          key={t}
          x1={padX} x2={width - padX}
          y1={padY + t * (height - 2 * padY)} y2={padY + t * (height - 2 * padY)}
          stroke="var(--border-default)" strokeDasharray="2 6" strokeWidth="1"
        />
      ))}

      <path d={area} fill="url(#trendFill)" />
      <path
        d={d}
        fill="none"
        stroke="url(#trendStroke)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="draw-line"
        style={{ ["--len" as any]: len }}
      />

      {dots.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="6" fill="var(--bg-surface)" />
          <circle cx={p.x} cy={p.y} r="4" fill="var(--action-primary)" />
        </g>
      ))}

      {/* x-axis labels */}
      {xLabels.map((l, i) => (
        <text
          key={i}
          x={padX + (i / (xLabels.length - 1)) * (width - 2 * padX)}
          y={height - 2}
          fontSize="11"
          textAnchor="middle"
          fill="var(--text-tertiary)"
        >
          {l}
        </text>
      ))}
    </svg>
  );
}
