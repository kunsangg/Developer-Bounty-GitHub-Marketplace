export default function MarketplaceLoading() {
  return (
    <main className="container py-10">
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-[76px] rounded-xl border-[0.5px] border-black/[0.08] bg-white"
            />
          ))}
        </div>
        <div className="h-[64px] rounded-xl border-[0.5px] border-black/[0.08] bg-white" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_420px]">
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-[104px] rounded-xl border-[0.5px] border-black/[0.08] bg-white"
              />
            ))}
          </div>
          <div className="space-y-6">
            <div className="h-[160px] rounded-xl border-[0.5px] border-black/[0.08] bg-white" />
            <div className="h-[160px] rounded-xl border-[0.5px] border-black/[0.08] bg-white" />
          </div>
        </div>
      </div>
    </main>
  );
}

