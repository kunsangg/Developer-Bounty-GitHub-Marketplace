import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { demoStore } from "@/lib/demoStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ClaimSchema = z.object({
  userId: z.string().min(1),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const body = await req.json().catch(() => null);
  const parsed = ClaimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const bounty = await prisma.bounty.findUnique({
      where: { id: params.id },
      select: { id: true, status: true },
    });
    if (!bounty) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (bounty.status !== "OPEN") {
      return NextResponse.json({ error: "Bounty not open" }, { status: 409 });
    }

    const claim = await prisma.claim.create({
      data: {
        bountyId: params.id,
        userId: parsed.data.userId,
        status: "IN_PROGRESS",
      },
    });

    await prisma.bounty.update({
      where: { id: params.id },
      data: { status: "CLAIMED" },
    });

    return NextResponse.json(claim, { status: 201 });
  } catch {
    const res = demoStore.claimBounty(params.id, parsed.data.userId);
    if (!res.ok) {
      return NextResponse.json(
        { error: res.error === "NOT_FOUND" ? "Not found" : "Bounty not open" },
        { status: res.error === "NOT_FOUND" ? 404 : 409 },
      );
    }
    return NextResponse.json({ ...res.claim, demoMode: true }, { status: 201 });
  }
}

