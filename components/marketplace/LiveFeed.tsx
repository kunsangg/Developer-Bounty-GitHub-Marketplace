"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "@/lib/fetcher";

type ActivityEvent = {
  id: string;
  createdAt: string;
  type: string;
  message: string;
};

export function LiveFeed() {
  const { data } = useQuery({
    queryKey: ["activity"],
    queryFn: () => fetchJson<{ events: ActivityEvent[] }>("/api/activity"),
    refetchInterval: 2000,
  });

  return (
    <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white p-6">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-text-primary">Live feed</div>
        <div className="text-xs text-text-tertiary">Demo</div>
      </div>
      <div className="mt-3 space-y-2">
        {(data?.events ?? []).slice(0, 6).map((e) => (
          <div key={e.id} className="text-sm text-text-secondary">
            {e.message}
          </div>
        ))}
        {(data?.events ?? []).length === 0 ? (
          <div className="text-sm text-text-secondary">No activity yet.</div>
        ) : null}
      </div>
    </div>
  );
}

