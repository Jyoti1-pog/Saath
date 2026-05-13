import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  return NextResponse.json(db.listFamily());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (body.action === "setPrimary" && body.id) {
    return NextResponse.json(db.setPrimaryFamily(body.id));
  }
  if (body.action === "remove" && body.id) {
    return NextResponse.json(db.removeFamily(body.id));
  }
  if (body.action === "upsert" && body.member) {
    return NextResponse.json(db.upsertFamily(body.member));
  }
  return NextResponse.json({ error: "bad action" }, { status: 400 });
}
