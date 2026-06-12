import type { BountyStatus, ClaimStatus, Difficulty, IssueType } from "@prisma/client";

export type DemoUser = {
  id: string;
  username: string;
  avatarUrl?: string | null;
  totalEarned: number; // cents
  issuesSolved: number;
};

export type DemoClaim = {
  id: string;
  bountyId: string;
  userId: string;
  status: ClaimStatus;
  claimedAt: string;
  completedAt?: string | null;
};

export type DemoBounty = {
  id: string;
  githubIssueUrl: string;
  githubIssueId: number;
  repoOwner: string;
  repoName: string;
  issueNumber: number;
  issueTitle: string;
  issueBody?: string | null;
  amountUsd: number; // cents
  platformFee: number; // cents
  netPayout: number; // cents
  currency: string;
  difficulty: Difficulty;
  type: IssueType;
  language?: string | null;
  status: BountyStatus;
  postedById: string;
  createdAt: string;
  updatedAt: string;
};

export type DemoEvent = {
  id: string;
  createdAt: string;
  type: "BOUNTY_POSTED" | "BOUNTY_CLAIMED" | "BOUNTY_COMPLETED";
  message: string;
};

type Store = {
  users: DemoUser[];
  bounties: DemoBounty[];
  claims: DemoClaim[];
  events: DemoEvent[];
};

function nowIso() {
  return new Date().toISOString();
}

function cents(n: number) {
  return Math.round(n);
}

function fee15(amountCents: number) {
  return Math.round(amountCents * 0.15);
}

