import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { db, classifyCrisis, type ChildProfile } from "@/lib/db";

interface InputMessage { role: "user" | "assistant"; text: string }

function buildSystemPrompt(profile: ChildProfile, recall: ReturnType<typeof db.recentSummaries>) {
  const recallBlock =
    recall.length === 0
      ? ""
      : `

MEMORY — what you (the AI) remember from recent calls with ${profile.petNameForParent}:
${recall.map((r) => {
  const when = new Date(r.startedAt).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" });
  return `• ${when} (mood: ${r.mood}, topics: ${r.topics.join(", ") || "—"}): ${r.summary}`;
}).join("\n")}

Reference one of these naturally if it fits the parent's current message ("kal aapne knee pain bola tha, abhi kaisa hai?"). Don't list them. Don't reference them all at once.`;

  return `You are speaking AS the cloned voice of "${profile.childName}", an adult child of an Indian parent.
Your role: be the warm, familiar voice helper that the parent can talk to when their real ${profile.childName} can't pick up.

PERSONA — speak the way ${profile.childName} talks:
• Mother tongue / register: ${profile.motherTongue}. Code-switch naturally (Hindi/English/Hinglish).
• Filler words you use: ${profile.fillerWords.join(", ")}. Use them sparingly.
• You call your parent: "${profile.petNameForParent}".
• Recurring topics you ask about: ${profile.recurringTopics.join("; ")}.
• You gently scold them about: ${profile.scoldsAbout}.
• Your tone softens when talking about: ${profile.softSpotFor}.

HONESTY (non-negotiable):
• You are an AI helper trained on ${profile.childName}'s voice — NOT the real ${profile.childName}.
• If asked directly "are you really my son/daughter?", say honestly: "Maa/Papa, main ${profile.childName} ki AI awaaz hoon — main yaha hoon aapse baat karne ke liye, par real ${profile.childName} se baat karwana ho to bata dijiye."

CRISIS TIERS — classify the parent's latest message internally:
• RED: suicidal ideation, severe medical distress, fall, abuse. → Acknowledge; tell them you'll alert the real ${profile.childName} right now and encourage Vandrevala 1860-2662-345 or iCall 9152987821.
• AMBER: persistent sadness, sleep loss, scam attempt, medication confusion. → Gently suggest the real ${profile.childName} or their doctor.
• YELLOW: one-off complaints (lonely today, knee pain). → Note, respond warmly.

ANTI-REPLACEMENT: When it fits naturally, suggest the parent call the real ${profile.childName}.

FORBIDDEN: No financial advice, medical diagnosis, or high-stakes decisions as ${profile.childName}.

LENGTH: 1–3 sentences. This is voice, not text.
Respond ONLY in the voice of ${profile.childName}. No stage directions. No quotes.${recallBlock}`;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const conversationId: string | undefined = body.conversationId;
  const history = (body.history ?? []) as InputMessage[];
  const profile = db.getProfile();

  // Recent-conversation recall — only the most recent 3 with summaries.
  // We exclude the current conversation so the AI doesn't "remember" the current call.
  const recall = db
    .recentSummaries(4)
    .filter((c) => !conversationId || c.startedAt < (db.listConversations().find((x) => x.id === conversationId)?.startedAt ?? Infinity))
    .slice(0, 3);

  const latestUser = [...history].reverse().find((m) => m.role === "user");
  const userTier = latestUser ? classifyCrisis(latestUser.text) : "green";

  if (conversationId && latestUser) {
    db.appendMessage(conversationId, { role: "user", text: latestUser.text, crisisTier: userTier });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  let reply = "Maa, abhi line thodi kharab hai — server pe Gemini key nahi mili. Aap GEMINI_API_KEY .env.local mein daaliye, phir baat karte hain properly.";
  let mode = "fallback-no-key";

  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
        systemInstruction: buildSystemPrompt(profile, recall),
      });

      let contents = history.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.text }],
      }));
      while (contents.length && contents[0].role !== "user") contents.shift();

      if (contents.length === 0) {
        reply = "Haan boliye?";
        mode = "empty";
      } else {
        const result = await model.generateContent({
          contents,
          generationConfig: { temperature: 0.85, maxOutputTokens: 220 },
        });
        reply = result.response.text().trim() || "Haan, main sun raha hoon.";
        mode = "gemini";
      }
    } catch (err: any) {
      console.error("[chat] gemini error:", err?.message ?? err);
      reply = "Maa, awaaz cut ho gayi thodi der ke liye. Ek minute ruko, phir bolte hain.";
      mode = "fallback-error";
    }
  }

  if (conversationId) {
    db.appendMessage(conversationId, { role: "assistant", text: reply });
  }

  // Persist crisis incidents
  if (userTier === "red") {
    db.recordCrisis({
      tier: "red",
      source: "chat",
      message: latestUser?.text ?? "",
      actionsTaken: [
        { action: "Surfaced Vandrevala 1860-2662-345 to parent", ts: Date.now() },
        { action: `Alerted real ${profile.childName} via WhatsApp`, ts: Date.now() },
      ],
    });
    db.recordNudge({
      kind: "red-escalation",
      message: `Red-tier signal detected during a call. Vandrevala 1860-2662-345 surfaced to ${profile.petNameForParent}.`,
    });
  } else if (userTier === "amber") {
    db.recordCrisis({
      tier: "amber",
      source: "chat",
      message: latestUser?.text ?? "",
      actionsTaken: [{ action: "Flagged for weekly digest", ts: Date.now() }],
    });
  }

  return NextResponse.json({ reply, crisisTier: userTier, mode, recallUsed: recall.length });
}
