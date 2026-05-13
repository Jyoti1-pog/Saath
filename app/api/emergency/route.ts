import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  return NextResponse.json(db.listEmergency());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (body.action === "add" && body.contact) {
    const c = db.addEmergency(body.contact);
    return NextResponse.json({ contact: c, all: db.listEmergency() });
  }
  if (body.action === "remove" && body.id) {
    return NextResponse.json(db.removeEmergency(body.id));
  }
  return NextResponse.json({ error: "bad action" }, { status: 400 });
}
