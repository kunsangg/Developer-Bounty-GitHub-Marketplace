"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchJson } from "@/lib/fetcher";
import { useRouter } from "next/navigation";

const Schema = z.object({
  issueUrl: z.string().url(),
  amountUsd: z.number().int().min(25).max(5000),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  type: z.enum(["BUG", "FEATURE", "PERFORMANCE", "DX"]),
});

type Values = z.infer<typeof Schema>;

export function PostBountyForm() {
  const router = useRouter();
  const qc = useQueryClient();
  const form = useForm<Values>({
    resolver: zodResolver(Schema),
    defaultValues: {
      issueUrl: "https://github.com/vercel/next.js/issues/1",
      amountUsd: 250,
      difficulty: "MEDIUM",
      type: "FEATURE",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: Values) => {
      return fetchJson<{ bounty: { id: string } }>("/api/bounties", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
    },
    onSuccess: async (res) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["bounties"] }),
        qc.invalidateQueries({ queryKey: ["stats"] }),
        qc.invalidateQueries({ queryKey: ["activity"] }),
      ]);
      router.push(`/marketplace?id=${encodeURIComponent(res.bounty.id)}`);
    },
  });

  return (
    <form
      onSubmit={form.handleSubmit((v) => mutation.mutate(v))}
      className="rounded-xl border-[0.5px] border-black/[0.08] bg-white p-8"
    >
      <div className="text-[18px] font-medium text-text-primary">
        Post a bounty (demo)
      </div>
      <p className="mt-2 text-sm text-text-secondary">
        This demo creates a bounty in an in-memory store when Postgres isn’t
        running.
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label className="text-sm font-medium text-text-primary">
            GitHub Issue URL
          </label>
          <input
            className="mt-2 w-full rounded-lg border-[0.5px] border-black/20 bg-white px-3.5 py-2 text-sm outline-none focus:border-black/40"
            {...form.register("issueUrl")}
          />
          {form.formState.errors.issueUrl ? (
            <div className="mt-1 text-xs text-red-600">
              {form.formState.errors.issueUrl.message}
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-text-primary">
              Amount (USD)
            </label>
            <input
              type="number"
              className="mt-2 w-full rounded-lg border-[0.5px] border-black/20 bg-white px-3.5 py-2 text-sm outline-none focus:border-black/40"
              {...form.register("amountUsd", { valueAsNumber: true })}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-text-primary">
              Difficulty
            </label>
            <select
              className="mt-2 w-full rounded-lg border-[0.5px] border-black/20 bg-white px-3.5 py-2 text-sm outline-none focus:border-black/40"
              {...form.register("difficulty")}
            >
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-text-primary">Type</label>
          <select
            className="mt-2 w-full rounded-lg border-[0.5px] border-black/20 bg-white px-3.5 py-2 text-sm outline-none focus:border-black/40"
            {...form.register("type")}
          >
            <option value="BUG">Bug</option>
            <option value="FEATURE">Feature</option>
            <option value="PERFORMANCE">Performance</option>
            <option value="DX">DX</option>
          </select>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={mutation.isPending}
          className={[
            "text-sm px-4 py-2 rounded-lg",
            mutation.isPending
              ? "bg-gray-100 text-gray-400"
              : "bg-gray-900 text-white hover:opacity-90",
          ].join(" ")}
        >
          {mutation.isPending ? "Posting…" : "Post bounty"}
        </button>
      </div>
    </form>
  );
}

