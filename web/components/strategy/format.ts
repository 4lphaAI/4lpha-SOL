// How figures are written. Plain numbers with their unit; no word says whether they are good.
import type { Activity, ExitReason } from "@4lpha/strategy-engine";

/** What rounds to zero has no sign. */
export const signed = (x: number, digits = 1): string => { const s = Math.abs(x).toFixed(digits); return `${Number(s) === 0 ? "" : x > 0 ? "+" : "-"}${s}`; };
export const percent = (x: number, digits = 1): string => `${signed(x, digits)} %`;
export const dollars = (x: number): string => `${x < 0 ? "-" : ""}$${Math.abs(x).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const gained = (x: number): string => `${x >= 0.005 ? "+" : ""}${dollars(Math.abs(x) < 0.005 ? 0 : x)}`;
export const dropText = (x: number): string => (x < 0.05 ? "0 %" : `-${x.toFixed(1)} %`);
export const price = (x: number): string => (x >= 1000 ? x.toLocaleString("en-US", { maximumFractionDigits: 1 }) : x >= 1 ? x.toFixed(3) : x.toPrecision(4));
const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const MINUTE = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
export const day = (ms: number): string => DAY.format(ms);
export const minute = (ms: number): string => MINUTE.format(ms);
export const count = (n: number, one: string, more = `${one}s`): string => `${n.toLocaleString("en-US")} ${n === 1 ? one : more}`;
/** Under "30 days": how often the rules would have opened a position. */
export const activityText = ({ entries }: Pick<Activity, "entries">): string => (entries ? `${count(entries, "position")} would have opened` : "no position would have opened");
export const winRate = (x: number | null): string => (x === null ? "-" : `${x.toFixed(0)} %`);
export const REASONS: Record<ExitReason, string> = {
  stop: "Stop loss", lock: "Kept gains", trail: "Trailing stop", target: "Take profit", signal: "Signal", max_hold: "Time", not_in_profit: "Not in profit in time", liquidation: "Liquidated", drawdown_stop: "Drawdown stop", out_of_funds: "Out of funds", stopped: "Simulation ended", halted: "No price for a day, closed at the last one",
};
export const tone = (x: number): "up" | "down" | undefined => (x > 0 ? "up" : x < 0 ? "down" : undefined);
