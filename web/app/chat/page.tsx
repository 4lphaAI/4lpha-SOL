import type { Metadata } from "next";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { SigmaWorkspace } from "@/components/copilot/SigmaWorkspace";
import { usingFixtures } from "@/lib/plane";

export const metadata: Metadata = { title: "Chat" };

// The full Sigma copilot. "Ask Copilot" links open it with a question typed: /chat?q=...
export default async function ChatPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const initial = (Array.isArray(q) ? q[0] : q)?.slice(0, 500) ?? "";
  return (
    <div className="fl-page sw-page">
      <MarketplaceHeader active="chat" />
      <SigmaWorkspace initialQuestion={initial} sample={usingFixtures()} />
    </div>
  );
}
