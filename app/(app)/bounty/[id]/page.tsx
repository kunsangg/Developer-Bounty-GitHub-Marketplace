export const dynamic = "force-dynamic";

export default function BountyDetailPage({ params }: { params: { id: string } }) {
  return (
    <>
      <main className="container py-10">
        <div className="rounded-xl border-[0.5px] border-black/[0.08] bg-white p-8">
          <div className="text-[18px] font-medium text-text-primary">
            Bounty detail
          </div>
          <p className="mt-2 text-sm text-text-secondary">
            Bounty id: <span className="font-mono">{params.id}</span>
          </p>
          <p className="mt-4 text-sm text-text-secondary">
            This route is a demo detail view. In the marketplace, select a bounty
            to see the working detail panel and claim flow.
          </p>
        </div>
      </main>
    </>
  );
}

