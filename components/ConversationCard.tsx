"use client";

import { Card } from "./Card";

export type Mood = "warm" | "calm" | "lonely" | "anxious" | "joyful";

const MOOD: Record<Mood, { emoji: string; label: string; tone: string; bg: string }> = {
  warm: { emoji: "🤍", label: "Warm", tone: "var(--action-muted)", bg: "rgba(214,126,94,0.15)" },
  calm: { emoji: "🌿", label: "Calm", tone: "var(--accent-deep)", bg: "rgba(14,92,94,0.12)" },
  lonely: { emoji: "🌙", label: "Quiet", tone: "var(--text-secondary)", bg: "rgba(107,88,77,0.12)" },
  anxious: { emoji: "🌧", label: "Anxious", tone: "var(--status-warning)", bg: "rgba(201,132,43,0.15)" },
  joyful: { emoji: "🌼", label: "Joyful", tone: "var(--status-success)", bg: "rgba(63,122,77,0.15)" },
};

interface Props {
  date: string;
  mood: Mood;
  topics: string[];
  durationLabel?: string;
  summary?: string;
  onListen?: () => void;
}

export function ConversationCard({ date, mood, topics, durationLabel, summary, onListen }: Props) {
  const m = MOOD[mood];

  return (
    <Card hoverLift>
      <header className="flex items-start justify-between gap-s4">
        <div className="flex items-center gap-s3">
          <span
            aria-hidden
            className="flex items-center justify-center rounded-pill text-[22px]"
            style={{ width: 52, height: 52, background: m.bg }}
          >
            {m.emoji}
          </span>
          <div className="flex flex-col">
            <span className="text-body-md font-semibold text-text-primary">{date}</span>
            <span className="text-caption font-semibold" style={{ color: m.tone }}>
              {m.label}
              {durationLabel ? ` · ${durationLabel}` : ""}
            </span>
          </div>
        </div>
        {onListen && (
          <button
            onClick={onListen}
            className="text-body-sm font-semibold text-accent-deep hover:underline"
            style={{ minHeight: 44 }}
            aria-label={`Listen to conversation from ${date}`}
          >
            ▷ Listen
          </button>
        )}
      </header>

      {summary && <p className="mt-s3 text-body-sm text-text-secondary">{summary}</p>}

      {topics.length > 0 && (
        <ul className="flex flex-wrap gap-s2 mt-s4">
          {topics.map((t, i) => (
            <li
              key={i}
              className="px-s3 py-s1 rounded-pill text-caption font-medium"
              style={{
                background: "var(--bg-elevated)",
                color: "var(--text-secondary)",
                border: "1px solid var(--border-default)",
              }}
            >
              {t}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
