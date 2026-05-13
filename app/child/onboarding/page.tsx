"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useChildProfile } from "@/lib/storage";

const SCRIPTED_LINES = [
  "Maa, dawai le li?",
  "Papa, kaisa lag raha hai aaj?",
  "Beta theek hoon, aap batao.",
  "Khaana kha liya tumne?",
  "Bahut yaad aa rahi thi aapki.",
  "Don't worry Maa, sab theek hai.",
  "Acchha — phir shaam ko baat karte hain.",
  "Doctor ke paas kab gayi thi last time?",
  "Walk pe gaye aaj?",
  "Karva Chauth ki photo bhejo na.",
  "Sunday ko video call karenge ek ghante ka, theek hai?",
  "Aap aaram karo, main hoon na.",
  "Kya banaya khaane mein aaj?",
  "Subah-subah ittni jaldi uth gaye?",
  "Jo bhi ho jaaye, mujhe call karna pehle.",
  "Theek hai Maa, samajh gaya.",
  "Dadi ki yaad aati hai bahut.",
  "Pakka? Sach mein theek ho aap?",
  "Acchha sun, ek minute ruko.",
  "Itni tension mat liya karo.",
  "Aaj office mein bahut kaam tha.",
  "Beta, you sound tired — neend poori ho rahi hai?",
  "Mausam kaisa hai wahan?",
  "Pension aa gayi this month?",
  "Padosi se kuch panga to nahi hua?",
  "Mujhe ek baar batana zaroor.",
  "Diwali pe ghar aaunga, pakka.",
  "Dua mein yaad rakhna mujhe.",
  "Phone charge pe lagaya hai? Battery low bata raha hai.",
  "Bas itna hi — love you, Maa.",
];

const PERSONA_QUESTIONS = [
  { key: "petNameForParent", q: "What do you call your parent?", placeholder: "Maa, Papa, Amma…" },
  { key: "parentTermForChild", q: "What does your parent call you?", placeholder: "Beta, Beti, Rahul…" },
  { key: "motherTongue", q: "Language you usually speak with them?", placeholder: "Hinglish, Hindi, Tamil…" },
  { key: "fillerWords", q: "Words you say a lot (comma-separated).", placeholder: "matlab, you know, haan" },
  { key: "recurringTopics", q: "Things you always ask about.", placeholder: "knee pain, weather, neighbour" },
  { key: "scoldsAbout", q: "What do you (gently) scold them about?", placeholder: "skipping medication" },
  { key: "softSpotFor", q: "What softens your tone with them?", placeholder: "memories of dadi" },
  { key: "openingLine", q: "Your usual opening line on a call.", placeholder: "Maa? Kaisa hai aaj?" },
  { key: "festivalMemory", q: "A festival memory only your family knows.", placeholder: "Karva Chauth 2018…" },
  { key: "closingLine", q: "How you usually end a call.", placeholder: "Theek hai Maa, baat karte hain." },
];

type Step = "intro" | "consent" | "lines" | "questions" | "review" | "done";

