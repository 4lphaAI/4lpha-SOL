import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatHeader } from "@/components/copilot/ChatHeader";
import { SamplePages } from "@/components/strategy/SamplePages";
import { SimShell } from "@/components/strategy/SimShell";

export const metadata: Metadata = { title: "Sample strategies", robots: { index: false } };
/** For whoever works on these pages: never on the live site, where made-up results have no place. */
export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <div className="fl-page sw-page wallpaper-page"><ChatHeader active="strats" /><SimShell title="Sample strategies"><SamplePages /></SimShell></div>;
}
