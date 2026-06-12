"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { parseAsString, useQueryState } from "nuqs";
import { fetchJson } from "@/lib/fetcher";

type BountyDetail = {
  id: string;
  issueTitle: string;
  repoOwner: string;
  repoName: string;
  issueNumber: number;
  issueBody: string | null;
  amountUsd: number;
  netPayout: number;
  platformFee: number;
  difficulty: string;
  type: string;
  language: string | null;
  status: string;
  githubIssueUrl: string;
  claim?: { id: string; userId: string; status: string } | null;
};

export function DetailPanel() {
  const [selectedId] = useQueryState("id", parseAsString);
  const qc = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["bounty", selectedId],
    queryFn: () => fetchJson<BountyDetail>(`/api/bounties/${selectedId}`),
    enabled: !!selectedId,
  });

  const claimMutation = useMutation({
    mutationFn: async () => {
      // demo user id (until auth + real user wiring)
      return fetchJson(`/api/bounties/${selectedId}/claim`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ userId: "u_demo_2" }),
      });
    },
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["bounties"] }),
        qc.invalidateQueries({ queryKey: ["bounty", selectedId] }),
        qc.invalidateQueries({ queryKey: ["activity"] }),
      ]);
    },
  });

  if (!selectedId) {
    return (
      <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white p-6">
        <div className="text-sm font-medium text-text-primary">Details</div>
        <div className="mt-2 text-sm text-text-secondary">
          Select a bounty from the list.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-sm font-medium text-text-primary">
            {isLoading ? "Loading…" : isError ? "Couldn’t load bounty" : data?.issueTitle}
          </div>
          <div className="mt-1 text-xs text-text-secondary">
            {data ? (
              <>
                {data.repoOwner}/{data.repoName} • #{data.issueNumber}
              </>
            ) : (
              <span className="font-mono">{selectedId}</span>
            )}
          </div>
        </div>
        <Link
          href={`/bounty/${selectedId}`}
          className="text-xs text-gray-700 hover:text-gray-900"
        >
          Open
        </Link>
      </div>

      <div className="mt-4 rounded-lg border-[0.5px] border-black/[0.08] bg-surface px-4 py-3 text-sm text-text-secondary">
        {data?.issueBody ?? "No description provided."}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-lg border-[0.5px] border-black/[0.08] px-4 py-3">
          <div className="text-xs text-text-secondary">Bounty</div>
          <div className="mt-1 text-sm font-medium text-text-primary">
            ${data ? Math.round(data.amountUsd / 100) : "—"}
          </div>
        </div>
        <div className="rounded-lg border-[0.5px] border-black/[0.08] px-4 py-3">
          <div className="text-xs text-text-secondary">Payout</div>
          <div className="mt-1 text-sm font-medium text-text-primary">
            ${data ? Math.round(data.netPayout / 100) : "—"}
          </div>
        </div>
        <div className="rounded-lg border-[0.5px] border-black/[0.08] px-4 py-3">
          <div className="text-xs text-text-secondary">Status</div>
          <div className="mt-1 text-sm font-medium text-text-primary">
            {data?.status ?? "—"}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <a
          href={data?.githubIssueUrl}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-gray-700 hover:text-gray-900"
        >
          View on GitHub
        </a>
        <button
          type="button"
          disabled={!data || data.status !== "OPEN" || claimMutation.isPending}
          onClick={() => claimMutation.mutate()}
          className={[
            "text-sm px-4 py-2 rounded-lg",
            !data || data.status !== "OPEN" || claimMutation.isPending
              ? "bg-gray-100 text-gray-400"
              : "bg-gray-900 text-white hover:opacity-90",
          ].join(" ")}
        >
          {data?.status !== "OPEN" ? "Not available" : claimMutation.isPending ? "Claiming…" : "Claim bounty"}
        </button>
      </div>
    </div>
  );
}

