import { NextRequest, NextResponse } from "next/server";
import { db, type Nudge } from "@/lib/db";

export async function GET() {
  return NextResponse.json(db.listNudges());
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Pick<Nudge, "kind" | "message">;
  const n = db.recordNudge({ kind: body.kind, message: body.message });
  // Pretend we dispatched a WhatsApp/SMS. In production this would integrate with Twilio/MessageBird.
  return NextResponse.json({ ok: true, nudge: n, dispatched: "whatsapp" });
}
