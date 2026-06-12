import Link from "next/link";

export default function MarketingPage() {
  return (
    <main className="min-h-screen">
      <div className="container py-10">
        <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white p-8">
          <div className="text-[22px] font-medium text-text-primary">
            DevBounty
          </div>
          <p className="mt-2 max-w-[720px] text-sm text-text-secondary">
            A GitHub Issue Marketplace. This is the marketing shell — the
            production marketplace UI lives under <span className="font-mono">/marketplace</span>.
          </p>

          <div className="mt-6 flex gap-3">
            <Link
              href="/marketplace"
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white"
            >
              Go to Marketplace
            </Link>
            <Link
              href="/docs"
              className="rounded-lg border-[0.5px] border-black/20 px-4 py-2 text-sm font-medium text-gray-900"
            >
              Docs
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

