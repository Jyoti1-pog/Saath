"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { VoiceWaveform, ThinkingDots } from "@/components/VoiceWaveform";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { CrisisBanner } from "@/components/CrisisBanner";
import { useChildProfile, useVoicePrefs, api } from "@/lib/storage";
import { speechSupported, ttsSupported, makeRecognizer, speak, cancelSpeech } from "@/lib/speech";

type CallState = "connecting" | "listening" | "thinking" | "speaking" | "ended";

interface Message { role: "user" | "assistant"; text: string }

export default function CallScreen() {
  const router = useRouter();
  const { profile } = useChildProfile();
  const { prefs } = useVoicePrefs();
  const [state, setState] = useState<CallState>("connecting");
  const [messages, setMessages] = useState<Message[]>([]);
  const [interim, setInterim] = useState("");
  const [captionsOn, setCaptionsOn] = useState(true);
  const [supportNote, setSupportNote] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [crisis, setCrisis] = useState<"green" | "yellow" | "amber" | "red">("green");
  const recognizerRef = useRef<any>(null);
  const endedRef = useRef(false);

  // Capability check
  useEffect(() => {
    const notes: string[] = [];
    if (!speechSupported()) notes.push("Speech-to-text isn't available here — use the text input below.");
    if (!ttsSupported()) notes.push("Text-to-speech isn't available here.");
    if (notes.length) setSupportNote(notes.join(" "));
  }, []);

  // Start the conversation server-side, then greet
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const c = await api.startConversation();
      if (cancelled) return;
      setConversationId(c.id);

      const greet = `${profile.petNameForParent}? Aap kaisa feel kar rahe ho aaj? Yesterday aapne knee pain mention kiya tha — abhi kaisa hai?`;
      setMessages([{ role: "assistant", text: greet }]);
      setState("speaking");
      speak(greet, { lang: "en-IN", rate: prefs.rate, onEnd: () => setState("listening") });
    })();
    return () => {
      cancelled = true;
      cancelSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Elapsed timer
  useEffect(() => {
    if (state === "ended") return;
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [state]);

  // STT pipeline — only while listening
  useEffect(() => {
    if (state !== "listening") return;
    const rec = makeRecognizer("en-IN", {
      onResult: (transcript, isFinal) => {
        setInterim(transcript);
        if (isFinal) { setInterim(""); submitParentTurn(transcript); }
      },
      onError: () => {},
      onEnd: () => {},
    });
    if (rec) {
      recognizerRef.current = rec;
      try { rec.start(); } catch { /* already running */ }
    }
    return () => { try { recognizerRef.current?.stop(); } catch {} };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  async function submitParentTurn(parentText: string) {
    const next = [...messages, { role: "user" as const, text: parentText }];
    setMessages(next);
    setState("thinking");
    const r = await api.chat(next, conversationId ?? undefined);
    setCrisis(r.crisisTier);
    setMessages([...next, { role: "assistant", text: r.reply }]);
    setState("speaking");
    speak(r.reply, { lang: "en-IN", rate: prefs.rate, onEnd: () => setState("listening") });
  }

  async function endCall() {
    if (endedRef.current) return;
    endedRef.current = true;
    cancelSpeech();
    try { recognizerRef.current?.stop(); } catch {}
    setState("ended");
    if (conversationId) await api.endConversation(conversationId);
    speak("Theek hai, baat karte hain.", { lang: "en-IN", rate: prefs.rate });
    setTimeout(() => router.push("/"), 1500);
  }

  function interruptAi() { cancelSpeech(); setState("listening"); }

  const stateLabel: Record<CallState, string> = {
    connecting: "Connecting…",
    listening: "Listening",
    thinking: "Thinking…",
    speaking: `${profile.childName} is speaking`,
    ended: "Call ended",
  };

  return (
    <div className="relative">
      {/* Call-screen-specific gradient overlay — adds drama */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 30%, rgba(232,164,66,0.25) 0%, transparent 70%), radial-gradient(50% 50% at 30% 90%, rgba(14,92,94,0.20) 0%, transparent 70%)",
        }}
      />

      <div className="mx-auto max-w-4xl px-s5 pt-s7 pb-s7 flex flex-col gap-s6">
        {/* Caller chip */}
        <header className="flex items-center justify-between fade-up">
          <div className="flex items-center gap-s4">
            <div
              className="rounded-pill flex items-center justify-center font-display text-white text-heading-md"
              style={{
                width: 64, height: 64,
                background: "conic-gradient(from 200deg, var(--action-primary), var(--saffron), var(--action-primary-2), var(--action-primary))",
                boxShadow: "0 14px 36px -10px rgba(181,70,46,0.55)",
              }}
              aria-hidden
            >
              {profile.childName.slice(0, 1).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="font-display text-heading-lg text-text-primary">{profile.childName}</span>
              <span className="text-caption text-text-secondary">
                {stateLabel[state]} · {formatElapsed(elapsed)}
              </span>
            </div>
          </div>
          <span
            className="text-caption font-semibold rounded-pill px-s3 py-s2 border border-border-default bg-bg-surface/60 backdrop-blur"
            style={{ color: "var(--text-secondary)" }}
          >
            AI · cloned voice
          </span>
        </header>

        {supportNote && (
          <Card padding="md">
            <p className="text-body-sm text-text-secondary">{supportNote}</p>
          </Card>
        )}

        {/* Crisis banner if triggered */}
        {crisis === "red" && (
          <CrisisBanner
            level="red"
            message="It sounds like things are very heavy right now. Please call Vandrevala — they're trained to help, in your language."
          />
        )}
        {crisis === "amber" && (
          <CrisisBanner
            level="amber"
            message={`What you're describing sounds important. I'll flag it for the real ${profile.childName} too.`}
          />
        )}

        {/* Voice canvas */}
        <Card variant="glass" padding="xl" className="fade-up delay-1">
          <div className="flex flex-col items-center justify-center gap-s5" style={{ minHeight: 280 }}>
            {state === "thinking" ? <ThinkingDots /> : (
              <VoiceWaveform state={state === "listening" || state === "speaking" ? state : "idle"} />
            )}
            <div
              aria-live="polite"
              className="text-body-lg text-text-primary text-center min-h-[3em] max-w-2xl"
            >
              {state === "speaking" && captionsOn && lastAssistant(messages)}
              {state === "listening" && (interim || <span className="text-text-tertiary">Aap boliye…</span>)}
              {state === "thinking" && <span className="text-text-secondary">Soch raha hoon…</span>}
              {state === "connecting" && <span className="text-text-secondary">Phone laga raha hoon…</span>}
              {state === "ended" && <span className="text-text-secondary">Theek hai, baat karte hain.</span>}
            </div>
          </div>
        </Card>

        {/* Captions log */}
        <section className="flex flex-col gap-s3 fade-up delay-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-heading-md text-text-primary">Captions</h2>
            <button
              onClick={() => setCaptionsOn((v) => !v)}
              className="text-body-sm font-semibold text-accent-deep"
              style={{ minHeight: 44 }}
              aria-pressed={captionsOn}
            >
              {captionsOn ? "Hide" : "Show"}
            </button>
          </div>
          {captionsOn && (
            <ul
              className="flex flex-col gap-s2 max-h-64 overflow-auto pr-s2"
              role="log"
              aria-live="polite"
            >
              {messages.map((m, i) => (
                <li
                  key={i}
                  className={`rounded-card p-s3 ${m.role === "user" ? "self-end max-w-[80%]" : "self-start max-w-[85%]"}`}
                  style={{
                    background: m.role === "user"
                      ? "linear-gradient(135deg, var(--action-primary), var(--action-primary-2))"
                      : "var(--bg-surface)",
                    color: m.role === "user" ? "#fff" : "var(--text-primary)",
                    border: m.role === "user" ? "none" : "1px solid var(--border-default)",
                    boxShadow: "var(--shadow-sm)",
                  }}
                >
                  <span className={`text-caption opacity-80 mr-s2 ${m.role === "user" ? "text-white" : "text-text-tertiary"}`}>
                    {m.role === "user" ? "You" : profile.childName}
                  </span>
                  <span className="text-body-sm">{m.text}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Controls */}
        <section className="flex flex-wrap items-center justify-center gap-s3 fade-up delay-3">
          {state === "speaking" ? (
            <Button variant="secondary" onClick={interruptAi}>I want to speak</Button>
          ) : (
            <TextFallback onSubmit={submitParentTurn} disabled={state === "thinking" || state === "ended"} />
          )}
          <Button variant="danger" onClick={endCall}>End call</Button>
        </section>
      </div>
    </div>
  );
}

function lastAssistant(messages: Message[]) {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "assistant") return messages[i].text;
  }
  return "";
}

function formatElapsed(s: number) {
  const m = Math.floor(s / 60);
  const sec = (s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

function TextFallback({ onSubmit, disabled }: { onSubmit: (t: string) => void; disabled?: boolean }) {
  const [v, setV] = useState("");
  return (
    <form
      className="flex items-center gap-s2 flex-1 min-w-[260px] max-w-xl"
      onSubmit={(e) => { e.preventDefault(); if (v.trim()) { onSubmit(v.trim()); setV(""); } }}
    >
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder="Or type your reply…"
        className="flex-1 rounded-pill border border-border-default bg-bg-surface/70 backdrop-blur px-s5 text-body-md text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-action-primary"
        style={{ minHeight: 56 }}
        disabled={disabled}
        aria-label="Type your reply"
      />
      <Button type="submit" variant="primary" disabled={disabled || !v.trim()}>Send</Button>
    </form>
  );
}
