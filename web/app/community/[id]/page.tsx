import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { CommunityEntry } from "@/components/strategy/CommunityEntry";
import p from "@/components/strategy/Sim.module.css";
import { ENTRY_ID } from "@/lib/lab/request";

export const metadata: Metadata = { title: "4lphaSim strategy" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ENTRY_ID.test(id)) notFound();
  return <div className={`fl-page wallpaper-page ${p.shell}`}><SiteHeader active="marketplace" /><CommunityEntry id={id} /></div>;
}
