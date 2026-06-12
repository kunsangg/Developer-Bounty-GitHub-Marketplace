"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "@/lib/fetcher";

type Company = {
  owner: string;
  repo: string;
  bounties: number;
  totalPoolUsd: number;
};

export default function CompaniesClient() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["companies"],
    queryFn: () => fetchJson<{ items: Company[] }>("/api/companies"),
  });

  return (
    <main className="container py-10">
      <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white p-8">
        <div className="text-[18px] font-medium text-text-primary">Companies</div>
        <p className="mt-2 text-sm text-text-secondary">
          Demo view aggregated from the current bounty list.
        </p>

        <div className="mt-6 overflow-hidden rounded-xl border-[0.5px] border-black/[0.08]">
          <div className="grid grid-cols-[1fr_110px_130px] bg-surface px-5 py-3 text-xs text-text-secondary">
            <div>Repository</div>
            <div className="text-right">Bounties</div>
            <div className="text-right">Pool</div>
          </div>
          <div className="divide-y divide-black/[0.08]">
            {isLoading ? (
              <div className="px-5 py-6 text-sm text-text-secondary">
                Loading companies…
              </div>
            ) : isError ? (
              <div className="px-5 py-6 text-sm text-text-secondary">
                Couldn’t load companies.
              </div>
            ) : (data?.items ?? []).length === 0 ? (
              <div className="px-5 py-6 text-sm text-text-secondary">No data.</div>
            ) : (
              (data?.items ?? []).map((c) => (
                <div
                  key={`${c.owner}/${c.repo}`}
                  className="grid grid-cols-[1fr_110px_130px] items-center px-5 py-4 text-sm"
                >
                  <Link
                    href={`/marketplace?q=${encodeURIComponent(`${c.owner}/${c.repo}`)}`}
                    className="font-medium text-text-primary hover:underline"
                  >
                    {c.owner}/{c.repo}
                  </Link>
                  <div className="text-right text-text-secondary">{c.bounties}</div>
                  <div className="text-right font-medium text-text-primary">
                    ${c.totalPoolUsd.toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

