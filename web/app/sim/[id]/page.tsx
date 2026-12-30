import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatHeader } from "@/components/copilot/ChatHeader";
import { SimShell } from "@/components/strategy/SimShell";
import { StrategyPage } from "@/components/strategy/StrategyPage";
import { RUN_ID, SAVED_ID } from "@/lib/lab/request";

export const metadata: Metadata = { title: "Strategy" };
/** A strategy, or one of its simulations: the same page, with that one on it. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!SAVED_ID.test(id) && !RUN_ID.test(id)) notFound();
  return <div className="fl-page sw-page wallpaper-page"><ChatHeader active="strats" /><SimShell title="Strategy" active={id}><StrategyPage id={id} /></SimShell></div>;
}
