"use client";

// Client-side hooks backed by the API. Fetch on mount, expose update().

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ChildProfile, VoicePrefs, Settings, Ritual, Conversation, Nudge, RealCall,
  FamilyMember, EmergencyContact, Memory, LonelinessSample, Festival, HealthEntry, CrisisIncident,
} from "@/lib/db";

export type {
  ChildProfile, VoicePrefs, Settings, Ritual, Conversation, Nudge, RealCall,
  FamilyMember, EmergencyContact, Memory, LonelinessSample, Festival, HealthEntry, CrisisIncident,
};

async function getJSON<T>(url: string): Promise<T> {
  const r = await fetch(url, { cache: "no-store" });
  return r.json();
}
async function patchJSON<T>(url: string, body: any): Promise<T> {
  const r = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return r.json();
}
async function postJSON<T>(url: string, body: any): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return r.json();
}

function useResource<T>(url: string, fallback: T) {
  const [data, setData] = useState<T>(fallback);
  const [loaded, setLoaded] = useState(false);
  const fetchRef = useRef(0);

  const reload = useCallback(async () => {
    const id = ++fetchRef.current;
    const next = await getJSON<T>(url);
    if (id === fetchRef.current) {
      setData(next);
      setLoaded(true);
    }
  }, [url]);

  useEffect(() => { reload(); }, [reload]);

  return { data, setData, loaded, reload };
}

// ── Profile ──────────────────────────────────────────────────
export function useChildProfile() {
  const { data: profile, setData, loaded, reload } = useResource<ChildProfile>("/api/profile", {
    childName: "Beta", parentTermForChild: "Beta", motherTongue: "Hinglish", petNameForParent: "Maa",
    fillerWords: [], recurringTopics: [], scoldsAbout: "", softSpotFor: "",
    consentGiven: false, voiceFidelityTier: 1, scriptedLinesRecorded: 0,
  });
  const update = useCallback(async (patch: Partial<ChildProfile>) => {
    setData((p) => ({ ...p, ...patch }));
    const next = await patchJSON<ChildProfile>("/api/profile", patch);
    setData(next);
  }, [setData]);
  return { profile, update, loaded, reload };
}

// ── Voice prefs ──────────────────────────────────────────────
export function useVoicePrefs() {
  const { data: prefs, setData, loaded, reload } = useResource<VoicePrefs>("/api/prefs", {
    rate: 0.9, volume: 1, conversationCapMin: 60, wakeWordSensitivity: 0.6,
  });
  const update = useCallback(async (patch: Partial<VoicePrefs>) => {
    setData((p) => ({ ...p, ...patch }));
    const next = await patchJSON<VoicePrefs>("/api/prefs", patch);
    setData(next);
  }, [setData]);
  return { prefs, update, loaded, reload };
}

// ── Settings (notifications, accessibility, language) ────────
export function useSettings() {
  const { data: settings, setData, loaded, reload } = useResource<Settings>("/api/settings", {
    notifyMorning: true, notifyMed: true, notifyBedtime: true, festivalReminders: true,
    quietStart: "22:00", quietEnd: "07:00",
    reducedMotion: false, captionsDefault: true, hearingAid: false, hapticOn: true,
    language: "hi-IN",
  });
  const update = useCallback(async (patch: Partial<Settings>) => {
    setData((p) => ({ ...p, ...patch }));
    const next = await patchJSON<Settings>("/api/settings", patch);
    setData(next);
  }, [setData]);
  return { settings, update, loaded, reload };
}

// ── Rituals ──────────────────────────────────────────────────
export function useRituals() {
  const { data: rituals, setData, loaded, reload } = useResource<Ritual[]>("/api/rituals", []);
  const toggle = useCallback(async (id: string) => {
    setData((rs) => rs.map((r) => (r.id === id ? { ...r, done: !r.done } : r)));
    const next = await postJSON<Ritual[]>("/api/rituals", { id });
    setData(next);
  }, [setData]);
  return { rituals, toggle, loaded, reload };
}

// ── Family ───────────────────────────────────────────────────
export function useFamily() {
  const { data: family, setData, loaded, reload } = useResource<FamilyMember[]>("/api/family", []);
  const setPrimary = useCallback(async (id: string) => {
    setData((rs) => rs.map((m) => ({ ...m, isPrimary: m.id === id })));
    const next = await postJSON<FamilyMember[]>("/api/family", { action: "setPrimary", id });
    setData(next);
  }, [setData]);
  const remove = useCallback(async (id: string) => {
    setData((rs) => rs.filter((m) => m.id !== id));
    const next = await postJSON<FamilyMember[]>("/api/family", { action: "remove", id });
    setData(next);
  }, [setData]);
  const upsert = useCallback(async (member: Partial<FamilyMember>) => {
    const created = await postJSON<FamilyMember>("/api/family", { action: "upsert", member });
    await reload();
    return created;
  }, [reload]);
  return { family, setPrimary, remove, upsert, loaded, reload };
}