export default function ChildOnboarding() {
  const { profile, update } = useChildProfile();
  const [step, setStep] = useState<Step>("intro");
  const [lineIdx, setLineIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({
    petNameForParent: profile.petNameForParent,
    parentTermForChild: profile.parentTermForChild,
    motherTongue: profile.motherTongue,
    fillerWords: profile.fillerWords.join(", "),
    recurringTopics: profile.recurringTopics.join(", "),
    scoldsAbout: profile.scoldsAbout,
    softSpotFor: profile.softSpotFor,
    openingLine: "",
    festivalMemory: "",
    closingLine: "",
  });

  const linesPct = Math.round((lineIdx / SCRIPTED_LINES.length) * 100);

  function recordLine() {
    const next = lineIdx + 1;
    setLineIdx(next);
    update({ scriptedLinesRecorded: next });
    if (next >= SCRIPTED_LINES.length) setStep("questions");
  }

  function commitProfile() {
    update({
      petNameForParent: answers.petNameForParent,
      parentTermForChild: answers.parentTermForChild,
      childName: answers.parentTermForChild,
      motherTongue: answers.motherTongue,
      fillerWords: answers.fillerWords.split(",").map((s) => s.trim()).filter(Boolean),
      recurringTopics: answers.recurringTopics.split(",").map((s) => s.trim()).filter(Boolean),
      scoldsAbout: answers.scoldsAbout,
      softSpotFor: answers.softSpotFor,
      voiceFidelityTier: 1,
    });
    setStep("done");
  }

  return (
    <div className="mx-auto max-w-2xl px-s5 pt-s7 flex flex-col gap-s6">
      <ProgressBar step={step} linesPct={linesPct} />

      {step === "intro" && (
        <StepCard title="Welcome — let's set up Saath for your parent." kicker="Step 1 of 4">
          <p className="text-body-md text-text-secondary">
            This takes about 15 minutes. Your parent can start using Saath today.
            You can come back later and add more depth (Standard, Full).
          </p>
          <Pillars items={[
            { emoji: "🎙", title: "30 short lines", body: "Read them the way you'd actually say them." },
            { emoji: "💭", title: "10 questions", body: "About how you talk with your parent." },
            { emoji: "✍️", title: "Consent", body: "Signed by you. Revocable any time." },
          ]} />
          <p className="text-body-sm text-text-secondary">
            Saath will never claim to be the real you. A weekly honesty report shows you exactly how much we
            talked vs how much you did.
          </p>
          <Footer right={<Button onClick={() => setStep("consent")}>Begin</Button>} />
        </StepCard>
      )}

      {step === "consent" && (
        <StepCard title="Voice-cloning consent" kicker="Required, revocable">
          <p className="text-body-md text-text-secondary">
            By continuing you confirm: (a) you are the person being cloned, (b) the clone is for
            conversations with your registered parent only, (c) the model is non-transferable and
            watermarked, (d) you can revoke this at any time and the clone is suspended within 24 hours.
          </p>
          <ConsentChecklist
            items={[
              "I am the person being cloned.",
              "I'm okay with my parent hearing my voice generated by AI.",
              "I understand I can revoke this any time.",
              "I understand Saath will never claim to be me.",
            ]}
            onAllChecked={() => update({ consentGiven: true })}
          />
          <Footer
            left={<Button variant="ghost" onClick={() => setStep("intro")}>Back</Button>}
            right={
              <Button disabled={!profile.consentGiven} onClick={() => setStep("lines")}>
                I consent — continue
              </Button>
            }
          />
        </StepCard>
      )}

      {step === "lines" && (
        <StepCard title={`Read line ${lineIdx + 1} of ${SCRIPTED_LINES.length}`} kicker="Step 2 of 4">
          <div
            className="rounded-card p-s7 text-center"
            style={{
              background: "linear-gradient(135deg, rgba(232,164,66,0.15), rgba(14,92,94,0.10))",
              border: "1px solid var(--border-default)",
            }}
          >
            <p className="font-display text-display-lg text-text-primary leading-snug">
              “{SCRIPTED_LINES[lineIdx]}”
            </p>
          </div>
          <p className="text-body-sm text-text-secondary text-center">
            Say it the way you'd say it on a real call. Don't perform — just talk.
          </p>
          <Footer
            left={<Button variant="ghost" onClick={() => setLineIdx(Math.max(0, lineIdx - 1))} disabled={lineIdx === 0}>Previous</Button>}
            right={
              <div className="flex gap-s2">
                <Button variant="secondary" onClick={() => setLineIdx(Math.min(SCRIPTED_LINES.length - 1, lineIdx + 1))}>
                  Skip
                </Button>
                <Button onClick={recordLine}>● Record &amp; next</Button>
              </div>
            }
          />
        </StepCard>
      )}

      {step === "questions" && (
        <StepCard title="Tell us how you talk to your parent" kicker="Step 3 of 4">
          <p className="text-body-md text-text-secondary">
            Ten quick questions. Be specific — small details are what make the voice feel right.
          </p>
          <div className="grid sm:grid-cols-2 gap-s4">
            {PERSONA_QUESTIONS.map((q) => (
              <label key={q.key} className="flex flex-col gap-s2">
                <span className="text-body-sm font-semibold text-text-primary">{q.q}</span>
                <input
                  className="rounded-pill border border-border-default bg-bg-surface/80 backdrop-blur px-s4 text-body-md text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-action-primary"
                  style={{ minHeight: 52 }}
                  value={answers[q.key] ?? ""}
                  placeholder={q.placeholder}
                  onChange={(e) => setAnswers({ ...answers, [q.key]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <Footer
            left={<Button variant="ghost" onClick={() => setStep("lines")}>Back</Button>}
            right={<Button onClick={() => setStep("review")}>Continue</Button>}
          />
        </StepCard>
      )}

      {step === "review" && (
        <StepCard title="Review" kicker="Step 4 of 4">
          <p className="text-body-md text-text-secondary">
            We'll create a Tier 1 Lite voice clone (~70% fidelity). Upgrade to Standard later with 20 minutes
            of free-form storytelling and 15 voice notes.
          </p>
          <ul className="flex flex-col">
            <ReviewRow label="Lines recorded" value={`${profile.scriptedLinesRecorded} / ${SCRIPTED_LINES.length}`} />
            <ReviewRow label="What parent calls you" value={answers.parentTermForChild} />
            <ReviewRow label="What you call parent" value={answers.petNameForParent} />
            <ReviewRow label="Filler words" value={answers.fillerWords} />
            <ReviewRow label="Recurring topics" value={answers.recurringTopics} />
            <ReviewRow label="You scold them about" value={answers.scoldsAbout} />
          </ul>
          <Footer
            left={<Button variant="ghost" onClick={() => setStep("questions")}>Back</Button>}
            right={<Button onClick={commitProfile}>Create voice clone</Button>}
          />
        </StepCard>
      )}

      {step === "done" && (
        <StepCard title="All set ✓" kicker="Saath is ready for your parent">
          <p className="text-body-md text-text-secondary">
            Your parent can use Saath right away. We'll keep learning from optional 5-minute recordings every week.
          </p>
          <Pillars items={[
            { emoji: "📞", title: "One-tap call", body: "On their home screen, the very first thing." },
            { emoji: "📩", title: "Sunday digest", body: "Mood, topics, health flags — sent to you weekly." },
            { emoji: "🪞", title: "Honesty Report", body: "AI-time vs your-time. No spin, ever." },
          ]} />
          <Footer right={<Button onClick={() => (window.location.href = "/child/digest")}>See my dashboard</Button>} />
        </StepCard>
      )}
    </div>
  );
}

function StepCard({ title, kicker, children }: { title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <Card padding="xl" className="fade-up">
      <div className="flex flex-col gap-s5">
        {kicker && <span className="text-caption text-text-tertiary uppercase tracking-[0.18em]">{kicker}</span>}
        <h2 className="font-display text-display-lg text-text-primary">{title}</h2>
        {children}
      </div>
    </Card>
  );
}

function Pillars({ items }: { items: { emoji: string; title: string; body: string }[] }) {
  return (
    <div className="grid sm:grid-cols-3 gap-s3">
      {items.map((it) => (
        <div
          key={it.title}
          className="rounded-card p-s4 border border-border-default flex flex-col gap-s2"
          style={{ background: "var(--bg-surface)" }}
        >
          <span aria-hidden style={{ fontSize: 24 }}>{it.emoji}</span>
          <span className="font-semibold text-body-md text-text-primary">{it.title}</span>
          <span className="text-body-sm text-text-secondary">{it.body}</span>
        </div>
      ))}
    </div>
  );
}

function Footer({ left, right }: { left?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center gap-s3 mt-s2">
      <div>{left}</div>
      <div>{right}</div>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-baseline justify-between gap-s4 border-b border-border-default py-s3 last:border-0">
      <span className="text-body-sm text-text-secondary">{label}</span>
      <span className="text-body-md font-semibold text-text-primary text-right">{value || "—"}</span>
    </li>
  );
}

function ProgressBar({ step, linesPct }: { step: Step; linesPct: number }) {
  const order: Step[] = ["intro", "consent", "lines", "questions", "review", "done"];
  const idx = order.indexOf(step);
  const overall =
    step === "lines"
      ? Math.round(((idx - 1) / order.length) * 100 + linesPct / order.length)
      : Math.round((idx / (order.length - 1)) * 100);

  return (
    <div className="flex items-center gap-s4 fade-up">
      <span className="text-caption text-text-tertiary tabular-nums font-semibold" aria-hidden>{overall}%</span>
      <div
        className="flex-1 h-2 rounded-pill overflow-hidden"
        style={{ background: "var(--bg-elevated)" }}
        role="progressbar"
        aria-valuenow={overall}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${overall}%`, background: "linear-gradient(90deg, var(--action-primary), var(--saffron))" }}
        />
      </div>
      <span className="text-caption text-text-secondary capitalize font-semibold">{step}</span>
    </div>
  );
}

function ConsentChecklist({ items, onAllChecked }: { items: string[]; onAllChecked: () => void }) {
  const [checked, setChecked] = useState<boolean[]>(items.map(() => false));
  function toggle(i: number) {
    const next = [...checked];
    next[i] = !next[i];
    setChecked(next);
    if (next.every(Boolean)) onAllChecked();
  }
  return (
    <ul className="flex flex-col gap-s2">
      {items.map((it, i) => (
        <li key={i}>
          <label className="flex items-start gap-s3 cursor-pointer rounded-card p-s3 border border-border-default bg-bg-surface/60 hover:bg-bg-surface transition-colors">
            <input
              type="checkbox"
              checked={checked[i]}
              onChange={() => toggle(i)}
              className="mt-s1"
              style={{ width: 22, height: 22, accentColor: "var(--action-primary)" }}
            />
            <span className="text-body-md text-text-primary">{it}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}
