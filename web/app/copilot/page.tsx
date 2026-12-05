import type { Metadata } from "next";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { SigmaWorkspace } from "@/components/copilot/SigmaWorkspace";
import { usingFixtures } from "@/lib/plane";
import "./copilot.css";

export const metadata: Metadata = { title: "Sigma | 4lpha SOL" };

// "Ask Copilot" links open this screen with a question typed: /copilot?q=...
export default async function CopilotPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const initial = (Array.isArray(q) ? q[0] : q)?.slice(0, 500) ?? "";
  return (
    <div className="fl-page sw-page">
      <MarketplaceHeader />
      <SigmaWorkspace initialQuestion={initial} sample={usingFixtures()} />
    </div>
  );
}
