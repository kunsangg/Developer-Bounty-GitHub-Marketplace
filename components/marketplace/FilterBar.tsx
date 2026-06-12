"use client";

import { parseAsString, useQueryState } from "nuqs";

function Pill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "text-sm px-3.5 py-1.5 rounded-lg border-[0.5px] transition-colors",
        active
          ? "bg-gray-900 text-white border-gray-900"
          : "bg-white text-gray-700 border-black/20 hover:bg-gray-50",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

export function FilterBar() {
  const [status, setStatus] = useQueryState(
    "status",
    parseAsString.withDefault("open"),
  );
  const [q, setQ] = useQueryState("q", parseAsString.withDefault(""));

  return (
    <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white px-5 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-2">
        <Pill
          label="Open"
          active={status === "open"}
          onClick={() => setStatus("open")}
        />
        <Pill
          label="Claimed"
          active={status === "claimed"}
          onClick={() => setStatus("claimed")}
        />
        <Pill
          label="Completed"
          active={status === "completed"}
          onClick={() => setStatus("completed")}
        />
        <Pill
          label="All"
          active={status === "all"}
          onClick={() => setStatus("all")}
        />
      </div>

      <div className="flex items-center gap-2">
        <div className="relative w-full md:w-[340px]">
          <input
            className="w-full rounded-lg border-[0.5px] border-black/20 bg-white px-3.5 py-2 text-sm outline-none focus:border-black/40"
            placeholder="Search issues…"
            aria-label="Search issues"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

