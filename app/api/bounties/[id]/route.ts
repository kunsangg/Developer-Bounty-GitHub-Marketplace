import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { demoStore } from "@/lib/demoStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PatchSchema = z.object({
  status: z.enum(["OPEN", "CLAIMED", "COMPLETED", "EXPIRED", "CANCELLED"]).optional(),
  expiresAt: z.coerce.date().nullable().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const bounty = await prisma.bounty.findUnique({
      where: { id: params.id },
      include: {
        postedBy: { select: { id: true, username: true, avatarUrl: true } },
        claim: {
          include: { user: { select: { id: true, username: true, avatarUrl: true } } },
        },
      },
    });

    if (!bounty) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(bounty);
  } catch {
    const bounty = demoStore.getBounty(params.id);
    if (!bounty) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const claim = demoStore.getClaimForBounty(params.id);
    return NextResponse.json({ ...bounty, claim, demoMode: true });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const body = await req.json().catch(() => null);
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const updated = await prisma.bounty.update({
      where: { id: params.id },
      data: parsed.data,
    });
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      { error: "Update failed (demo mode)", message: err instanceof Error ? err.message : "" },
      { status: 501 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await prisma.bounty.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: "Delete failed (demo mode)", message: err instanceof Error ? err.message : "" },
      { status: 501 },
    );
  }
}

