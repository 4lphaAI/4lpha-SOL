import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { Creator } from "@/components/strategy/CommunityEntry";
import p from "@/components/strategy/Sim.module.css";
import { PERSON_ID } from "@/lib/lab/request";

export const metadata: Metadata = { title: "4lphaSim profile" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!PERSON_ID.test(id)) notFound();
  return <div className={`fl-page wallpaper-page ${p.shell}`}><SiteHeader active="marketplace" /><Creator id={id} /></div>;
}
