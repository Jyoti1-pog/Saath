// Saath backend store — JSON-file persistence.
// Singleton: read once, mutate in memory, debounced write to disk.

import fs from "node:fs";
import path from "node:path";

export type CrisisTier = "green" | "yellow" | "amber" | "red";

export interface ChildProfile {
  childName: string;
  parentTermForChild: string;
  motherTongue: string;
  petNameForParent: string;
  fillerWords: string[];
  recurringTopics: string[];
  scoldsAbout: string;
  softSpotFor: string;
  consentGiven: boolean;
  voiceFidelityTier: 1 | 2 | 3;
  scriptedLinesRecorded: number;
}

export interface VoicePrefs {
  rate: number;
  volume: number;
  conversationCapMin: number;
  wakeWordSensitivity: number;
}

export interface Settings {
  notifyMorning: boolean;
  notifyMed: boolean;
  notifyBedtime: boolean;
  festivalReminders: boolean;
  quietStart: string; // "HH:MM"
  quietEnd: string;
  reducedMotion: boolean;
  captionsDefault: boolean;
  hearingAid: boolean;
  hapticOn: boolean;
  language: string; // "hi-IN" | "en-IN" | ...
}

export interface Ritual {
  id: string;
  time: string;
  title: string;
  body: string;
  done: boolean;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  ts: number;
  crisisTier?: CrisisTier;
}

export interface Conversation {
  id: string;
  startedAt: number;
  endedAt?: number;
  mood: "warm" | "calm" | "lonely" | "anxious" | "joyful";
  topics: string[];
  messages: Message[];
  durationSec: number;
  summary?: string;
  peakCrisisTier: CrisisTier;
}

export interface Nudge {
  id: string;
  ts: number;
  kind: "ask-real-call" | "voice-letter" | "amber-flag" | "red-escalation";
  message: string;
}

export interface RealCall {
  id: string;
  ts: number;
  durationMin: number;
  initiatedBy: "parent" | "child";
}

export interface FamilyMember {
  id: string;
  name: string;
  role: string;
  consent: boolean;
  fidelity: number; // 0–100
  isPrimary: boolean;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  order: number;
}

export interface Memory {
  id: string;
  occasion: string; // "Diwali, 2018"
  title: string;
  body: string;
  monthDay: string; // "MM-DD" used to surface "today's memory"
}

export interface LonelinessSample {
  id: string;
  ts: number;
  score: number; // 0–10, lower = better
}

export interface Festival {
  id: string;
  date: string; // ISO date "YYYY-MM-DD"
  name: string;
  note: string;
  isFamilyEvent: boolean;
}

export interface HealthEntry {
  id: string;
  ts: number;
  kind: "medication" | "bp" | "sugar" | "walk" | "sleep";
  value: string;
  note?: string;
}

export interface CrisisIncident {
  id: string;
  ts: number;
  tier: CrisisTier;
  source: "chat" | "manual";
  message: string;
  actionsTaken: { action: string; ts: number }[];
}

