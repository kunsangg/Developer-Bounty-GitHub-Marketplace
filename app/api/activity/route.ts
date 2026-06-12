import { NextResponse } from "next/server";
import { demoStore } from "@/lib/demoStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ events: demoStore.listEvents(20), demoMode: true });
}

