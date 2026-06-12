export const dynamic = "force-dynamic";

export default function DocsPage() {
  return (
    <main className="container py-10">
      <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white p-8">
        <div className="text-[18px] font-medium text-text-primary">Docs</div>
        <p className="mt-2 text-sm text-text-secondary">
          Demo documentation describing the full system. (Stripe/GitHub webhooks
          will be wired next; UI is already live.)
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-surface p-6">
            <div className="text-sm font-medium text-text-primary">Escrow</div>
            <div className="mt-2 text-sm text-text-secondary">
              Posting a bounty simulates a Stripe escrow deposit. Platform fee is
              <span className="font-medium text-text-primary"> 15%</span>, net
              payout is <span className="font-medium text-text-primary">85%</span>.
            </div>
            <div className="mt-3 text-sm text-text-secondary">
              In demo mode, bounties are stored in-memory (no DB required).
            </div>
          </div>

          <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-surface p-6">
            <div className="text-sm font-medium text-text-primary">
              Claiming
            </div>
            <div className="mt-2 text-sm text-text-secondary">
              Developers claim open bounties. The marketplace updates live (demo
              feed polls `/api/activity`).
            </div>
            <div className="mt-3 text-sm text-text-secondary">
              Next: optimistic mutations + PR submission + approval flow.
            </div>
          </div>

          <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-surface p-6">
            <div className="text-sm font-medium text-text-primary">
              GitHub webhooks
            </div>
            <div className="mt-2 text-sm text-text-secondary">
              When a PR is merged, the webhook will mark the claim complete and
              trigger payout.
            </div>
            <div className="mt-3 text-sm text-text-secondary">
              Endpoint stub: <span className="font-mono">/api/github/webhook</span>
            </div>
          </div>

          <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-surface p-6">
            <div className="text-sm font-medium text-text-primary">Stripe</div>
            <div className="mt-2 text-sm text-text-secondary">
              Checkout initiates escrow; webhook confirms payment and later
              transfers net payout to the developer.
            </div>
            <div className="mt-3 text-sm text-text-secondary">
              Endpoint stubs:{" "}
              <span className="font-mono">/api/stripe/checkout</span>,{" "}
              <span className="font-mono">/api/stripe/webhook</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