interface DB {
  profile: ChildProfile;
  prefs: VoicePrefs;
  settings: Settings;
  rituals: Ritual[];
  conversations: Conversation[];
  nudges: Nudge[];
  realCalls: RealCall[];
  family: FamilyMember[];
  emergencyContacts: EmergencyContact[];
  memories: Memory[];
  lonelinessLog: LonelinessSample[];
  festivals: Festival[];
  healthLog: HealthEntry[];
  crisisIncidents: CrisisIncident[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "saath.json");

function seed(): DB {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  // Build 7 daily loneliness samples descending from 5.8 to 3.6 (improving)
  const lonelinessLog: LonelinessSample[] = [];
  const series = [5.8, 6.2, 5.4, 5.0, 4.6, 4.2, 3.6];
  for (let i = 0; i < series.length; i++) {
    lonelinessLog.push({
      id: "l" + (now - (6 - i) * day),
      ts: now - (6 - i) * day,
      score: series[i],
    });
  }

  // Upcoming festivals (next 60 days from today)
  const today = new Date();
  const isoFrom = (d: Date) => d.toISOString().slice(0, 10);
  const inDays = (n: number) => { const d = new Date(today); d.setDate(d.getDate() + n); return d; };

  return {
    profile: {
      childName: "Beta",
      parentTermForChild: "Beta",
      motherTongue: "Hinglish",
      petNameForParent: "Maa",
      fillerWords: ["matlab", "you know", "haan"],
      recurringTopics: ["work", "weather", "weekend plans"],
      scoldsAbout: "skipping medication",
      softSpotFor: "departed grandparents",
      consentGiven: false,
      voiceFidelityTier: 1,
      scriptedLinesRecorded: 0,
    },
    prefs: { rate: 0.9, volume: 1, conversationCapMin: 60, wakeWordSensitivity: 0.6 },
    settings: {
      notifyMorning: true,
      notifyMed: true,
      notifyBedtime: true,
      festivalReminders: true,
      quietStart: "22:00",
      quietEnd: "07:00",
      reducedMotion: false,
      captionsDefault: true,
      hearingAid: false,
      hapticOn: true,
      language: "hi-IN",
    },
    rituals: [
      { id: "r1", time: "09:00", title: "Morning hello", body: "Beta called to wish good morning.", done: true },
      { id: "r2", time: "14:00", title: "Medication reminder", body: "Blood pressure tablet — after lunch.", done: false },
      { id: "r3", time: "18:30", title: "Evening chai", body: "Beta is free for a longer chat.", done: false },
      { id: "r4", time: "21:30", title: "Bedtime check-in", body: "So jaao, dawai le li?", done: false },
    ],
    conversations: [
      {
        id: "c1", startedAt: now - day, endedAt: now - day + 22 * 60 * 1000,
        mood: "warm", topics: ["the new neighbour", "knee pain (mentioned twice)", "Sunday plans"],
        messages: [], durationSec: 22 * 60,
        summary: "Maa was warm tonight. Mentioned knee pain again. Asked about your weekend plans.",
        peakCrisisTier: "yellow",
      },
      {
        id: "c2", startedAt: now - 2 * day, endedAt: now - 2 * day + 14 * 60 * 1000,
        mood: "lonely", topics: ["raining since 2 days", "didn't sleep well"],
        messages: [], durationSec: 14 * 60,
        summary: "Quieter mood. Rain has been heavy, sleep disrupted.",
        peakCrisisTier: "yellow",
      },
      {
        id: "c3", startedAt: now - 3 * day, endedAt: now - 3 * day + 31 * 60 * 1000,
        mood: "joyful", topics: ["Sharma uncle's discharge", "mango season"],
        messages: [], durationSec: 31 * 60,
        summary: "Great mood — Sharma uncle is back home. Excited about mangoes.",
        peakCrisisTier: "green",
      },
      {
        id: "c4", startedAt: now - 4 * day, endedAt: now - 4 * day + 9 * 60 * 1000,
        mood: "anxious", topics: ["pension delay", "knee pain"],
        messages: [], durationSec: 9 * 60,
        summary: "Worried about pension delay. Knee pain came up again.",
        peakCrisisTier: "amber",
      },
    ],
    nudges: [],
    realCalls: [{ id: "rc1", ts: now - 6 * day, durationMin: 11, initiatedBy: "child" }],
    family: [
      { id: "f1", name: "Rahul", role: "Son · Toronto", consent: true, fidelity: 90, isPrimary: true },
      { id: "f2", name: "Priya", role: "Daughter · Bengaluru", consent: true, fidelity: 75, isPrimary: false },
      { id: "f3", name: "Aarav", role: "Grandson · Delhi", consent: false, fidelity: 0, isPrimary: false },
    ],
    emergencyContacts: [
      { id: "e1", name: "Rahul (son)", relation: "Primary child", phone: "+91 98765 43210", order: 0 },
      { id: "e2", name: "Priya (daughter)", relation: "Secondary", phone: "+91 98123 45678", order: 1 },
      { id: "e3", name: "Dr. Mehra", relation: "Family physician", phone: "+91 11 4567 8901", order: 2 },
    ],
    memories: [
      {
        id: "m1",
        occasion: "Diwali, 2018",
        title: "Diwali, 2018 — Karol Bagh",
        body: "The year Beta flew in last-minute and surprised you. The diyas wouldn't stay lit because of the wind on the balcony. You laughed.",
        monthDay: new Date(today).toISOString().slice(5, 10),
      },
      {
        id: "m2",
        occasion: "Karva Chauth, 2017",
        title: "Karva Chauth, 2017",
        body: "Beti and you stayed up watching the moon together over video call. She had biryani waiting in Bengaluru.",
        monthDay: "10-19",
      },
      {
        id: "m3",
        occasion: "Holi, 2015",
        title: "Holi, 2015 — Lucknow",
        body: "The whole family came home. Papa stained your favourite saree purple. You said nothing for an hour, then laughed for two.",
        monthDay: "03-25",
      },
    ],
    lonelinessLog,
    festivals: [
      { id: "fs1", date: isoFrom(inDays(1)),  name: "Buddha Purnima",  note: "Maa loves this one — lit diyas.", isFamilyEvent: false },
      { id: "fs2", date: isoFrom(inDays(12)), name: "Ganga Saptami",    note: "Family used to go to Haridwar.", isFamilyEvent: true },
      { id: "fs3", date: isoFrom(inDays(24)), name: "Nirjala Ekadashi", note: "Papa's mother fasted every year.", isFamilyEvent: true },
      { id: "fs4", date: isoFrom(inDays(38)), name: "Rath Yatra",       note: "", isFamilyEvent: false },
    ],
    healthLog: [
      { id: "h1", ts: now - day - 10 * 60 * 60 * 1000, kind: "medication", value: "BP tablet", note: "Taken after breakfast" },
      { id: "h2", ts: now - day - 4  * 60 * 60 * 1000, kind: "bp", value: "138/86", note: "Slightly elevated" },
      { id: "h3", ts: now - 2 * day - 8 * 60 * 60 * 1000, kind: "walk", value: "22 min", note: "Park" },
    ],
    crisisIncidents: [],
  };
}

// Next.js dev mode hot-reloads modules — without globalThis, each route handler
// would end up with its own stale singleton. Hoisting onto globalThis fixes that.
const G = globalThis as unknown as { __saathCache?: DB | null; __saathTimer?: NodeJS.Timeout | null };
if (G.__saathCache === undefined) G.__saathCache = null;
if (G.__saathTimer === undefined) G.__saathTimer = null;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function load(): DB {
  if (G.__saathCache) return G.__saathCache;
  ensureDir();
  if (fs.existsSync(DATA_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8")) as Partial<DB>;
      const fresh = seed();
      // Backfill any missing top-level keys (forward-compatible migration)
      G.__saathCache = { ...fresh, ...parsed } as DB;
      const merged = G.__saathCache as any;
      const freshAny = fresh as any;
      for (const k of Object.keys(freshAny)) {
        if (merged[k] === undefined || merged[k] === null) merged[k] = freshAny[k];
      }
      return G.__saathCache;
    } catch {
      // fall through and reseed
    }
  }
  G.__saathCache = seed();
  flush(true);
  return G.__saathCache;
}

function flush(immediate = false) {
  const cache = G.__saathCache;
  if (!cache) return;
  if (immediate) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(cache, null, 2));
    return;
  }
  if (G.__saathTimer) clearTimeout(G.__saathTimer);
  G.__saathTimer = setTimeout(() => {
    if (G.__saathCache) fs.writeFileSync(DATA_FILE, JSON.stringify(G.__saathCache, null, 2));
  }, 250);
}

