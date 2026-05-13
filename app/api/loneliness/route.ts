import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const days = Number(url.searchParams.get("days") ?? "7");
  return NextResponse.json(db.listLoneliness(days));
}

export async function POST(req: NextRequest) {
  const { score } = await req.json();
  const n = Number(score);
  if (!Number.isFinite(n) || n < 0 || n > 10) {
    return NextResponse.json({ error: "score must be 0..10" }, { status: 400 });
  }
  return NextResponse.json(db.recordLoneliness(n));
}
