import { notFound } from "next/navigation";
import DesignScreen from "../../../components/design/DesignScreen";
import { phoenixCryptoSymbols } from "../../../lib/market/phoenix";

// /trade/sol has its own page; this one serves every other active crypto perp on Phoenix
// (the picker offers the 20 most traded). The URL is lower case; Phoenix symbols keep their case.
const FALLBACK = ["BTC", "ETH", "HYPE"];

async function resolve(param: string): Promise<string | null> {
  if (!/^[a-z0-9]{1,16}$/i.test(param)) return null;
  let symbols: Iterable<string> = FALLBACK;
  try {
    symbols = await phoenixCryptoSymbols();
  } catch (err) {
    // Phoenix metadata unavailable: only the agent markets resolve.
    console.error("[trade] market list unavailable:", err instanceof Error ? err.message : String(err));
  }
  for (const s of symbols) if (s.toLowerCase() === param.toLowerCase()) return s;
  return null;
}

export async function generateMetadata({ params }: { params: Promise<{ symbol: string }> }) {
  const symbol = await resolve((await params).symbol);
  return { title: "4lpha SOL: Trade " + (symbol ?? "") };
}

export default async function Page({ params }: { params: Promise<{ symbol: string }> }) {
  const symbol = await resolve((await params).symbol);
  if (!symbol || symbol === "SOL") notFound();
  return <DesignScreen name="Trade" market={symbol} />;
}
