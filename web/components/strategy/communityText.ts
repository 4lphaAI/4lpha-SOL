// The figures of a public strategy in words. How long it has run stands next to the return (section 24): a young entry with one
// lucky trade may lead the list.
import type { PublicEntry, PublicLine } from "@4lpha/strategy-engine";
import { count, day } from "./format";

/** "35 min", "5 hours", "2 days": since everybody can see it, which is where its figures begin. */
export function runTime(since: number, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - since) / 60_000));
  return minutes < 60 ? `${minutes} min` : minutes < 1_440 ? count(Math.floor(minutes / 60), "hour") : count(Math.floor(minutes / 1_440), "day");
}
/** What it made in virtual USDC: its value now against the one that its return counts from. */
export const madeUsd = (e: Pick<PublicEntry, "equity" | "returnPct">): number => (e.returnPct <= -100 ? 0 : e.equity - e.equity / (1 + e.returnPct / 100));
/** With its number from the second one on: a name that a person types has no such sign in it. */
export const titleOf = (e: Pick<PublicEntry, "name" | "number">): string => (e.number > 1 ? `${e.name} #${e.number}` : e.name);
/** On a copy: who made it. Whose strategy it was is on its page. */
export const copiedText = ({ from, by }: Pick<PublicEntry, "from" | "by">): string | null => (from ? `Copied by ${by.nickname}` : null);
export const REMOVED = "a strategy that is gone";
export const liquidatedText = (n: number): string | null => (n ? `Liquidated ${n === 1 ? "once" : `${n} times`}` : null);
export function tradesText(e: Pick<PublicEntry, "symbols" | "timeframe" | "direction" | "leverage">): string {
  const markets = e.symbols.length > 4 ? `${e.symbols.slice(0, 3).join(", ")} and ${e.symbols.length - 3} more` : e.symbols.join(", ");
  return `${markets}, ${e.timeframe} candles, ${e.direction === "both" ? "long and short" : `${e.direction} only`}, up to ${e.leverage}x`;
}
const BY = { stopped: "ended", drawdown_stop: "ended by its drawdown stop", out_of_funds: "ran out of funds", unvisited: "ended, not visited for 60 days" } as const;
export const lineText = (x: PublicLine): string => `${day(x.since)} to ${day(x.endedAt)}, ${count(x.trades, "trade")}${x.liquidations ? `, ${liquidatedText(x.liquidations)!.toLowerCase()}` : ""}, ${BY[x.endedBy]}`;
