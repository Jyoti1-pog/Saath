import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  return NextResponse.json(db.getProfile());
}

export async function PATCH(req: NextRequest) {
  const patch = await req.json();
  const next = db.setProfile(patch);
  return NextResponse.json(next);
}
