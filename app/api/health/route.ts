import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const limit = Number(url.searchParams.get("limit") ?? "20");
  return NextResponse.json(db.listHealth(limit));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  return NextResponse.json(db.addHealth(body));
}
