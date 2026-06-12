import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function formatCentsToUsd(cents: number): number {
  return Math.round(cents / 100);
}

export async function GET() {
  const [poolAgg, completedCount, avgAgg, activeDevelopers] = await Promise.all([
    prisma.bounty.aggregate({
      _sum: { amountUsd: true },
      where: { status: { in: ["OPEN", "CLAIMED"] } },
    }),
    prisma.bounty.count({ where: { status: "COMPLETED" } }),
    prisma.bounty.aggregate({ _avg: { amountUsd: true } }),
    prisma.user.count(),
  ]);

  const totalBountyPool = poolAgg._sum.amountUsd ?? 0;
  const averagePayout = Math.round((avgAgg._avg.amountUsd ?? 0) / 100);

  return NextResponse.json({
    totalBountyPoolUsd: formatCentsToUsd(totalBountyPool),
    issuesResolved: completedCount,
    averagePayoutUsd: averagePayout,
    activeDevelopers,
  });
}