// ── Emergency contacts ───────────────────────────────────────
export function useEmergency() {
  const { data: contacts, setData, loaded, reload } = useResource<EmergencyContact[]>("/api/emergency", []);
  const add = useCallback(async (contact: Omit<EmergencyContact, "id" | "order">) => {
    const r = await postJSON<{ contact: EmergencyContact; all: EmergencyContact[] }>("/api/emergency", { action: "add", contact });
    setData(r.all);
    return r.contact;
  }, [setData]);
  const remove = useCallback(async (id: string) => {
    setData((cs) => cs.filter((c) => c.id !== id));
    const next = await postJSON<EmergencyContact[]>("/api/emergency", { action: "remove", id });
    setData(next);
  }, [setData]);
  return { contacts, add, remove, loaded, reload };
}

// ── Memories ─────────────────────────────────────────────────
export function useMemoryOfDay() {
  const { data, loaded, reload } = useResource<Memory | null>("/api/memories?today=1", null);
  return { memory: data, loaded, reload };
}

// ── Loneliness ───────────────────────────────────────────────
export function useLoneliness(days = 7) {
  const { data, loaded, reload, setData } = useResource<LonelinessSample[]>(`/api/loneliness?days=${days}`, []);
  const record = useCallback(async (score: number) => {
    const sample = await postJSON<LonelinessSample>("/api/loneliness", { score });
    setData((rs) => [...rs, sample]);
    return sample;
  }, [setData]);
  return { samples: data, record, loaded, reload };
}

// ── Festivals ────────────────────────────────────────────────
export function useFestivals(within = 60) {
  const { data, loaded, reload } = useResource<Festival[]>(`/api/festivals?within=${within}`, []);
  return { festivals: data, loaded, reload };
}

// ── Health log ───────────────────────────────────────────────
export function useHealthLog() {
  const { data, setData, loaded, reload } = useResource<HealthEntry[]>("/api/health", []);
  const add = useCallback(async (entry: Omit<HealthEntry, "id" | "ts">) => {
    const r = await postJSON<HealthEntry>("/api/health", entry);
    setData((es) => [r, ...es]);
    return r;
  }, [setData]);
  return { entries: data, add, loaded, reload };
}

// ── Crisis incidents ─────────────────────────────────────────
export function useCrisis() {
  const { data, loaded, reload } = useResource<CrisisIncident[]>("/api/crisis", []);
  return { incidents: data, loaded, reload };
}

// ── Digest ───────────────────────────────────────────────────
export interface Digest {
  weekStartMs: number;
  weekEndMs: number;
  aiMinutes: number;
  aiHours: string;
  realMinutes: number;
  ratio: number | null;
  ratioBreached: boolean;
  peakCrisisTier: "green" | "yellow" | "amber" | "red";
  moodCounts: Record<string, number>;
  topics: string[];
  nudges: string[];
  conversations: Array<{
    id: string;
    startedAt: number;
    durationMin: number;
    mood: Conversation["mood"];
    topics: string[];
    summary: string;
    peakCrisisTier: "green" | "yellow" | "amber" | "red";
  }>;
}

export function useDigest() {
  const { data, loaded, reload } = useResource<Digest | null>("/api/digest", null);
  return { digest: data, loaded, reload };
}

// ── Imperative API ───────────────────────────────────────────
export const api = {
  startConversation: () => postJSON<Conversation>("/api/conversations", { action: "start" }),
  endConversation: (id: string) => postJSON<Conversation>("/api/conversations", { action: "end", id }),
  nudge: (kind: Nudge["kind"], message: string) =>
    postJSON<{ ok: true; nudge: Nudge; dispatched: string }>("/api/nudge", { kind, message }),
  logRealCall: (durationMin: number, initiatedBy: "parent" | "child") =>
    postJSON<RealCall>("/api/calls/real", { durationMin, initiatedBy }),
  chat: (history: { role: "user" | "assistant"; text: string }[], conversationId?: string) =>
    postJSON<{ reply: string; crisisTier: "green" | "yellow" | "amber" | "red"; mode: string; recallUsed: number }>("/api/chat", {
      history, conversationId,
    }),
  recordLoneliness: (score: number) => postJSON<LonelinessSample>("/api/loneliness", { score }),
  logCrisis: (input: { tier?: "yellow" | "amber" | "red"; text?: string; message?: string; source?: "chat" | "manual"; actionsTaken?: { action: string; ts: number }[] }) =>
    postJSON<CrisisIncident>("/api/crisis", input),
};
