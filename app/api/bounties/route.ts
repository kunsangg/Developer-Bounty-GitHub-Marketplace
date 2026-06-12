import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { demoStore } from "@/lib/demoStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const QuerySchema = z.object({
  status: z
    .enum(["OPEN", "CLAIMED", "COMPLETED", "EXPIRED", "CANCELLED", "ALL"])
    .optional(),
  q: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  cursor: z.string().optional(),
});

const PostSchema = z.object({
  issueUrl: z.string().url(),
  amountUsd: z.coerce.number().int().min(25).max(5000),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  type: z.enum(["BUG", "FEATURE", "PERFORMANCE", "DX"]),
});

function parseGitHubIssueUrl(url: string) {
  // https://github.com/{owner}/{repo}/issues/{number}
  const m = url.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/issues\/(\d+)(?:\/)?$/);
  if (!m) return null;
  return { owner: m[1], repo: m[2], number: Number(m[3]) };
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const parsed = QuerySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { status, q, limit = 20, cursor } = parsed.data;

  try {
    const where = {
      ...(status && status !== "ALL" ? { status } : {}),
      ...(q
        ? {
            OR: [
              { issueTitle: { contains: q, mode: "insensitive" as const } },
              { repoOwner: { contains: q, mode: "insensitive" as const } },
              { repoName: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const items = await prisma.bounty.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      select: {
        id: true,
        issueTitle: true,
        repoOwner: true,
        repoName: true,
        issueNumber: true,
        amountUsd: true,
        difficulty: true,
        type: true,
        status: true,
        language: true,
      },
    });

    const nextCursor = items.length === limit ? items[items.length - 1]?.id : null;

    return NextResponse.json({ items, nextCursor });
  } catch (err) {
    const items = demoStore.listBounties({
      status: status ? (status === "ALL" ? "ALL" : status) : "ALL",
      q,
    });
    const sliced = items.slice(0, limit);
    const nextCursor = sliced.length === limit ? sliced[sliced.length - 1]?.id : null;
    return NextResponse.json(
      {
        items: sliced,
        nextCursor,
        demoMode: true,
        dbError: err instanceof Error ? err.message : "Unknown database error",
      },
      { status: 200 },
    );
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = PostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const gh = parseGitHubIssueUrl(parsed.data.issueUrl);
  if (!gh) {
    return NextResponse.json(
      { error: "Invalid GitHub issue URL" },
      { status: 400 },
    );
  }

  // Demo mode create (until GitHub + Stripe wiring)
  const bounty = demoStore.postBounty({
    githubIssueUrl: parsed.data.issueUrl,
    repoOwner: gh.owner,
    repoName: gh.repo,
    issueNumber: gh.number,
    issueTitle: `Demo: ${gh.owner}/${gh.repo} #${gh.number}`,
    issueBody: "Demo bounty created from URL. GitHub fetch + Stripe escrow will replace this.",
    amountUsd: parsed.data.amountUsd * 100,
    difficulty: parsed.data.difficulty,
    type: parsed.data.type,
    language: "TypeScript",
    postedById: "u_demo_1",
  });

  return NextResponse.json({ bounty, demoMode: true }, { status: 201 });
}

