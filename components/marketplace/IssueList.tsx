"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchJson } from "@/lib/fetcher";
import { parseAsString, useQueryState } from "nuqs";

export type BountyListItem = {
  id: string;
  issueTitle: string;
  repoOwner: string;
  repoName: string;
  issueNumber: number;
  amountUsd: number; // cents
  difficulty: "EASY" | "MEDIUM" | "HARD";
  type: "BUG" | "FEATURE" | "PERFORMANCE" | "DX";
  status: "OPEN" | "CLAIMED" | "COMPLETED" | "EXPIRED" | "CANCELLED";
  language: string | null;
};

type BountiesResponse = {
  items: BountyListItem[];
  demoMode?: boolean;
};

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md border-[0.5px] border-black/[0.10] bg-gray-50 px-2 py-0.5 text-[11px] text-gray-700">
      {children}
    </span>
  );
}

function centsToUsd(cents: number) {
  return Math.round(cents / 100);
}

function IssueCard({
  item,
  selected,
  onSelect,
}: {
  item: BountyListItem;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={[
        "w-full text-left rounded-xl border-[0.5px] px-5 py-4 transition-colors",
        selected
          ? "border-black/20 bg-gray-50"
          : "border-black/[0.08] bg-white hover:bg-gray-50",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-sm font-medium text-text-primary truncate">
            {item.issueTitle}
          </div>
          <div className="mt-1 text-xs text-text-secondary">
            {item.repoOwner}/{item.repoName} • #{item.issueNumber}
          </div>
        </div>
        <div className="shrink-0 text-sm font-medium text-text-primary">
          ${centsToUsd(item.amountUsd)}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Tag>{item.type}</Tag>
        <Tag>{item.difficulty}</Tag>
        {item.language ? <Tag>{item.language}</Tag> : null}
        <Tag>{item.status}</Tag>
      </div>
    </button>
  );
}

export function IssueList() {
  const [selectedId, setSelectedId] = useQueryState("id", parseAsString);
  const [status] = useQueryState("status", parseAsString.withDefault("open"));
  const [q] = useQueryState("q", parseAsString.withDefault(""));

  const { data, isLoading, isError } = useQuery({
    queryKey: ["bounties", status, q],
    queryFn: () =>
      fetchJson<BountiesResponse>(
        `/api/bounties?status=${encodeURIComponent(
          status === "all"
            ? "ALL"
            : status === "open"
              ? "OPEN"
              : status === "claimed"
                ? "CLAIMED"
                : status === "completed"
                  ? "COMPLETED"
                  : "ALL",
        )}&q=${encodeURIComponent(q)}`,
      ),
  });

  const items = data?.items ?? [];
  const selected = items.find((x) => x.id === selectedId) ?? null;

  return (
    <div className="space-y-3">
      {isLoading ? (
        <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white px-5 py-4 text-sm text-text-secondary">
          Loading bounties…
        </div>
      ) : isError ? (
        <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white px-5 py-4 text-sm text-text-secondary">
          Couldn’t load bounties.
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white px-5 py-4 text-sm text-text-secondary">
          No bounties found.
        </div>
      ) : (
        items.map((item) => (
          <IssueCard
            key={item.id}
            item={item}
            selected={item.id === selectedId}
            onSelect={() => {
              setSelectedId(item.id);
            }}
          />
        ))
      )}

      {selected ? null : (
        <div className="text-xs text-text-tertiary">
          Select an issue to view details.
        </div>
      )}
    </div>
  );
}

