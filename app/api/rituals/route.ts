import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  return NextResponse.json(db.getRituals());
}

export async function POST(req: NextRequest) {
  const { id } = await req.json();
  return NextResponse.json(db.toggleRitual(id));
}
