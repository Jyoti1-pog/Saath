import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  return NextResponse.json(db.getPrefs());
}

export async function PATCH(req: NextRequest) {
  const patch = await req.json();
  return NextResponse.json(db.setPrefs(patch));
}
