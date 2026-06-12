import { SubNav } from "@/components/nav/SubNav";
import { StatsStrip } from "@/components/marketplace/StatsStrip";
import { FilterBar } from "@/components/marketplace/FilterBar";
import { IssueList } from "@/components/marketplace/IssueList";
import { DetailPanel } from "@/components/marketplace/DetailPanel";
import { LiveFeed } from "@/components/marketplace/LiveFeed";

export const dynamic = "force-dynamic";

export default function MarketplacePage() {
  return (
    <>
      <SubNav
        items={[
          { href: "/marketplace", label: "Marketplace" },
          { href: "/post", label: "Post a bounty" },
          { href: "/leaderboard", label: "Leaderboard" },
          { href: "/companies", label: "Companies" },
          { href: "/docs", label: "Docs" },
        ]}
      />
      <main className="container py-10">
        <div className="space-y-6">
          <StatsStrip />
          <FilterBar />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_420px]">
            <div>
              <IssueList />
            </div>
            <div className="space-y-6">
              <DetailPanel />
              <LiveFeed />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

