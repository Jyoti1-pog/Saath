import { NextRequest, NextResponse } from "next/server";
import { db, summarizeConversation } from "@/lib/db";

// GET — list (most recent first)
// POST { action: 'start' } — begin a new conversation, returns id
// POST { action: 'end', id, messages? } — finalise mood/topics/summary
export async function GET() {
  return NextResponse.json(db.listConversations());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (body.action === "start") {
    return NextResponse.json(db.startConversation());
  }
  if (body.action === "end") {
    const list = db.listConversations();
    const c = list.find((x) => x.id === body.id);
    if (!c) return NextResponse.json({ error: "not found" }, { status: 404 });
    const { mood, topics, summary } = summarizeConversation(c.messages);
    const updated = db.endConversation(body.id, { mood, topics, summary });
    return NextResponse.json(updated);
  }
  return NextResponse.json({ error: "bad action" }, { status: 400 });
}
