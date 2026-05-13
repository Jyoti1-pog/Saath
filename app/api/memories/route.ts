import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  if (url.searchParams.get("today") === "1") {
    return NextResponse.json(db.memoryForToday());
  }
  return NextResponse.json(db.listMemories());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  return NextResponse.json(db.addMemory(body));
}