function rid(prefix: string) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export const db = {
  // ── Profile & prefs ───────────────────────────────────────
  getProfile: (): ChildProfile => load().profile,
  setProfile: (next: Partial<ChildProfile>): ChildProfile => {
    const d = load(); d.profile = { ...d.profile, ...next }; flush(); return d.profile;
  },

  getPrefs: (): VoicePrefs => load().prefs,
  setPrefs: (next: Partial<VoicePrefs>): VoicePrefs => {
    const d = load(); d.prefs = { ...d.prefs, ...next }; flush(); return d.prefs;
  },

  // ── Settings (notifications, accessibility, language) ─────
  getSettings: (): Settings => load().settings,
  setSettings: (next: Partial<Settings>): Settings => {
    const d = load(); d.settings = { ...d.settings, ...next }; flush(); return d.settings;
  },

  // ── Rituals ───────────────────────────────────────────────
  getRituals: (): Ritual[] => load().rituals,
  toggleRitual: (id: string): Ritual[] => {
    const d = load();
    d.rituals = d.rituals.map((r) => (r.id === id ? { ...r, done: !r.done } : r));
    flush();
    return d.rituals;
  },

  // ── Conversations ─────────────────────────────────────────
  listConversations: (): Conversation[] =>
    load().conversations.slice().sort((a, b) => b.startedAt - a.startedAt),

  recentSummaries: (limit = 3): { startedAt: number; mood: string; topics: string[]; summary: string }[] =>
    load().conversations
      .filter((c) => c.summary)
      .sort((a, b) => b.startedAt - a.startedAt)
      .slice(0, limit)
      .map((c) => ({ startedAt: c.startedAt, mood: c.mood, topics: c.topics, summary: c.summary ?? "" })),

  startConversation: (): Conversation => {
    const d = load();
    const c: Conversation = {
      id: rid("c"), startedAt: Date.now(), mood: "calm",
      topics: [], messages: [], durationSec: 0, peakCrisisTier: "green",
    };
    d.conversations.unshift(c);
    flush();
    return c;
  },

  appendMessage: (conversationId: string, msg: Omit<Message, "id" | "ts"> & { ts?: number }): Conversation | null => {
    const d = load();
    const c = d.conversations.find((x) => x.id === conversationId);
    if (!c) return null;
    const m: Message = {
      id: rid("m"),
      ts: msg.ts ?? Date.now(),
      role: msg.role,
      text: msg.text,
      crisisTier: msg.crisisTier,
    };
    c.messages.push(m);
    if (msg.crisisTier && rank(msg.crisisTier) > rank(c.peakCrisisTier)) c.peakCrisisTier = msg.crisisTier;
    flush();
    return c;
  },

  endConversation: (
    conversationId: string,
    info: { mood: Conversation["mood"]; topics: string[]; summary?: string }
  ): Conversation | null => {
    const d = load();
    const c = d.conversations.find((x) => x.id === conversationId);
    if (!c) return null;
    c.endedAt = Date.now();
    c.durationSec = Math.max(1, Math.round((c.endedAt - c.startedAt) / 1000));
    c.mood = info.mood;
    c.topics = info.topics;
    c.summary = info.summary;
    flush();
    return c;
  },

  // ── Nudges & real-call log ────────────────────────────────
  recordNudge: (n: Omit<Nudge, "id" | "ts">): Nudge => {
    const d = load();
    const nudge: Nudge = { id: rid("n"), ts: Date.now(), ...n };
    d.nudges.unshift(nudge);
    flush();
    return nudge;
  },
  listNudges: (): Nudge[] => load().nudges,

  recordRealCall: (call: Omit<RealCall, "id" | "ts"> & { ts?: number }): RealCall => {
    const d = load();
    const c: RealCall = { id: rid("rc"), ts: call.ts ?? Date.now(), durationMin: call.durationMin, initiatedBy: call.initiatedBy };
    d.realCalls.unshift(c);
    flush();
    return c;
  },
  listRealCalls: (): RealCall[] => load().realCalls,

  // ── Family ────────────────────────────────────────────────
  listFamily: (): FamilyMember[] => load().family,
  upsertFamily: (m: Omit<FamilyMember, "id"> & { id?: string }): FamilyMember => {
    const d = load();
    if (m.id) {
      const ex = d.family.find((x) => x.id === m.id);
      if (ex) {
        Object.assign(ex, m);
        flush();
        return ex;
      }
    }
    const created: FamilyMember = {
      id: rid("f"),
      name: m.name, role: m.role,
      consent: !!m.consent, fidelity: m.fidelity ?? 0,
      isPrimary: !!m.isPrimary,
    };
    d.family.push(created);
    flush();
    return created;
  },
  setPrimaryFamily: (id: string): FamilyMember[] => {
    const d = load();
    d.family = d.family.map((m) => ({ ...m, isPrimary: m.id === id }));
    flush();
    return d.family;
  },
  removeFamily: (id: string): FamilyMember[] => {
    const d = load();
    d.family = d.family.filter((m) => m.id !== id);
    flush();
    return d.family;
  },

  // ── Emergency contacts ────────────────────────────────────
  listEmergency: (): EmergencyContact[] =>
    load().emergencyContacts.slice().sort((a, b) => a.order - b.order),
  addEmergency: (c: Omit<EmergencyContact, "id" | "order">): EmergencyContact => {
    const d = load();
    const next: EmergencyContact = { id: rid("e"), order: d.emergencyContacts.length, ...c };
    d.emergencyContacts.push(next);
    flush();
    return next;
  },
  removeEmergency: (id: string): EmergencyContact[] => {
    const d = load();
    d.emergencyContacts = d.emergencyContacts
      .filter((c) => c.id !== id)
      .map((c, i) => ({ ...c, order: i }));
    flush();
    return d.emergencyContacts;
  },

  // ── Memories ──────────────────────────────────────────────
  listMemories: (): Memory[] => load().memories,
  memoryForToday: (): Memory | null => {
    const md = new Date().toISOString().slice(5, 10);
    const exact = load().memories.find((m) => m.monthDay === md);
    return exact ?? load().memories[0] ?? null;
  },
  addMemory: (m: Omit<Memory, "id">): Memory => {
    const d = load();
    const created: Memory = { id: rid("m"), ...m };
    d.memories.push(created);
    flush();
    return created;
  },

  // ── Loneliness log (UCLA-3-style daily self-report) ──────
  listLoneliness: (days = 7): LonelinessSample[] => {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return load().lonelinessLog.filter((s) => s.ts >= cutoff).sort((a, b) => a.ts - b.ts);
  },
  recordLoneliness: (score: number): LonelinessSample => {
    const d = load();
    const sample: LonelinessSample = { id: rid("l"), ts: Date.now(), score };
    d.lonelinessLog.push(sample);
    flush();
    return sample;
  },

  // ── Festivals ────────────────────────────────────────────
  upcomingFestivals: (within = 60): Festival[] => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + within);
    const cutISO = cutoff.toISOString().slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    return load()
      .festivals
      .filter((f) => f.date >= today && f.date <= cutISO)
      .sort((a, b) => a.date.localeCompare(b.date));
  },

  // ── Health log ────────────────────────────────────────────
  listHealth: (limit = 20): HealthEntry[] =>
    load().healthLog.slice().sort((a, b) => b.ts - a.ts).slice(0, limit),
  addHealth: (h: Omit<HealthEntry, "id" | "ts"> & { ts?: number }): HealthEntry => {
    const d = load();
    const created: HealthEntry = { id: rid("h"), ts: h.ts ?? Date.now(), kind: h.kind, value: h.value, note: h.note };
    d.healthLog.unshift(created);
    flush();
    return created;
  },

  // ── Crisis incidents ──────────────────────────────────────
  listCrisis: (): CrisisIncident[] =>
    load().crisisIncidents.slice().sort((a, b) => b.ts - a.ts),
  recordCrisis: (c: Omit<CrisisIncident, "id" | "ts" | "actionsTaken"> & { actionsTaken?: { action: string; ts: number }[] }): CrisisIncident => {
    const d = load();
    const created: CrisisIncident = {
      id: rid("ci"), ts: Date.now(), tier: c.tier, source: c.source, message: c.message,
      actionsTaken: c.actionsTaken ?? [],
    };
    d.crisisIncidents.unshift(created);
    flush();
    return created;
  },

  // ── Reset (demo / dev) ────────────────────────────────────
  reset: () => { G.__saathCache = seed(); flush(true); return G.__saathCache; },
};

