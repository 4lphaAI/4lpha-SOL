import type { Metadata } from "next";
import { ChatHeader } from "@/components/copilot/ChatHeader";
import { Simulations } from "@/components/strategy/Simulations";
import { SimShell } from "@/components/strategy/SimShell";

export const metadata: Metadata = { title: "Your strategies" };
export default function Page() {
  return <div className="fl-page sw-page wallpaper-page"><ChatHeader active="strats" /><SimShell title="Your strategies" active="strategies"><Simulations /></SimShell></div>;
}
