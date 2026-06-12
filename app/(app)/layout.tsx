import { PrimaryNav } from "@/components/nav/PrimaryNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface">
      <PrimaryNav />
      {children}
    </div>
  );
}

