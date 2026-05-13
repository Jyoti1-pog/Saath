import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const within = Number(url.searchParams.get("within") ?? "60");
  return NextResponse.json(db.upcomingFestivals(within));
}
