import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Weekly digest — computes from the actual conversation log + real-call log.
// This is the data the child sees every Sunday (PRD §6.4).
export async function GET() {
  const now = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const since = now - weekMs;

  const conversations = db.listConversations().filter((c) => c.startedAt >= since);
  const realCalls = db.listRealCalls().filter((c) => c.ts >= since);
  const profile = db.getProfile();

  const aiSeconds = conversations.reduce((s, c) => s + c.durationSec, 0);
  const realMin = realCalls.reduce((s, c) => s + c.durationMin, 0);
  const aiMin = Math.round(aiSeconds / 60);

  // Mood distribution
  const moodCounts: Record<string, number> = {};
  conversations.forEach((c) => (moodCounts[c.mood] = (moodCounts[c.mood] ?? 0) + 1));

  // Top topics (counted across the week, deduped) — produces "knee pain (4×)" style labels
  const topicCount: Record<string, number> = {};
  conversations.forEach((c) => c.topics.forEach((t) => (topicCount[t] = (topicCount[t] ?? 0) + 1)));
  const topics = Object.entries(topicCount)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => (v > 1 ? `${k} (${v}×)` : k));

  // Peak crisis tier across the week
  const peak = conversations.reduce<string>(
    (acc, c) => (rank(c.peakCrisisTier) > rank(acc as any) ? c.peakCrisisTier : acc),
    "green"
  );

  // 3:1 anti-replacement threshold (§10)
  const ratio = realMin > 0 ? aiMin / realMin : aiMin > 0 ? Infinity : 0;
  const ratioBreached = ratio > 3;

  // Smart nudges — simple heuristics over the topic list
  const nudges: string[] = [];
  if (topicCount["knee pain"] >= 2)
    nudges.push(`Ask ${profile.petNameForParent} about the knee — and offer to book Dr. Mehra together over the call.`);
  if (topicCount["sleep"] >= 1)
    nudges.push(`Sleep has come up. Send a voice note tonight so ${profile.petNameForParent} hears your voice before bed.`);
  if (topicCount["neighbour"] >= 1)
    nudges.push(`Mention the new neighbour by name — it'll surprise ${profile.petNameForParent} that you remembered.`);
  if (nudges.length === 0)
    nudges.push(`Send a photo from this week. ${profile.petNameForParent} has been asking what you've been up to.`);

  return NextResponse.json({
    weekStartMs: since,
    weekEndMs: now,
    aiMinutes: aiMin,
    aiHours: (aiMin / 60).toFixed(1),
    realMinutes: realMin,
    ratio: isFinite(ratio) ? Number(ratio.toFixed(1)) : null,
    ratioBreached,
    peakCrisisTier: peak,
    moodCounts,
    topics: topics.slice(0, 8),
    nudges,
    conversations: conversations.slice(0, 8).map((c) => ({
      id: c.id,
      startedAt: c.startedAt,
      durationMin: Math.round(c.durationSec / 60),
      mood: c.mood,
      topics: c.topics,
      summary: c.summary ?? "",
      peakCrisisTier: c.peakCrisisTier,
    })),
  });
}

function rank(t: string): number {
  return ({ green: 0, yellow: 1, amber: 2, red: 3 } as any)[t] ?? 0;
}
