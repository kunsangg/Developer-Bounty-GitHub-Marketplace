"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "@/lib/fetcher";

type Leader = {
  id: string;
  username: string;
  avatarUrl: string | null;
  totalEarnedUsd: number;
  issuesSolved: number;
};

export default function LeaderboardClient() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: () => fetchJson<{ items: Leader[] }>("/api/leaderboard"),
  });

  return (
    <main className="container py-10">
      <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white p-8">
        <div className="text-[18px] font-medium text-text-primary">
          Leaderboard
        </div>
        <p className="mt-2 text-sm text-text-secondary">
          Demo ranking based on seeded users.
        </p>

        <div className="mt-6 overflow-hidden rounded-xl border-[0.5px] border-black/[0.08]">
          <div className="grid grid-cols-[40px_1fr_120px_120px] bg-surface px-5 py-3 text-xs text-text-secondary">
            <div>#</div>
            <div>Developer</div>
            <div className="text-right">Earned</div>
            <div className="text-right">Solved</div>
          </div>
          <div className="divide-y divide-black/[0.08]">
            {isLoading ? (
              <div className="px-5 py-6 text-sm text-text-secondary">
                Loading leaderboard…
              </div>
            ) : isError ? (
              <div className="px-5 py-6 text-sm text-text-secondary">
                Couldn’t load leaderboard.
              </div>
            ) : (data?.items ?? []).length === 0 ? (
              <div className="px-5 py-6 text-sm text-text-secondary">
                No data.
              </div>
            ) : (
              (data?.items ?? []).map((u, idx) => (
                <div
                  key={u.id}
                  className="grid grid-cols-[40px_1fr_120px_120px] items-center px-5 py-4 text-sm"
                >
                  <div className="text-text-secondary">{idx + 1}</div>
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={u.avatarUrl ?? ""}
                      alt={u.username}
                      className="h-8 w-8 rounded-full border-[0.5px] border-black/[0.08] object-cover"
                    />
                    <div className="font-medium text-text-primary">
                      {u.username}
                    </div>
                  </div>
                  <div className="text-right font-medium text-text-primary">
                    ${u.totalEarnedUsd.toLocaleString()}
                  </div>
                  <div className="text-right text-text-secondary">
                    {u.issuesSolved.toLocaleString()}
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