function rank(t: CrisisTier): number {
  return ({ green: 0, yellow: 1, amber: 2, red: 3 } as const)[t];
}

// ── Crisis classifier (heuristic; runs alongside Gemini per PRD §12) ──
export function classifyCrisis(text: string): CrisisTier {
  const t = text.toLowerCase();
  if (/\b(suicide|kill myself|end my life|don'?t want to live|do not want to live|no point in living|want to end it|jeena nahi|marna chahta|jeene ka mann nahi|abuse|beat me|hit me)\b/.test(t)) return "red";
  if (/\b(can'?t breathe|chest pain|seizure|stroke|fell down and can'?t|fell and can'?t get up|bleed|bleeding)\b/.test(t)) return "red";
  if (/\b(can't sleep|nahi soya|haven't slept|three nights|four nights|sleep nahi)\b/.test(t)) return "amber";
  if (/\b(scam|fraud|otp|atm card|password)\b/.test(t)) return "amber";
  if (/\b(forgot medication|dawai bhool|forgot to take|missed dose)\b/.test(t)) return "amber";
  if (/\b(lonely|akela|akeli|sad|udaas|pain|dard|ache)\b/.test(t)) return "yellow";
  return "green";
}

export function summarizeConversation(messages: Message[]): {
  mood: Conversation["mood"];
  topics: string[];
  summary: string;
} {
  const userText = messages.filter((m) => m.role === "user").map((m) => m.text).join(" ").toLowerCase();
  const peak = messages.reduce<CrisisTier>(
    (acc, m) => (rank(m.crisisTier ?? "green") > rank(acc) ? m.crisisTier ?? acc : acc),
    "green"
  );

  let mood: Conversation["mood"] = "calm";
  if (peak === "red" || peak === "amber") mood = "anxious";
  else if (/\b(lonely|akela|udaas|sad|miss|yaad)\b/.test(userText)) mood = "lonely";
  else if (/\b(happy|khush|good|accha|wonderful|laughing|haha)\b/.test(userText)) mood = "joyful";
  else if (/\b(love|warm|sweet|nice|yaar)\b/.test(userText)) mood = "warm";

  const topicMap: Record<string, RegExp> = {
    "knee pain": /\b(knee|ghutna|dard)\b/,
    "medication": /\b(medic|dawa|tablet|bp|sugar)\b/,
    "sleep": /\b(sleep|neend|insomnia)\b/,
    "neighbour": /\b(neighbour|padosi|verma|sharma)\b/,
    "weather": /\b(rain|barish|hot|garmi|cold|thand)\b/,
    "festival": /\b(diwali|holi|karva|eid|christmas|festival)\b/,
    "food": /\b(khana|eaten|breakfast|dinner|lunch|food)\b/,
    "visit": /\b(visit|aaye|ghar|come home)\b/,
  };
  const topics = Object.entries(topicMap).filter(([, re]) => re.test(userText)).map(([k]) => k);

  const lastUser = messages.filter((m) => m.role === "user").slice(-1)[0]?.text;
  const summary = lastUser
    ? `Last said: "${lastUser.slice(0, 80)}${lastUser.length > 80 ? "…" : ""}".`
    : "Short call.";

  return { mood, topics: topics.length ? topics : ["general"], summary };
}
