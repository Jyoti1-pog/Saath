"use client";

import { Slider } from "@/components/Slider";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Toggle } from "@/components/Toggle";
import { Spotlight } from "@/components/Spotlight";
import { useTheme } from "@/lib/theme";
import {
  useChildProfile, useVoicePrefs, useSettings, useFamily, useEmergency, api,
} from "@/lib/storage";
import { speak } from "@/lib/speech";

const LANGUAGES = [
  { code: "hi-IN", name: "हिन्दी (Hindi)", tier: "P0" },
  { code: "en-IN", name: "English", tier: "P0" },
  { code: "ta-IN", name: "தமிழ் (Tamil)", tier: "P1" },
  { code: "te-IN", name: "తెలుగు (Telugu)", tier: "P1" },
  { code: "bn-IN", name: "বাংলা (Bengali)", tier: "P1" },
  { code: "mr-IN", name: "मराठी (Marathi)", tier: "P1" },
];

export default function Settings() {
  const { theme, setTheme, textSize, setTextSize } = useTheme();
  const { profile, update: updateProfile } = useChildProfile();
  const { prefs, update: updatePrefs } = useVoicePrefs();
  const { settings, update: updateSettings } = useSettings();
  const { family, setPrimary, remove: removeFamily } = useFamily();
  const { contacts, add: addContact, remove: removeContact } = useEmergency();

  return (
    <div className="mx-auto max-w-4xl px-s5 pt-s7 flex flex-col gap-s6">
      {/* Hero */}
      <Spotlight as="header" className="flex flex-col gap-s2 fade-up py-s4 rounded-card-lg">
        <p className="text-caption text-text-tertiary uppercase tracking-[0.22em] relative z-10">Settings</p>
        <h1 className="font-display text-display-xl relative z-10">
          <span className="gradient-text">Make Saath yours</span>
        </h1>
        <p className="text-body-md text-text-secondary max-w-prose relative z-10">
          Every change saves automatically. Big text, slow voice, warm theme — set it once, forget it.
        </p>
      </Spotlight>

      {/* Settings index — quick jump */}
      <nav className="fade-up delay-1 -mt-s2 flex flex-wrap gap-s2 px-s2" aria-label="Settings sections">
        {[
          { id: "appearance", label: "Appearance" },
          { id: "voice", label: "Voice" },
          { id: "notifications", label: "Notifications" },
          { id: "accessibility", label: "Accessibility" },
          { id: "language", label: "Language" },
          { id: "family", label: "Family" },
          { id: "emergency", label: "Emergency" },
          { id: "anti-replacement", label: "Anti-replacement" },
          { id: "data", label: "Consent & data" },
        ].map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="px-s3 py-s2 rounded-pill text-caption font-semibold border border-border-default bg-bg-surface/50 backdrop-blur text-text-secondary hover:text-text-primary hover:bg-bg-surface transition-colors"
          >
            {s.label}
          </a>
        ))}
      </nav>

      <Section id="appearance" title="Appearance" subtitle="Light, dark, or follow your phone." className="fade-up delay-1">
        <SegmentedControl
          label="Theme"
          value={theme}
          options={[
            { value: "system", label: "System" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          onChange={(v) => setTheme(v as any)}
        />
        <SegmentedControl
          label="Text size"
          value={textSize}
          options={[
            { value: "md", label: "Default" },
            { value: "lg", label: "Large" },
            { value: "xl", label: "Extra large" },
          ]}
          onChange={(v) => setTextSize(v as any)}
        />
      </Section>

      <Section id="voice" title="Voice" subtitle="How fast or soft your child's voice should be." className="fade-up delay-2">
        <Slider
          label={`Speech rate (${profile.childName}'s voice)`}
          value={prefs.rate}
          min={0.7} max={1.2} step={0.05}
          format={(n) => `${n.toFixed(2)}×`}
          onChange={(rate) => updatePrefs({ rate })}
          onTry={() => speak(`${profile.petNameForParent}? Aap kaisa feel kar rahe ho?`, { lang: "en-IN", rate: prefs.rate })}
        />
        <Slider
          label="Voice volume"
          value={prefs.volume}
          min={0} max={1} step={0.05}
          format={(n) => `${Math.round(n * 100)}%`}
          onChange={(volume) => updatePrefs({ volume })}
        />
        <Slider
          label="Daily conversation cap"
          value={prefs.conversationCapMin}
          min={15} max={180} step={15}
          format={(n) => `${n} minutes`}
          onChange={(conversationCapMin) => updatePrefs({ conversationCapMin })}
        />
        <Slider
          label="Wake-word sensitivity"
          value={prefs.wakeWordSensitivity}
          min={0} max={1} step={0.05}
          format={(n) => `${Math.round(n * 100)}%`}
          onChange={(wakeWordSensitivity) => updatePrefs({ wakeWordSensitivity })}
        />
      </Section>

      <Section
        id="notifications"
        title="Notifications & rituals"
        subtitle="What Saath checks in about, and when it stays quiet."
        className="fade-up delay-2"
      >
        <Toggle
          label="Morning hello"
          description="A gentle good-morning at your preferred time, in your child's voice."
          checked={settings.notifyMorning}
          onChange={(v) => updateSettings({ notifyMorning: v })}
        />
        <Toggle
          label="Medication reminders"
          description="BP, sugar, vitamins — whatever you take, when you take it."
          checked={settings.notifyMed}
          onChange={(v) => updateSettings({ notifyMed: v })}
        />
        <Toggle
          label="Bedtime check-in"
          description="So jaao, dawai le li? — at 9:30 PM."
          checked={settings.notifyBedtime}
          onChange={(v) => updateSettings({ notifyBedtime: v })}
        />
        <Toggle
          label="Festival greetings"
          description="Karva Chauth, Diwali, Eid — Saath knows the family-specific context."
          checked={settings.festivalReminders}
          onChange={(v) => updateSettings({ festivalReminders: v })}
        />

        <div className="rounded-card p-s4 border border-border-default" style={{ background: "var(--bg-elevated)" }}>
          <div className="flex flex-col gap-s3">
            <div className="flex items-center justify-between">
              <span className="text-body-md font-semibold text-text-primary">Quiet hours</span>
              <span className="text-caption text-text-secondary tabular-nums">{settings.quietStart} — {settings.quietEnd}</span>
            </div>
            <p className="text-body-sm text-text-secondary">No rituals, no nudges. Only crisis alerts come through.</p>
            <div className="grid grid-cols-2 gap-s3">
              <TimePicker label="Start" value={settings.quietStart} onChange={(v) => updateSettings({ quietStart: v })} />
              <TimePicker label="End"   value={settings.quietEnd}   onChange={(v) => updateSettings({ quietEnd: v })} />
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="accessibility"
        title="Accessibility"
        subtitle="Saath defaults to WCAG 2.2 AA. Make it match your needs."
        className="fade-up delay-3"
      >
        <Toggle
          label="Reduce motion"
          description="Stop the background drift, halo rings, and entry animations."
          checked={settings.reducedMotion}
          onChange={(v) => {
            updateSettings({ reducedMotion: v });
            document.documentElement.style.setProperty("--motion-scale", v ? "0" : "1");
          }}
        />
        <Toggle
          label="Captions on by default"
          description="Always show what your child is saying during a call."
          checked={settings.captionsDefault}
          onChange={(v) => updateSettings({ captionsDefault: v })}
        />
        <Toggle
          label="Hearing-aid mode"
          description="Telecoil-friendly volume curve and clearer voice."
          checked={settings.hearingAid}
          onChange={(v) => updateSettings({ hearingAid: v })}
        />
        <Toggle
          label="Haptic feedback"
          description="A gentle buzz when you tap important buttons."
          checked={settings.hapticOn}
          onChange={(v) => updateSettings({ hapticOn: v })}
        />
      </Section>

      <Section
        id="language"
        title="Language"
        subtitle="Saath speaks the way your child does — choose the base language."
        className="fade-up delay-3"
      >
        <div className="grid sm:grid-cols-2 gap-s3">
          {LANGUAGES.map((l) => {
            const active = settings.language === l.code;
            const p1 = l.tier === "P1";
            return (
              <button
                key={l.code}
                onClick={() => !p1 && updateSettings({ language: l.code })}
                disabled={p1}
                className="text-left rounded-card p-s4 border transition-all disabled:cursor-not-allowed disabled:opacity-60"
                style={{
                  borderColor: active ? "transparent" : "var(--border-default)",
                  background: active
                    ? "linear-gradient(135deg, rgba(255,107,149,0.18), rgba(255,179,71,0.10))"
                    : "var(--bg-surface)",
                  boxShadow: active ? "0 0 0 2px var(--action-primary) inset" : "none",
                }}
              >
                <div className="flex items-center justify-between gap-s3">
                  <span className="text-body-md font-semibold text-text-primary">{l.name}</span>
                  <span
                    className="text-caption font-bold rounded-pill px-s2"
                    style={{
                      background: p1 ? "var(--bg-elevated)" : "rgba(43,174,133,0.18)",
                      color: p1 ? "var(--text-tertiary)" : "var(--accent-mint)",
                    }}
                  >
                    {p1 ? "Coming soon" : "Ready"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </Section>

      <Section
        id="family"
        title="Family"
        subtitle="Saath can hold the voices of multiple children — they each give consent separately."
        className="fade-up delay-4"
      >
        <ul className="flex flex-col gap-s3">
          {family.map((m) => {
            const primary = m.isPrimary;
            return (
              <li
                key={m.id}
                className="rounded-card p-s4 border border-border-default flex items-center gap-s4"
                style={{ background: "var(--bg-surface)" }}
              >
                <div
                  className="rounded-pill flex items-center justify-center font-display font-bold text-white text-heading-md flex-shrink-0"
                  style={{
                    width: 52, height: 52,
                    background: m.consent
                      ? "linear-gradient(135deg, var(--action-primary), var(--action-primary-2))"
                      : "var(--bg-elevated)",
                    color: m.consent ? "#fff" : "var(--text-tertiary)",
                  }}
                  aria-hidden
                >
                  {m.name.slice(0, 1)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-s2 flex-wrap">
                    <span className="text-body-md font-semibold text-text-primary">{m.name}</span>
                    {primary && (
                      <span
                        className="text-caption font-semibold rounded-pill px-s2"
                        style={{ background: "rgba(43,174,133,0.18)", color: "var(--accent-mint)" }}
                      >
                        Primary
                      </span>
                    )}
                  </div>
                  <span className="text-caption text-text-secondary">{m.role}</span>
                  {m.consent ? (
                    <div className="flex items-center gap-s2 mt-s2">
                      <div className="flex-1 h-1.5 rounded-pill overflow-hidden" style={{ background: "var(--bg-elevated)" }}>
                        <div
                          className="h-full"
                          style={{ width: `${m.fidelity}%`, background: "linear-gradient(90deg, var(--action-primary), var(--saffron))" }}
                        />
                      </div>
                      <span className="text-caption text-text-tertiary tabular-nums">{m.fidelity}%</span>
                    </div>
                  ) : (
                    <span className="text-caption text-text-tertiary">Consent not given yet.</span>
                  )}
                </div>
                <div className="flex flex-col gap-s2 flex-shrink-0">
                  <Button
                    size="sm"
                    variant={primary ? "ghost" : "secondary"}
                    onClick={() => m.consent && setPrimary(m.id)}
                    disabled={!m.consent || primary}
                  >
                    {primary ? "✓ Primary" : "Make primary"}
                  </Button>
                  {!primary && (
                    <button
                      onClick={() => confirm(`Remove ${m.name}?`) && removeFamily(m.id)}
                      className="text-caption font-semibold text-text-tertiary hover:text-status-error"
                      style={{ minHeight: 32 }}
                      aria-label={`Remove ${m.name}`}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <Button
          variant="secondary"
          fullWidth
          onClick={() => alert("We'll send a setup link. (Demo)")}
        >
          + Invite a family member
        </Button>
      </Section>

      <Section id="your-child" title="Your child" subtitle="Two small fields that shape every greeting." className="fade-up delay-4">
        <Field
          label={`What you call ${profile.childName}`}
          value={profile.parentTermForChild}
          onChange={(v) => updateProfile({ parentTermForChild: v, childName: v || profile.childName })}
        />
        <Field
          label={`What ${profile.childName} calls you`}
          value={profile.petNameForParent}
          onChange={(v) => updateProfile({ petNameForParent: v })}
        />
      </Section>

      <Section
        id="emergency"
        title="Emergency contacts"
        subtitle="Saath calls these on a red-tier signal — in order, until someone answers."
        className="fade-up delay-5"
      >
        <ul className="flex flex-col gap-s2">
          {contacts.map((c, i) => (
            <li
              key={c.id}
              className="rounded-card p-s4 border border-border-default flex items-center gap-s4"
              style={{ background: "var(--bg-surface)" }}
            >
              <div
                className="rounded-pill flex items-center justify-center font-bold flex-shrink-0"
                style={{
                  width: 36, height: 36,
                  background: "var(--bg-elevated)",
                  color: "var(--text-secondary)",
                }}
                aria-hidden
              >
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-body-md font-semibold text-text-primary truncate">{c.name}</div>
                <div className="text-caption text-text-secondary">{c.relation} · {c.phone}</div>
              </div>
              <button
                onClick={() => removeContact(c.id)}
                className="text-caption font-semibold text-text-tertiary hover:text-status-error"
                style={{ minHeight: 44 }}
                aria-label={`Remove ${c.name}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <Button
          variant="secondary"
          fullWidth
          onClick={async () => {
            const name = prompt("Name?");
            if (!name) return;
            const phone = prompt("Phone?") ?? "";
            const relation = prompt("Relation?") ?? "Contact";
            await addContact({ name, phone, relation });
          }}
        >
          + Add a contact
        </Button>
        <div
          className="rounded-card p-s4 text-body-sm"
          style={{
            background: "linear-gradient(135deg, rgba(255,196,98,0.18), rgba(255,107,149,0.08))",
            color: "var(--text-primary)",
            border: "1px solid var(--border-default)",
          }}
        >
          On a red-tier crisis signal, Saath also reaches <strong>Vandrevala 1860-2662-345</strong> and <strong>iCall 9152987821</strong> — always, regardless of this list.
        </div>
      </Section>

      <Section id="anti-replacement" title="Anti-replacement" subtitle="The whole point of Saath is to get the real child to call more — not less." className="fade-up delay-5">
        <p className="text-body-md text-text-secondary">
          Saath will gently nudge you to call the real {profile.childName} if our chats start replacing real ones.
          You can also pause AI conversation any time.
        </p>
        <div className="flex flex-wrap gap-s3 mt-s2">
          <Button
            onClick={async () => {
              const r = await api.nudge("ask-real-call", `${profile.petNameForParent} asked ${profile.childName} to call.`);
              alert(`Sent over WhatsApp. (Dispatched: ${r.dispatched})`);
            }}
          >
            Ask {profile.childName} to call now
          </Button>
          <Button variant="ghost" onClick={() => alert("AI conversation paused for 24h. (Demo)")}>
            Pause AI for 24 hours
          </Button>
        </div>
      </Section>

      <Section id="data" title="Consent & data" subtitle="DPDP Act 2023. India-localised. Yours to revoke any time." className="fade-up delay-6">
        <ConsentRow
          label="Voice cloning consent"
          subtitle="Required, given by your child. Revocable any time."
          state={profile.consentGiven ? "active" : "missing"}
          onToggle={() => updateProfile({ consentGiven: !profile.consentGiven })}
        />
        <p className="text-body-sm text-text-secondary">
          Voice samples are encrypted at rest, TLS in transit, and stored in India.
          You can request deletion at any time and we honour it within 30 days.
        </p>
        <div className="flex flex-wrap gap-s3">
          <Button variant="ghost" onClick={() => alert("Account export prepared. Email within 24h. (Demo)")}>
            Export my data
          </Button>
          <Button variant="ghost" onClick={() => confirm("This will delete everything. Are you sure?") && alert("Deletion scheduled. (Demo)")}>
            Delete my account
          </Button>
        </div>
      </Section>
    </div>
  );
}

function Section({
  id, title, subtitle, children, className = "",
}: { id?: string; title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-s9 ${className}`}>
      <Card padding="xl" className="relative">
        <header className="mb-s5 flex flex-col gap-s2">
          <h2 className="font-display text-heading-lg text-text-primary">{title}</h2>
          {subtitle && <p className="text-body-sm text-text-secondary">{subtitle}</p>}
        </header>
        <div className="flex flex-col gap-s5">{children}</div>
      </Card>
    </section>
  );
}

function SegmentedControl({
  label, value, options, onChange,
}: {
  label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-s3">
      <span className="text-body-md font-semibold text-text-primary">{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        className="inline-flex flex-wrap gap-s1 p-s1 rounded-pill border border-border-default w-fit"
        style={{ background: "var(--bg-elevated)" }}
      >
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className="rounded-pill px-s4 text-body-sm font-semibold transition-all"
              style={{
                minHeight: 44,
                background: active
                  ? "linear-gradient(135deg, var(--action-primary), var(--action-primary-2))"
                  : "transparent",
                color: active ? "#fff" : "var(--text-secondary)",
                boxShadow: active ? "0 6px 18px -6px rgba(230,68,122,0.55)" : "none",
              }}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-s2">
      <label className="text-body-md font-semibold text-text-primary">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-pill border border-border-default bg-bg-surface/80 backdrop-blur px-s5 text-body-md text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-action-primary"
        style={{ minHeight: 56 }}
      />
    </div>
  );
}

function TimePicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-s1">
      <span className="text-caption font-semibold text-text-secondary uppercase tracking-wider">{label}</span>
      <input
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-pill border border-border-default bg-bg-surface px-s4 text-body-md text-text-primary tabular-nums focus:outline-none focus:border-action-primary"
        style={{ minHeight: 52 }}
      />
    </label>
  );
}

function ConsentRow({
  label, subtitle, state, onToggle,
}: { label: string; subtitle: string; state: "active" | "missing"; onToggle: () => void }) {
  const active = state === "active";
  return (
    <div className="flex items-center justify-between gap-s4">
      <div className="flex flex-col gap-s1">
        <span className="text-body-md font-semibold text-text-primary">{label}</span>
        <span className="text-body-sm text-text-secondary">{subtitle}</span>
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={active}
        className="rounded-pill px-s4 text-body-sm font-semibold border transition-all"
        style={{
          minHeight: 48,
          background: active
            ? "linear-gradient(135deg, var(--accent-mint), var(--accent-deep))"
            : "transparent",
          color: active ? "#fff" : "var(--text-primary)",
          borderColor: active ? "transparent" : "var(--border-default)",
        }}
      >
        {active ? "✓ Given" : "Not yet"}
      </button>
    </div>
  );
}
