import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import { Copilot } from "@/components/copilot/Copilot";
import { usingFixtures } from "@/lib/plane";
import "./copilot.css";

export const metadata: Metadata = { title: "Copilot | 4lpha SOL" };

// "Ask Copilot" links open this screen with a question typed: /copilot?q=...
export default async function CopilotPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const initial = (Array.isArray(q) ? q[0] : q)?.slice(0, 500) ?? "";
  return (
    <div className="fl-page cp-page">
      <AppHeader active="/copilot" />
      <main className="cp-page__main">
        <Copilot initialQuestion={initial} sample={usingFixtures()} />
      </main>
    </div>
  );
}
