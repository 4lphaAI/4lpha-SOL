// What a wallet report says, in words (docs/specs/strategy-builder.md section 16.1). Pure: the card in the browser and the
// sentence in the chat use the same text. Numbers and comparisons only; nothing here says whether a trader is good.
import type { HabitCheck, HabitId, Habits, Lang, WalletFigures } from "@4lpha/strategy-engine";

export type WalletReport = {
  /** Null when no trade has been closed yet. */
  figures: WalletFigures | null;
  /** There are older trades than the ones read. */
  older: boolean;
  /** Positions open now, which no figure here counts. Null when that could not be read. */
  openNow: number | null;
  /** Null when the check did not run. */
  habits: Habits | null;
  readAt: number;
};

export function held(ms: number, lang: Lang = "en"): string {
  const [d, h, m] = lang === "vi" ? ["ngày", "giờ", "phút"] : ["d", "h", "min"], minutes = Math.round(ms / 60_000);
  if (minutes < 1) return lang === "vi" ? "dưới 1 phút" : "under 1 min";
  if (minutes < 60) return `${minutes} ${m}`;
  const hours = Math.floor(minutes / 60), rest = minutes % 60;
  if (hours < 24) return rest ? `${hours} ${h} ${rest} ${m}` : `${hours} ${h}`;
  const days = Math.floor(Math.round(minutes / 60) / 24), over = Math.round(minutes / 60) % 24;
  return over ? `${days} ${d} ${over} ${h}` : `${days} ${d}`;
}
const pct = (x: number): string => `${Math.round(x)} %`;
export const usd = (x: number): string => `${x < 0 ? "-" : ""}$${Math.abs(x).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const date = (ms: number, lang: Lang): string => new Intl.DateTimeFormat(lang === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: lang === "vi" ? "numeric" : "short", year: "numeric", timeZone: "UTC" }).format(ms);

/** "1 Nov 2026 to 24 Dec 2026", or the one day. */
export function between(from: number, to: number, lang: Lang = "en"): string {
  const a = date(from, lang), b = date(to, lang);
  return lang === "vi" ? (a === b ? `trong ngày ${a}` : `từ ${a} đến ${b}`) : a === b ? `on ${a}` : `${a} to ${b}`;
}
/** A habit that holds beyond chance, as the card writes it. */
export function habitText(c: HabitCheck): { title: string; detail: string } {
  if (c.id === "held") {
    const lost = c.lostMs > c.wonMs;
    return { title: lost ? "Holds losing trades longer" : "Holds winning trades longer", detail: `Median time held: ${held(c.lostMs)} for losers, ${held(c.wonMs)} for winners.` };
  }
  if (c.id === "again") return { title: "Back in soon after a loss", detail: `In the same market again within 1 hour after ${pct(c.afterLostPct)} of ${c.lost} losses, and after ${pct(c.afterWonPct)} of ${c.won} wins.` };
  const against = c.againstPct > c.chancePct, last = c.id === "move24" ? "24 hours" : "hour", side = (x: number) => pct(against ? x : 100 - x);
  return { title: against ? `Trades against the last ${last}` : `Trades with the last ${last}`, detail: `${side(c.againstPct)} of ${c.entries} entries went ${against ? "against" : "with"} the price move of the last ${last}. The same trades at shuffled times: about ${side(c.chancePct)}.` };
}
const LOOKED_AT: Record<HabitId, string> = { move24: "trading with or against the last 24 hours", move1: "trading with or against the last hour", held: "holding losers or winners longer", again: "coming back soon after a loss" };
export type Sorted = { stated: { title: string; detail: string }[]; chance: string[]; few: string[] };
export const sorted = (h: Habits): Sorted => ({
  stated: h.checks.filter((c) => c.stated).map(habitText),
  chance: h.checks.filter((c) => c.enough && !c.stated).map((c) => LOOKED_AT[c.id]), few: h.checks.filter((c) => !c.enough).map((c) => LOOKED_AT[c.id]),
});

/** One habit inside the sentence. The card above it has the full words. */
function inShort(c: HabitCheck, lang: Lang): string {
  if (lang === "en") {
    if (c.id === "held") return c.lostMs > c.wonMs ? `holds losing trades longer (median ${held(c.lostMs)}, winners ${held(c.wonMs)})` : `holds winning trades longer (median ${held(c.wonMs)}, losers ${held(c.lostMs)})`;
    if (c.id === "again") return `is back in the same market within 1 hour after a loss (${pct(c.afterLostPct)} of losses, ${pct(c.afterWonPct)} of wins)`;
    const against = c.againstPct > c.chancePct, side = (x: number) => pct(against ? x : 100 - x);
    return `trades ${against ? "against" : "with"} the last ${c.id === "move24" ? "24 hours" : "hour"} (${side(c.againstPct)} of entries, about ${side(c.chancePct)} at shuffled times)`;
  }
  if (c.id === "held") return c.lostMs > c.wonMs ? `giữ lệnh lỗ lâu hơn lệnh lời (thường ${held(c.lostMs, "vi")} so với ${held(c.wonMs, "vi")})` : `giữ lệnh lời lâu hơn lệnh lỗ (thường ${held(c.wonMs, "vi")} so với ${held(c.lostMs, "vi")})`;
  if (c.id === "again") return `vừa lỗ xong hay vào lại cùng thị trường trong vòng 1 giờ (sau ${pct(c.afterLostPct)} số lệnh lỗ, còn sau lệnh lời là ${pct(c.afterWonPct)})`;
  const against = c.againstPct > c.chancePct, side = (x: number) => pct(against ? x : 100 - x);
  return `hay vào lệnh ${against ? "ngược" : "cùng"} chiều giá của ${c.id === "move24" ? "24 giờ" : "1 giờ"} trước đó (${side(c.againstPct)} số lệnh, vào lúc ngẫu nhiên thì khoảng ${side(c.chancePct)})`;
}

/** The answer in the chat, written by code. */
export function walletSentence(r: WalletReport, lang: Lang): string {
  const vi = lang === "vi", f = r.figures, open = r.openNow ? (vi ? ` Đang có ${r.openNow} vị thế mở, không tính ở đây.` : ` ${r.openNow} open ${r.openNow === 1 ? "position is" : "positions are"} not counted.`) : "";
  if (!f) return `${vi ? "Ví này chưa đóng lệnh nào trên Phoenix, nên chưa có gì để đọc." : "This wallet has not closed a trade on Phoenix yet, so there is nothing to read."}${open}`;
  const what = vi ? `${r.older ? `${f.trades} lệnh đóng gần nhất` : `Cả ${f.trades} lệnh đã đóng`} của ví này, ${between(f.from, f.to, lang)}: ${usd(f.netUsd)} sau phí, ${pct(f.wonPct)} số lệnh có lời.`
    : `${r.older ? `The latest ${f.trades} closed trades` : f.trades === 1 ? "The one closed trade" : `All ${f.trades} closed trades`} of this wallet, ${between(f.from, f.to)}: ${usd(f.netUsd)} after fees, ${pct(f.wonPct)} of them won.`;
  if (!r.habits) return `${what}${open} ${vi ? "Phần thói quen chưa kiểm được lúc này, lát nữa dán lại địa chỉ nhé." : "The habits could not be checked right now. Paste the address again a little later."}`;
  const stated = r.habits.checks.filter((c) => c.stated), any = r.habits.checks.some((c) => c.enough);
  const habits = stated.length ? (vi ? `Thói quen rõ hơn mức may rủi: ${stated.map((c) => inShort(c, lang)).join("; ")}.` : `Habits that stand out from chance: ${stated.map((c) => inShort(c, lang)).join("; ")}.`)
    : any ? (vi ? "Trong những thói quen đã kiểm, chưa có cái nào rõ hơn mức may rủi." : "None of the habits checked stands out from chance.")
      : vi ? "Còn quá ít lệnh để phân biệt thói quen với may rủi." : "There are too few trades to tell a habit from chance.";
  return `${what}${open} ${habits}`;
}

/** What Sigma may know of the report: numbers and code's own words, no address. */
export function walletFacts(r: WalletReport): Record<string, unknown> {
  const f = r.figures, h = r.habits ? sorted(r.habits) : null;
  return {
    of: "a wallet the user pasted", openPositionsNotCounted: r.openNow,
    ...(f ? {
      closedTrades: f.trades, olderTradesNotRead: r.older, from: f.from, to: f.to, afterFeesUsd: f.netUsd, beforeFeesUsd: f.beforeFeesUsd, feesUsd: f.feesUsd, fundingUsd: f.fundingUsd, winPct: Math.round(f.wonPct), notWonPct: 100 - Math.round(f.wonPct), tradesWon: Math.round((f.trades * f.wonPct) / 100), tradesNotWon: f.trades - Math.round((f.trades * f.wonPct) / 100), averagePerTradeUsd: f.netUsd / f.trades, markets: f.markets, mostTraded: f.most.map((m) => `${m.symbol}: ${m.trades} trades`),
      bestTradeUsd: f.bestUsd, withoutBestTradeUsd: f.withoutBestUsd, liquidations: f.liquidated, medianHeldWinners: f.heldWonMs === null ? null : held(f.heldWonMs), medianHeldLosers: f.heldLostMs === null ? null : held(f.heldLostMs),
    } : { closedTrades: 0 }),
    ...(h ? { habitsBeyondChance: h.stated.map((x) => `${x.title}. ${x.detail.replace(/(\d+) entries/, "$1 trades")}`), couldBeChance: h.chance, tooFewTradesToTell: h.few } : { habits: "could not be checked" }),
  };
}