function cuidLike(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}${Date.now().toString(16)}`;
}

function seedStore(): Store {
  const u1: DemoUser = {
    id: "u_demo_1",
    username: "octo-dev",
    avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
    totalEarned: 0,
    issuesSolved: 0,
  };
  const u2: DemoUser = {
    id: "u_demo_2",
    username: "shipper",
    avatarUrl: "https://avatars.githubusercontent.com/u/9919?v=4",
    totalEarned: cents(125_00),
    issuesSolved: 2,
  };

  const postedById = u1.id;
  const base: Omit<DemoBounty, "id" | "createdAt" | "updatedAt" | "platformFee" | "netPayout">[] = [
    {
      githubIssueUrl: "https://github.com/vercel/next.js/issues/1",
      githubIssueId: 10001,
      repoOwner: "vercel",
      repoName: "next.js",
      issueNumber: 1,
      issueTitle: "Improve routing edge cases in App Router",
      issueBody: "Demo issue body.",
      amountUsd: cents(500_00),
      currency: "USD",
      difficulty: "MEDIUM",
      type: "FEATURE",
      language: "TypeScript",
      status: "OPEN",
      postedById,
    },
    {
      githubIssueUrl: "https://github.com/facebook/react/issues/2",
      githubIssueId: 10002,
      repoOwner: "facebook",
      repoName: "react",
      issueNumber: 2,
      issueTitle: "Fix hydration warning on nested suspense",
      issueBody: "Demo issue body.",
      amountUsd: cents(350_00),
      currency: "USD",
      difficulty: "EASY",
      type: "BUG",
      language: "JavaScript",
      status: "CLAIMED",
      postedById,
    },
    {
      githubIssueUrl: "https://github.com/tailwindlabs/tailwindcss/issues/3",
      githubIssueId: 10003,
      repoOwner: "tailwindlabs",
      repoName: "tailwindcss",
      issueNumber: 3,
      issueTitle: "Performance regression in JIT scanner",
      issueBody: "Demo issue body.",
      amountUsd: cents(900_00),
      currency: "USD",
      difficulty: "HARD",
      type: "PERFORMANCE",
      language: "TypeScript",
      status: "COMPLETED",
      postedById,
    },
  ];

  const bounties: DemoBounty[] = base.map((b, idx) => {
    const createdAt = new Date(Date.now() - idx * 86_400_000).toISOString();
    const platformFee = fee15(b.amountUsd);
    const netPayout = b.amountUsd - platformFee;
    return {
      id: `b_demo_${idx + 1}`,
      ...b,
      platformFee,
      netPayout,
      createdAt,
      updatedAt: createdAt,
    };
  });

  const claims: DemoClaim[] = [
    {
      id: "c_demo_1",
      bountyId: "b_demo_2",
      userId: u2.id,
      status: "IN_PROGRESS",
      claimedAt: nowIso(),
    },
    {
      id: "c_demo_2",
      bountyId: "b_demo_3",
      userId: u2.id,
      status: "PAID",
      claimedAt: nowIso(),
      completedAt: nowIso(),
    },
  ];

  const events: DemoEvent[] = [
    {
      id: "e_demo_1",
      createdAt: nowIso(),
      type: "BOUNTY_POSTED",
      message: "New bounty posted in vercel/next.js",
    },
    {
      id: "e_demo_2",
      createdAt: nowIso(),
      type: "BOUNTY_CLAIMED",
      message: "shipper claimed facebook/react #2",
    },
  ];

  return { users: [u1, u2], bounties, claims, events };
}

function getGlobalStore(): Store {
  const g = globalThis as unknown as { __devbountyDemoStore?: Store };
  if (!g.__devbountyDemoStore) g.__devbountyDemoStore = seedStore();
  return g.__devbountyDemoStore;
}

export const demoStore = {
  get(): Store {
    return getGlobalStore();
  },
  listBounties(params: { status?: BountyStatus | "ALL"; q?: string }) {
    const { bounties } = getGlobalStore();
    const { status, q } = params;
    const qn = q?.trim().toLowerCase();
    return bounties
      .filter((b) => (status && status !== "ALL" ? b.status === status : true))
      .filter((b) => {
        if (!qn) return true;
        return (
          b.issueTitle.toLowerCase().includes(qn) ||
          b.repoOwner.toLowerCase().includes(qn) ||
          b.repoName.toLowerCase().includes(qn)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  getBounty(id: string) {
    return getGlobalStore().bounties.find((b) => b.id === id) ?? null;
  },
  getClaimForBounty(bountyId: string) {
    return getGlobalStore().claims.find((c) => c.bountyId === bountyId) ?? null;
  },
  postBounty(input: {
    githubIssueUrl: string;
    repoOwner: string;
    repoName: string;
    issueNumber: number;
    issueTitle: string;
    issueBody?: string | null;
    amountUsd: number;
    difficulty: Difficulty;
    type: IssueType;
    language?: string | null;
    postedById: string;
  }) {
    const store = getGlobalStore();
    const id = cuidLike("b");
    const platformFee = fee15(input.amountUsd);
    const netPayout = input.amountUsd - platformFee;
    const createdAt = nowIso();
    const bounty: DemoBounty = {
      id,
      githubIssueUrl: input.githubIssueUrl,
      githubIssueId: Math.floor(Math.random() * 1_000_000),
      repoOwner: input.repoOwner,
      repoName: input.repoName,
      issueNumber: input.issueNumber,
      issueTitle: input.issueTitle,
      issueBody: input.issueBody ?? null,
      amountUsd: input.amountUsd,
      platformFee,
      netPayout,
      currency: "USD",
      difficulty: input.difficulty,
      type: input.type,
      language: input.language ?? null,
      status: "OPEN",
      postedById: input.postedById,
      createdAt,
      updatedAt: createdAt,
    };
    store.bounties.unshift(bounty);
    store.events.unshift({
      id: cuidLike("e"),
      createdAt,
      type: "BOUNTY_POSTED",
      message: `New bounty posted in ${bounty.repoOwner}/${bounty.repoName} #${bounty.issueNumber}`,
    });
    return bounty;
  },
  claimBounty(bountyId: string, userId: string) {
    const store = getGlobalStore();
    const bounty = store.bounties.find((b) => b.id === bountyId);
    if (!bounty) return { ok: false as const, error: "NOT_FOUND" as const };
    if (bounty.status !== "OPEN") return { ok: false as const, error: "NOT_OPEN" as const };

    const claim: DemoClaim = {
      id: cuidLike("c"),
      bountyId,
      userId,
      status: "IN_PROGRESS",
      claimedAt: nowIso(),
    };
    store.claims.unshift(claim);
    bounty.status = "CLAIMED";
    bounty.updatedAt = nowIso();

    const user = store.users.find((u) => u.id === userId);
    store.events.unshift({
      id: cuidLike("e"),
      createdAt: nowIso(),
      type: "BOUNTY_CLAIMED",
      message: `${user?.username ?? "Someone"} claimed ${bounty.repoOwner}/${bounty.repoName} #${bounty.issueNumber}`,
    });

    return { ok: true as const, claim };
  },
  listEvents(limit = 20) {
    return getGlobalStore().events.slice(0, limit);
  },
  leaderboard() {
    const store = getGlobalStore();
    return store.users
      .slice()
      .sort((a, b) => b.totalEarned - a.totalEarned)
      .map((u) => ({
        id: u.id,
        username: u.username,
        avatarUrl: u.avatarUrl ?? null,
        totalEarnedUsd: Math.round(u.totalEarned / 100),
        issuesSolved: u.issuesSolved,
      }));
  },
  companies() {
    const store = getGlobalStore();
    const map = new Map<string, { owner: string; repo: string; bounties: number; totalPoolCents: number }>();
    for (const b of store.bounties) {
      const key = `${b.repoOwner}/${b.repoName}`;
      const existing = map.get(key) ?? {
        owner: b.repoOwner,
        repo: b.repoName,
        bounties: 0,
        totalPoolCents: 0,
      };
      existing.bounties += 1;
      existing.totalPoolCents += b.amountUsd;
      map.set(key, existing);
    }
    return Array.from(map.values())
      .sort((a, b) => b.totalPoolCents - a.totalPoolCents)
      .map((x) => ({
        owner: x.owner,
        repo: x.repo,
        bounties: x.bounties,
        totalPoolUsd: Math.round(x.totalPoolCents / 100),
      }));
  },
};

