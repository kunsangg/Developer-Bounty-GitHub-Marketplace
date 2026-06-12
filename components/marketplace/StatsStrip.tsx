"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "@/lib/fetcher";

type StatsResponse = {
  totalBountyPoolUsd: number;
  issuesResolved: number;
  averagePayoutUsd: number;
  activeDevelopers: number;
};

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white px-5 py-4">
      <div className="text-xs text-text-secondary">{label}</div>
      <div className="mt-1 text-[20px] font-medium text-text-primary">
        {value}
      </div>
    </div>
  );
}

export function StatsStrip() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["stats"],
    queryFn: () => fetchJson<StatsResponse>("/api/stats"),
    staleTime: 60_000,
  });

  const fallback = isLoading ? "…" : isError ? "—" : "—";

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <StatCard
        label="Total bounty pool"
        value={
          data ? `$${data.totalBountyPoolUsd.toLocaleString()}k` : fallback
        }
      />
      <StatCard
        label="Issues resolved"
        value={data ? data.issuesResolved.toLocaleString() : fallback}
      />
      <StatCard
        label="Average payout"
        value={data ? `$${data.averagePayoutUsd.toLocaleString()}` : fallback}
      />
      <StatCard
        label="Active developers"
        value={data ? data.activeDevelopers.toLocaleString() : fallback}
      />
    </div>
  );
}

