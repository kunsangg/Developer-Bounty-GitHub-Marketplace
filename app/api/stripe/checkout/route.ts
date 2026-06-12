import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  return NextResponse.json(
    { error: "Not implemented", message: "Stripe checkout route pending." },
    { status: 501 },
  );
}

