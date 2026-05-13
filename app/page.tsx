"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CallButton } from "@/components/CallButton";
import { ConversationCard } from "@/components/ConversationCard";
import { CrisisBanner } from "@/components/CrisisBanner";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Spotlight } from "@/components/Spotlight";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { TrendChart } from "@/components/TrendChart";
import {
  useChildProfile, useRituals, useDigest, useLoneliness, useFestivals, useMemoryOfDay, useHealthLog, api,
} from "@/lib/storage";

const QUICK_ACTIONS = [
  { id: "med",     icon: "💊", label: "Medication",  body: "Log today's tablet" },
  { id: "photo",   icon: "📷", label: "Send a photo", body: "Quick snap to family" },
  { id: "voice",   icon: "🎙", label: "Voice note",   body: "Leave a memory" },
  { id: "mood",    icon: "💖", label: "How I feel",   body: "Log today's score" },
];

export default function ParentHome() {
  const router = useRouter();
  const { profile } = useChildProfile();
  const { rituals, toggle } = useRituals();
  const { digest, reload: reloadDigest } = useDigest();
  const { samples, record: recordLoneliness } = useLoneliness(7);
  const { festivals } = useFestivals(60);
  const { memory } = useMemoryOfDay();
  const { add: addHealth } = useHealthLog();
  const [hour, setHour] = useState<number | null>(null);

  useEffect(() => {
    const u = () => setHour(new Date().getHours());
    u(); const id = setInterval(u, 60_000); return () => clearInterval(id);
  }, []);

  const greeting = greet(hour, profile.petNameForParent);
  const latest = digest?.conversations[0];

  async function nudgeChild() {
    const r = await api.nudge("ask-real-call", `${profile.petNameForParent} would like a call from ${profile.childName}.`);
    if (r.ok) alert(`Sent. ${profile.childName} will see a WhatsApp message in a moment.`);
    reloadDigest();
  }

  const aiH = parseFloat(digest?.aiHours ?? "0");
  const realM = digest?.realMinutes ?? 0;
  const convs = digest?.conversations.length ?? 0;

  // Loneliness chart — derive points + day labels from API samples
  const lonelinessPoints = samples.length ? samples.map((s) => s.score) : undefined;
  const lonelinessLabels = samples.length
    ? samples.map((s) => new Date(s.ts).toLocaleDateString("en-IN", { weekday: "short" }).slice(0, 1))
    : undefined;
  const lonelinessTrend = samples.length >= 2 ? samples[samples.length - 1].score - samples[0].score : 0;

  // Quick-action handlers
  const onQuickAction = async (id: string) => {
    if (id === "med") {
      await addHealth({ kind: "medication", value: "BP tablet", note: "Logged from home" });
      alert("Medication logged ✓");
    } else if (id === "mood") {
      const s = prompt("How are you feeling? Enter a number from 0 (peaceful) to 10 (very lonely).");
      if (s == null) return;
      const score = Number(s);
      if (!Number.isFinite(score) || score < 0 || score > 10) { alert("Please enter 0–10."); return; }
      await recordLoneliness(score);
      alert("Thank you. Logged ✓");
    } else if (id === "voice") {
      alert("Voice note — would record and send to family. (Demo)");
    } else if (id === "photo") {
      alert("Photo — would open camera and share. (Demo)");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-s5 pt-s8 flex flex-col gap-s9">
      {/* Hero with cursor spotlight */}
      <Spotlight as="section" className="flex flex-col items-center text-center gap-s3 fade-up py-s5 rounded-card-lg">
        <p className="text-caption text-text-tertiary uppercase tracking-[0.22em] relative z-10">{formatToday()}</p>
        <h1 className="font-display text-display-2xl relative z-10">
          <span className="gradient-text">{greeting}</span>
        </h1>
        <p className="text-body-md text-text-secondary max-w-md relative z-10">
          {profile.childName} is here whenever you want to talk. One tap is all it takes.
        </p>
      </Spotlight>

      {/* Call button */}
      <section className="flex flex-col items-center fade-up delay-1">
        <CallButton childName={profile.childName} onCall={() => router.push("/call")} />
      </section>

      {/* Quick actions */}
      <section className="fade-up delay-2">
        <SectionHeader title="Quick actions" subtitle="The things you do most, one tap away." />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-s3 mt-s4">
          {QUICK_ACTIONS.map((q) => (
            <QuickAction key={q.id} {...q} onClick={() => onQuickAction(q.id)} />
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-s4 fade-up delay-2">
        <Stat title="This week" value={aiH} unit="h with Saath" decimals={1} tone="rose" />
        <Stat title="Real calls" value={realM} unit="min with family" tone="indigo" />
        <Stat title="Conversations" value={convs} unit="this week" tone="amber" />
        <Stat title="Mood" value="Warm" unit="overall" tone="mint" emoji="🤍" stringValue />
      </section>

      {/* Trend + Festivals side-by-side on desktop */}
      <section className="grid lg:grid-cols-3 gap-s4 fade-up delay-3">
        <div className="lg:col-span-2">
          <Card padding="xl">
            <div className="flex items-baseline justify-between mb-s2">
              <div>
                <h2 className="font-display text-heading-lg text-text-primary">Loneliness — last 7 days</h2>
                <p className="text-body-sm text-text-secondary">Lower is better. UCLA-3 self-report, daily.</p>
              </div>
              <TrendPill trend={lonelinessTrend} />
            </div>
            <TrendChart points={lonelinessPoints} labels={lonelinessLabels} />
          </Card>
        </div>
        <Card padding="lg">
          <h2 className="font-display text-heading-md text-text-primary mb-s4">Upcoming</h2>
          {festivals.length === 0 ? (
            <p className="text-body-sm text-text-secondary">Nothing in the next 60 days.</p>
          ) : (
            <ul className="flex flex-col gap-s3">
              {festivals.slice(0, 4).map((f) => {
                const d = new Date(f.date);
                const day = d.toLocaleDateString("en-IN", { day: "numeric" });
                const mon = d.toLocaleDateString("en-IN", { month: "short" });
                return (
                  <li key={f.id} className="flex items-start gap-s3">
                    <div
                      className="rounded-card flex flex-col items-center justify-center flex-shrink-0"
                      style={{
                        width: 56, height: 56,
                        background: "linear-gradient(135deg, rgba(255,179,71,0.25), rgba(255,107,149,0.18))",
                        border: "1px solid var(--border-default)",
                      }}
                    >
                      <span className="text-caption font-bold text-text-primary leading-none">{day}</span>
                      <span className="text-caption text-text-tertiary leading-none mt-s1">{mon}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-body-md font-semibold text-text-primary">{f.name}</span>
                      {f.note && <span className="text-body-sm text-text-secondary">{f.note}</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </section>

      {/* Today's rituals */}
      <section className="flex flex-col gap-s4 fade-up delay-3">
        <SectionHeader title="Today" subtitle="Gentle reminders, in your child's voice." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-s4">
          {rituals.map((r) => (
            <RitualCard key={r.id} time={r.time} title={r.title} body={r.body} done={r.done} onToggle={() => toggle(r.id)} />
          ))}
        </div>
      </section>

      {/* Memory of the day */}
      {memory && (
        <section className="fade-up delay-4">
          <Spotlight>
            <Card padding="xl" className="relative overflow-hidden gradient-border">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-s5 relative z-10">
                <div
                  className="rounded-card flex items-center justify-center flex-shrink-0 float"
                  style={{
                    width: 96, height: 96, fontSize: 40,
                    background: "linear-gradient(135deg, var(--saffron), var(--action-primary))",
                    boxShadow: "var(--shadow-rose)",
                  }}
                  aria-hidden
                >
                  🪔
                </div>
                <div className="flex-1">
                  <p className="text-caption text-text-tertiary uppercase tracking-[0.18em]">A memory from this day</p>
                  <h3 className="font-display text-heading-lg text-text-primary mt-s1">{memory.title}</h3>
                  <p className="text-body-md text-text-secondary mt-s2">{memory.body}</p>
                </div>
                <Button variant="secondary" onClick={() => router.push("/call")}>Ask {profile.childName} about it</Button>
              </div>
            </Card>
          </Spotlight>
        </section>
      )}

      {/* Last conversation glance */}
      {latest && (
        <section className="flex flex-col gap-s4 fade-up delay-4">
          <SectionHeader title="Yesterday's chat" subtitle="A quick look back." />
          <ConversationCard
            date={relative(latest.startedAt)}
            mood={latest.mood}
            topics={latest.topics}
            durationLabel={`${latest.durationMin} min`}
            summary={latest.summary}
            onListen={() => alert("Recordings are stored on-device, with consent. Demo only.")}
          />
        </section>
      )}

      {/* Anti-replacement bridge */}
      <section className="fade-up delay-5">
        <Spotlight>
          <Card variant="tinted" padding="xl" className="gradient-border">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-s5 relative z-10">
              <div
                className="flex items-center justify-center rounded-pill flex-shrink-0 text-[28px] float"
                style={{
                  width: 72, height: 72,
                  background: "linear-gradient(135deg, var(--action-primary), var(--saffron))",
                  boxShadow: "var(--shadow-rose)",
                }}
                aria-hidden
              >
                <span style={{ filter: "saturate(1.1)" }}>📞</span>
              </div>
              <div className="flex-1">
                <h3 className="font-display text-heading-lg text-text-primary">
                  Want to hear the real {profile.childName}?
                </h3>
                <p className="text-body-md text-text-secondary mt-s2">
                  Saath will send {profile.childName} a gentle nudge over WhatsApp. They usually call back within an hour.
                </p>
              </div>
              <Button onClick={nudgeChild}>Ask {profile.childName} to call</Button>
            </div>
          </Card>
        </Spotlight>
      </section>

      {digest?.peakCrisisTier === "amber" && (
        <CrisisBanner
          level="amber"
          message="Knee pain has come up several times this week. Would you like a reminder to see Dr. Mehra?"
        />
      )}
    </div>
  );
}

function greet(hour: number | null, parentTerm: string) {
  if (hour === null) return `Hello, ${parentTerm}`;
  if (hour < 5) return `Aaraam karo, ${parentTerm}`;
  if (hour < 12) return `Good morning, ${parentTerm}`;
  if (hour < 17) return `Namaste, ${parentTerm}`;
  if (hour < 21) return `Shubh sandhya, ${parentTerm}`;
  return `Shubh raatri, ${parentTerm}`;
}

function formatToday() {
  return new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
}

function relative(ts: number) {
  const diff = Date.now() - ts;
  const day = 86_400_000;
  if (diff < day) return "Today";
  if (diff < 2 * day) return "Yesterday";
  return new Date(ts).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-s4 flex-wrap">
      <h2 className="font-display text-heading-lg text-text-primary">{title}</h2>
      {subtitle && <p className="text-body-sm text-text-secondary">{subtitle}</p>}
    </div>
  );
}

function TrendPill({ trend }: { trend: number }) {
  // Negative trend = improvement (less lonely) → mint. Positive = worsening → warning.
  const improving = trend < -0.2;
  const worsening = trend > 0.2;
  const label = improving ? "↓ improving" : worsening ? "↑ worsening" : "→ steady";
  const color = improving
    ? "var(--accent-mint)"
    : worsening ? "var(--status-warning)" : "var(--text-secondary)";
  const bg = improving
    ? "linear-gradient(135deg, rgba(43,174,133,0.18), rgba(110,92,255,0.12))"
    : worsening
      ? "linear-gradient(135deg, rgba(242,163,60,0.18), rgba(230,68,122,0.12))"
      : "var(--bg-elevated)";
  return (
    <span className="text-caption font-semibold rounded-pill px-s3 py-s1" style={{ background: bg, color }}>
      {label}
    </span>
  );
}

function QuickAction({ icon, label, body, onClick }: { icon: string; label: string; body: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-left rounded-card-lg p-s4 flex items-center gap-s3 glass hover-lift transition-all"
      style={{ minHeight: 84 }}
    >
      <span
        className="rounded-pill flex items-center justify-center flex-shrink-0"
        style={{
          width: 48, height: 48, fontSize: 22,
          background: "linear-gradient(135deg, rgba(255,107,149,0.25), rgba(255,179,71,0.18))",
          border: "1px solid var(--glass-border)",
        }}
        aria-hidden
      >
        {icon}
      </span>
      <span className="flex flex-col">
        <span className="text-body-md font-semibold text-text-primary">{label}</span>
        <span className="text-caption text-text-secondary">{body}</span>
      </span>
    </button>
  );
}

function Stat({
  title, value, unit, tone, emoji, decimals, stringValue,
}: {
  title: string; value: number | string; unit: string;
  tone: "rose" | "indigo" | "amber" | "mint"; emoji?: string;
  decimals?: number; stringValue?: boolean;
}) {
  const toneColor = {
    rose: "var(--action-primary)",
    indigo: "var(--accent-deep)",
    amber: "var(--saffron)",
    mint: "var(--accent-mint)",
  }[tone];

  return (
    <Card padding="md" hoverLift>
      <div className="flex items-center justify-between mb-s2">
        <span className="text-caption text-text-tertiary uppercase tracking-wider">{title}</span>
        {emoji && <span aria-hidden style={{ fontSize: 18 }}>{emoji}</span>}
      </div>
      <div className="flex items-baseline gap-s2">
        <span
          className="font-display text-display-lg font-semibold"
          style={{ color: toneColor }}
        >
          {stringValue ? (value as string) : <AnimatedNumber value={value as number} decimals={decimals ?? 0} />}
        </span>
        <span className="text-caption text-text-secondary">{unit}</span>
      </div>
    </Card>
  );
}

function RitualCard({
  time, title, body, done, onToggle,
}: {
  time: string; title: string; body: string; done: boolean; onToggle: () => void;
}) {
  return (
    <Card padding="md" hoverLift className="flex flex-col gap-s2">
      <div className="flex items-center justify-between">
        <span className="text-caption text-text-tertiary font-semibold tabular-nums">{time}</span>
        <button
          onClick={onToggle}
          aria-pressed={done}
          aria-label={done ? "Mark not done" : "Mark done"}
          className="text-caption font-semibold rounded-pill px-s3 py-s1 transition-colors"
          style={{
            background: done
              ? "linear-gradient(135deg, rgba(43,174,133,0.18), rgba(110,92,255,0.10))"
              : "rgba(0,0,0,0.04)",
            color: done ? "var(--accent-mint)" : "var(--text-tertiary)",
          }}
        >
          {done ? "✓ Done" : "Mark"}
        </button>
      </div>
      <h3 className="text-body-md font-semibold text-text-primary">{title}</h3>
      <p className="text-body-sm text-text-secondary">{body}</p>
    </Card>
  );
}
