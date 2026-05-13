import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  return NextResponse.json(db.listRealCalls());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const rc = db.recordRealCall({
    durationMin: Number(body.durationMin) || 0,
    initiatedBy: body.initiatedBy === "parent" ? "parent" : "child",
  });
  return NextResponse.json(rc);
}
