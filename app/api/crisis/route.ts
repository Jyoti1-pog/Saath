import { NextRequest, NextResponse } from "next/server";
import { db, classifyCrisis } from "@/lib/db";

export async function GET() {
  return NextResponse.json(db.listCrisis());
}

// Manually log a crisis (e.g. a child clicks "I'll call helpline" from the digest).
// `text` is optional — if provided we classify it; otherwise the explicit `tier` wins.
export async function POST(req: NextRequest) {
  const body = await req.json();
  const tier = body.tier ?? (body.text ? classifyCrisis(body.text) : "yellow");
  return NextResponse.json(
    db.recordCrisis({
      tier,
      source: body.source ?? "manual",
      message: body.message ?? body.text ?? "",
      actionsTaken: body.actionsTaken ?? [],
    })
  );
}
