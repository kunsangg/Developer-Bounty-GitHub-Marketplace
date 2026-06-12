import { prisma } from "../lib/prisma";

async function main() {
  const company = await prisma.user.upsert({
    where: { githubId: "company-demo" },
    update: {},
    create: {
      githubId: "company-demo",
      username: "acme",
      avatarUrl: "https://avatars.githubusercontent.com/u/6154726?s=96&v=4",
    },
  });

  const dev = await prisma.user.upsert({
    where: { githubId: "dev-demo" },
    update: {},
    create: {
      githubId: "dev-demo",
      username: "octo-dev",
      avatarUrl: "https://avatars.githubusercontent.com/u/583231?s=96&v=4",
    },
  });

  const samples = [
    {
      githubIssueUrl: "https://github.com/vercel/next.js/issues/45561",
      githubIssueId: 45561,
      repoOwner: "vercel",
      repoName: "next.js",
      issueNumber: 45561,
      issueTitle: "Improve build output performance for large route trees",
      issueBody: "Optimize compilation output pipeline and reduce redundant work.",
      amountUsd: 2500 * 100,
      difficulty: "HARD" as const,
      type: "PERFORMANCE" as const,
      language: "TypeScript",
      status: "OPEN" as const,
    },
    {
      githubIssueUrl: "https://github.com/facebook/react/issues/27792",
      githubIssueId: 27792,
      repoOwner: "facebook",
      repoName: "react",
      issueNumber: 27792,
      issueTitle: "Warn when hooks dependencies are likely stale in concurrent mode",
      issueBody: "Highlight likely stale dependencies, especially for concurrent transitions.",
      amountUsd: 500 * 100,
      difficulty: "MEDIUM" as const,
      type: "DX" as const,
      language: "React",
      status: "OPEN" as const,
    },
    {
      githubIssueUrl: "https://github.com/microsoft/vscode/issues/205232",
      githubIssueId: 205232,
      repoOwner: "microsoft",
      repoName: "vscode",
      issueNumber: 205232,
      issueTitle: "Editor command palette latency under heavy extension installs",
      issueBody: "Reduce time to first command palette response.",
      amountUsd: 1000 * 100,
      difficulty: "HARD" as const,
      type: "PERFORMANCE" as const,
      language: "TypeScript",
      status: "OPEN" as const,
    },
    {
      githubIssueUrl: "https://github.com/python/cpython/issues/106725",
      githubIssueId: 106725,
      repoOwner: "python",
      repoName: "cpython",
      issueNumber: 106725,
      issueTitle: "Add structured logging hooks to asyncio task lifecycle",
      issueBody: "Expose lifecycle events in asyncio.",
      amountUsd: 50 * 100,
      difficulty: "EASY" as const,
      type: "FEATURE" as const,
      language: "Python",
      status: "CLAIMED" as const,
    },
    {
      githubIssueUrl: "https://github.com/rust-lang/rust/issues/110815",
      githubIssueId: 110815,
      repoOwner: "rust-lang",
      repoName: "rust",
      issueNumber: 110815,
      issueTitle: "Improve lifetime error messages for higher-ranked trait bounds",
      issueBody: "Make borrow checker diagnostics more actionable.",
      amountUsd: 100 * 100,
      difficulty: "MEDIUM" as const,
      type: "DX" as const,
      language: "Rust",
      status: "OPEN" as const,
    },
    {
      githubIssueUrl: "https://github.com/nodejs/node/issues/49644",
      githubIssueId: 49644,
      repoOwner: "nodejs",
      repoName: "node",
      issueNumber: 49644,
      issueTitle: "Stream JSON parser: better error recovery and reporting",
      issueBody: "Improve error messages with location context.",
      amountUsd: 250 * 100,
      difficulty: "MEDIUM" as const,
      type: "BUG" as const,
      language: "Go",
      status: "OPEN" as const,
    },
    {
      githubIssueUrl: "https://github.com/vercel/next.js/issues/48830",
      githubIssueId: 48830,
      repoOwner: "vercel",
      repoName: "next.js",
      issueNumber: 48830,
      issueTitle: "Reduce memory footprint during image optimization",
      issueBody: "Investigate and reduce memory peaks.",
      amountUsd: 500 * 100,
      difficulty: "MEDIUM" as const,
      type: "PERFORMANCE" as const,
      language: "TypeScript",
      status: "OPEN" as const,
    },
    {
      githubIssueUrl: "https://github.com/facebook/react/issues/23071",
      githubIssueId: 23071,
      repoOwner: "facebook",
      repoName: "react",
      issueNumber: 23071,
      issueTitle: "Docs: clarify useEffect cleanup behavior with Strict Mode",
      issueBody: "Provide clearer guidance for cleanup functions.",
      amountUsd: 100 * 100,
      difficulty: "EASY" as const,
      type: "DX" as const,
      language: "React",
      status: "OPEN" as const,
    },
  ];

  for (const s of samples) {
    const platformFee = Math.round(s.amountUsd * 0.15);
    const netPayout = s.amountUsd - platformFee;

    await prisma.bounty.upsert({
      where: { githubIssueUrl: s.githubIssueUrl },
      update: {},
      create: {
        ...s,
        platformFee,
        netPayout,
        postedById: company.id,
      },
    });
  }

  // Create one claim for the claimed sample bounty.
  const claimed = await prisma.bounty.findUnique({
    where: { githubIssueUrl: "https://github.com/python/cpython/issues/106725" },
  });
  if (claimed) {
    await prisma.claim.upsert({
      where: { bountyId: claimed.id },
      update: {},
      create: {
        bountyId: claimed.id,
        userId: dev.id,
        status: "IN_PROGRESS",
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

