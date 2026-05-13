"use client";

import { ConversationCard } from "@/components/ConversationCard";
import { CrisisBanner } from "@/components/CrisisBanner";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { Spotlight } from "@/components/Spotlight";
import { useChildProfile, useDigest, api } from "@/lib/storage";

export default function ChildDigest() {
  const { profile } = useChildProfile();
  const { digest, reload } = useDigest();

  if (!digest) {
    return (
      <div className="mx-auto max-w-4xl px-s5 pt-s7 fade-up">
        <Card padding="xl"><p className="text-body-md text-text-secondary">Loading digest…</p></Card>
      </div>
    );
  }

  const weekLabel = `${new Date(digest.weekStartMs).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${new Date(digest.weekEndMs).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`;

  async function sendVoiceLetter() {
    const r = await api.nudge("voice-letter", `${profile.childName} sent a voice letter to ${profile.petNameForParent}.`);
    alert(`Voice letter queued. Dispatched: ${r.dispatched}`);
    reload();
  }

  async function logRealCall() {
    await api.logRealCall(10, "child");
    reload();
  }

  return (
    <div className="mx-auto max-w-5xl px-s5 pt-s7 flex flex-col gap-s7">
      <header className="flex flex-col gap-s2 fade-up">
        <p className="text-caption text-text-tertiary uppercase tracking-[0.18em]">Week of {weekLabel}</p>
        <h1 className="font-display text-display-2xl">
          <span className="gradient-text">A week with {profile.petNameForParent}</span>
        </h1>
        <p className="text-body-md text-text-secondary max-w-prose">
          Here's what we noticed. Pick one thing — call about it tomorrow.
        </p>
      </header>

      <HonestyReport
        aiHours={digest.aiHours}
        aiMinutes={digest.aiMinutes}
        realMinutes={digest.realMinutes}
        ratio={digest.ratio}
        ratioBreached={digest.ratioBreached}
        childName={profile.childName}
        parentTerm={profile.petNameForParent}
        onLogReal={logRealCall}
      />

      {digest.peakCrisisTier === "red" && (
        <CrisisBanner level="red" message={`${profile.petNameForParent} showed signs of severe distress this week. Please call now and stay on the line.`} />
      )}
      {digest.peakCrisisTier === "amber" && (
        <CrisisBanner level="amber" message={`Some concerning patterns this week — sleep / persistent pain. Worth a longer call this Sunday.`} />
      )}

      <section className="grid sm:grid-cols-3 gap-s4 fade-up delay-1">
        <Stat label="Average mood" value={topMood(digest.moodCounts)} emoji={moodEmoji(topMood(digest.moodCounts))} tone="muted" />
        <Stat label="Conversations" value={digest.conversations.length.toString()} unit="this week" tone="primary" />
        <Stat label="Peak concern" value={digest.peakCrisisTier} unit="tier" tone={tierTone(digest.peakCrisisTier)} />
      </section>

      <section className="fade-up delay-2">
        <Card padding="xl">
          <h2 className="font-display text-heading-lg text-text-primary mb-s4">She kept coming back to</h2>
          {digest.topics.length === 0 ? (
            <p className="text-body-md text-text-secondary">No standout topics yet. As conversations build up, we'll surface the patterns here.</p>
          ) : (
            <ul className="flex flex-wrap gap-s2">
              {digest.topics.map((t) => (
                <li
                  key={t}
                  className="px-s4 py-s2 rounded-pill text-body-sm font-medium"
                  style={{
                    background: "linear-gradient(135deg, rgba(232,164,66,0.18), rgba(14,92,94,0.10))",
                    color: "var(--text-primary)",
                    border: "1px solid var(--border-default)",
                  }}
                >
                  {t}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      <section className="fade-up delay-2">
        <Card variant="tinted" padding="xl">
          <h2 className="font-display text-heading-lg text-text-primary mb-s4">One thing to do this Sunday</h2>
          <ul className="flex flex-col gap-s3">
            {digest.nudges.map((n, i) => <Nudge key={i} text={n} />)}
          </ul>
          <div className="flex flex-wrap gap-s3 mt-s5">
            <Button onClick={sendVoiceLetter}>Send a voice letter</Button>
            <Button variant="secondary" onClick={logRealCall}>I just called {profile.petNameForParent}</Button>
          </div>
        </Card>
      </section>

      <section className="flex flex-col gap-s4 fade-up delay-3">
        <h2 className="font-display text-heading-lg text-text-primary">Recent conversations</h2>
        {digest.conversations.length === 0 ? (
          <Card padding="xl">
            <p className="text-body-md text-text-secondary">No conversations yet this week. Hand the phone to your parent — they can tap Call on the home screen.</p>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-s4">
            {digest.conversations.map((c) => (
              <ConversationCard
                key={c.id}
                date={new Date(c.startedAt).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
                mood={c.mood}
                topics={c.topics}
                durationLabel={`${c.durationMin} min`}
                summary={c.summary}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function HonestyReport({
  aiHours, aiMinutes, realMinutes, ratio, ratioBreached, childName, parentTerm, onLogReal,
}: {
  aiHours: string; aiMinutes: number; realMinutes: number; ratio: number | null; ratioBreached: boolean;
  childName: string; parentTerm: string; onLogReal: () => void;
}) {
  const total = aiMinutes + realMinutes || 1;
  const aiPct = (aiMinutes / total) * 100;
  const realPct = (realMinutes / total) * 100;

  return (
    <section className="fade-up delay-1">
      <Spotlight>
        <Card
          padding="xl"
          className="relative overflow-hidden gradient-border"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.55), rgba(255,179,71,0.10))",
            boxShadow: "var(--shadow-lg)",
          }}
        >
          <div className="flex items-baseline justify-between gap-s4 flex-wrap mb-s5 relative z-10">
            <div className="flex flex-col">
              <span className="text-caption text-text-tertiary uppercase tracking-[0.18em]">Honesty Report</span>
              <h2 className="font-display text-display-lg gradient-text-rose">No spin. Every Sunday.</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={onLogReal}>I just called {parentTerm}</Button>
          </div>

          <div className="grid sm:grid-cols-2 gap-s5 relative z-10">
            <div className="flex flex-col gap-s2">
              <span className="text-caption text-text-secondary uppercase tracking-wide">AI talked to {parentTerm}</span>
              <span className="font-display text-display-2xl font-semibold" style={{ color: "var(--action-primary)" }}>
                <AnimatedNumber value={parseFloat(aiHours)} decimals={1} /> <span className="text-display-lg">h</span>
              </span>
            </div>
            <div className="flex flex-col gap-s2">
              <span className="text-caption text-text-secondary uppercase tracking-wide">You talked to {parentTerm}</span>
              <span className="font-display text-display-2xl font-semibold" style={{ color: "var(--accent-deep)" }}>
                <AnimatedNumber value={realMinutes} /> <span className="text-display-lg">min</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-s3 mt-s6 relative z-10">
            <div className="w-full h-3 rounded-pill overflow-hidden flex" style={{ background: "var(--bg-elevated)" }}>
              <div style={{ width: `${aiPct}%`, background: "linear-gradient(90deg, var(--action-primary), var(--action-primary-2))", transition: "width 800ms cubic-bezier(0.16,1,0.3,1)" }} />
              <div style={{ width: `${realPct}%`, background: "linear-gradient(90deg, var(--accent-deep), var(--accent-deep-2))", transition: "width 800ms cubic-bezier(0.16,1,0.3,1)" }} />
            </div>
            <p className="text-body-md" style={{ color: ratioBreached ? "var(--status-warning)" : "var(--text-secondary)" }}>
              {ratio === null ? (
                <>No real calls logged this week. Saath has been carrying the whole conversation. Even ten minutes will change this.</>
              ) : ratioBreached ? (
                <><strong>The 3:1 anti-replacement threshold is breached.</strong> AI:Real is <strong>{ratio}×</strong>. {childName}-the-AI is filling in for you more than it should — ten minutes on Sunday will move this needle.</>
              ) : (
                <>You're tracking healthy. AI:Real is {ratio}×. Keep going.</>
              )}
            </p>
          </div>
        </Card>
      </Spotlight>
    </section>
  );
}

function Nudge({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-s3">
      <span
        className="rounded-pill flex-shrink-0 mt-s1 flex items-center justify-center text-white text-caption font-bold"
        style={{
          width: 26, height: 26,
          background: "linear-gradient(135deg, var(--action-primary), var(--saffron))",
        }}
        aria-hidden
      >
        ›
      </span>
      <span className="text-body-md text-text-primary">{text}</span>
    </li>
  );
}

function Stat({
  label, value, unit, emoji, tone,
}: { label: string; value: string; unit?: string; emoji?: string; tone: "primary" | "teal" | "muted" | "success" | "warning" | "error" }) {
  const toneColor = {
    primary: "var(--action-primary)",
    teal: "var(--accent-deep)",
    muted: "var(--text-secondary)",
    success: "var(--status-success)",
    warning: "var(--status-warning)",
    error: "var(--status-error)",
  }[tone];
  return (
    <Card padding="lg" hoverLift>
      <div className="flex items-center justify-between mb-s2">
        <span className="text-caption text-text-tertiary uppercase tracking-wider">{label}</span>
        {emoji && <span aria-hidden style={{ fontSize: 22 }}>{emoji}</span>}
      </div>
      <div className="flex items-baseline gap-s2">
        <span className="font-display text-heading-lg font-semibold capitalize" style={{ color: toneColor }}>{value}</span>
        {unit && <span className="text-caption text-text-secondary">{unit}</span>}
      </div>
    </Card>
  );
}

function topMood(counts: Record<string, number>): string {
  const entries = Object.entries(counts);
  if (entries.length === 0) return "calm";
  return entries.sort((a, b) => b[1] - a[1])[0][0];
}
function moodEmoji(mood: string) {
  return ({ warm: "🤍", calm: "🌿", lonely: "🌙", anxious: "🌧", joyful: "🌼" } as Record<string, string>)[mood] ?? "🌿";
}
function tierTone(t: "green" | "yellow" | "amber" | "red"): "success" | "muted" | "warning" | "error" {
  return ({ green: "success", yellow: "muted", amber: "warning", red: "error" } as const)[t];
}
