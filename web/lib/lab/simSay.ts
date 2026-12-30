// What Sigma answers about a user's simulations (docs/specs/strategy-builder.md section 8.1). Written by code from the log
// of the run, so "why did it not enter?" gets the reason that was recorded and never a guess. Times are UTC and say so.
import type { Lang, SavedStrategies, SimSummary, SimView, SkipReason } from "@4lpha/strategy-engine";
import { WHY_SKIPPED } from "@4lpha/strategy-engine";
import { marketsOf, read, says } from "./text";

const VI: Record<SkipReason, string> = {
  position_open: "đang có vị thế ở coin đó", closing: "tín hiệu đóng đang bật", slots: "hết chỗ", side_slots: "đủ vị thế cùng chiều", day_limit: "hết lượt vào trong ngày", daily_loss: "chạm mức lỗ trong ngày",
  loss_pause: "đang nghỉ sau chuỗi lệnh thua", cooldown: "chưa hết thời gian chờ", just_closed: "vừa đóng ngay lúc đó", too_small: "lệnh dưới 10 USDC", market_closed: "thị trường gốc đang nghỉ", no_price: "không có giá", late: "đọc tín hiệu quá trễ",
};
const ENDED = {
  stopped: { en: "you stopped it", vi: "bạn đã dừng" }, drawdown_stop: { en: "the drawdown stop ended it", vi: "dừng vì chạm mức sụt giảm tối đa" }, out_of_funds: { en: "it ran out of funds", vi: "dừng vì hết tiền" }, unvisited: { en: "it ended because nobody looked at it for 60 days", vi: "dừng vì 60 ngày không ai xem" },
} as const;
const time = (ms: number) => `${new Date(ms).toISOString().slice(11, 16)} UTC`;
const dated = (ms: number, lang: Lang) => `${time(ms)}, ${new Date(ms).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: lang === "vi" ? "numeric" : "short", timeZone: "UTC" })}`;
const pct = (x: number) => { const s = Math.abs(x).toFixed(1); return `${Number(s) === 0 ? "" : x > 0 ? "+" : "-"}${s} %`; };
/**
 * What a run is called in a sentence. This text stays in the chat's history, where the model reads it: the name of a copied
 * strategy was typed by somebody else, so code calls it by what it trades. The list above the sentence shows its name.
 */
export function calledIn(data: SavedStrategies, r: SimSummary, lang: Lang): string {
  if (!data.strategies.find((s) => s.id === r.strategy)?.from) return r.name;
  const what = `${r.symbols.length > 3 ? (lang === "vi" ? `${r.symbols.length} thị trường` : `${r.symbols.length} markets`) : r.symbols.join(", ")}, ${r.timeframe}`;
  return lang === "vi" ? `Bản copy trên ${what}` : `Your copy on ${what}`;
}
const inOrder = (data: SavedStrategies): SimSummary[] => data.strategies.flatMap((s) => s.run ?? []).sort((a, b) => Number(b.status === "running") - Number(a.status === "running") || b.startedAt - a.startedAt);

/** The run a message is about: by the strategy's name, by a market it trades; then a running one, then the latest. */
export function runMeant(data: SavedStrategies, text: string): SimSummary | null {
  const t = read(text);
  let runs = inOrder(data);
  const narrow = (keep: (r: SimSummary) => boolean) => { const some = runs.filter(keep); if (some.length) runs = some; return some.length > 0; };
  const named = runs.filter((r) => says(t, [r.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")])), longest = Math.max(0, ...named.map((r) => r.name.length));
  // "RSI Rebound" is not the one called "RSI".
  if (!named.length || !narrow((r) => r.name.length === longest && named.includes(r))) { const markets = marketsOf(t).named.map((m) => m.symbol); if (markets.length) narrow((r) => markets.every((m) => r.symbols.includes(m))); }
  return runs[0] ?? null;
}

/** Why nothing happens at the moment, in the words of its own reason. */
function waiting(run: SimSummary, lang: Lang): string {
  if (run.status !== "running" || !run.note) return "";
  const vi = lang === "vi", since = dated(run.note.since, lang);
  return run.note.kind === "held" ? (vi ? ` Đang tạm giữ: không có giá từ Phoenix từ ${since}.` : ` It is on hold: no prices from Phoenix since ${since}.`)
    : run.note.kind === "catching_up" ? (vi ? ` Đang tính bù khoảng thời gian từ ${since}.` : ` It is working out what happened since ${since}.`) : vi ? ` Đang chờ giá từ ${since}.` : ` It has been waiting for prices since ${since}.`;
}

/** `called`: see `calledIn`. */
export function whyNot(run: SimView, lang: Lang, called = run.name): string {
  const vi = lang === "vi", name = called, last = run.skipped.rows[0], ended = run.status === "ended", taken = run.trades + run.open;
  const next = run.nextAt ? (vi ? ` Lần xem tới: ${dated(run.nextAt, lang)}, khi nến ${run.timeframe} đóng.` : ` It looks again at ${dated(run.nextAt, lang)}, when the ${run.timeframe} candle closes.`) : "";
  const end = !ended ? "" : `${vi ? "đã dừng" : "ended"}${run.endedAt ? ` ${vi ? "lúc" : "at"} ${dated(run.endedAt, lang)}` : ""}${run.endedBy ? `: ${ENDED[run.endedBy][lang]}` : ""}. `;
  const did = taken ? (vi ? ` Nó đã vào ${taken} lệnh: ${run.trades} đã đóng, ${run.open} đang mở.` : ` It has opened ${taken} ${taken === 1 ? "position" : "positions"}: ${run.trades} closed, ${run.open} open.`) : "";
  if (run.checkedAt === null) return `${name}: ${end}${vi ? "chưa đọc nến nào kể từ lúc bắt đầu." : "it has not read a candle since it began."}${waiting(run, lang)}${next}`;
  const checked = ended ? "" : vi ? `lần xem gần nhất ${dated(run.checkedAt, lang)}, ${run.fired ? "có tín hiệu" : "không có tín hiệu"}.` : `last checked at ${dated(run.checkedAt, lang)}, ${run.fired ? "with a signal" : "no signal"}.`;
  const missed = !last ? (taken ? "" : vi ? " Từ lúc bắt đầu chưa có tín hiệu nào." : " It has had no signal since it began.")
    : vi ? ` Đã bỏ qua ${run.skipped.total} tín hiệu. Gần nhất: ${last.symbol} ${last.side} lúc ${dated(last.to, lang)}, vì ${VI[last.reason]}.` : ` It has skipped ${run.skipped.total} ${run.skipped.total === 1 ? "signal" : "signals"}. The latest: ${last.symbol} ${last.side} at ${dated(last.to, lang)}, because: ${WHY_SKIPPED[last.reason]}.`;
  return `${name}: ${end}${checked}${did}${missed}${waiting(run, lang)}${next}`.replace(/ {2,}/g, " ");
}

const SAID = 3;
export function overview(data: SavedStrategies, lang: Lang): string {
  const vi = lang === "vi", runs = inOrder(data);
  if (!data.strategies.length) return vi ? "Bạn chưa lưu chiến lược nào. Dựng một thẻ rồi bấm Simulate trên thẻ để chạy với tiền ảo." : "You have no saved strategy yet. Build a card and press Simulate on it to run it on virtual USDC.";
  if (!runs.length) return vi ? `Bạn đã lưu ${data.strategies.length} chiến lược, chưa chạy tiền ảo cái nào. Mở Your strategies để bắt đầu.` : `You have saved ${data.strategies.length} ${data.strategies.length === 1 ? "strategy" : "strategies"} and simulated none yet. Open Your strategies to start one.`;
  const one = (r: SimSummary) => {
    const state = r.status === "ended" ? (vi ? ", đã dừng" : ", ended") : r.note?.kind === "held" ? (vi ? ", đang tạm giữ vì không có giá" : ", on hold without prices") : "", open = r.open ? (vi ? `, đang mở ${r.open} (${pct(r.openPct)})` : `, ${r.open} open (${pct(r.openPct)})`) : "";
    return `${calledIn(data, r, lang)}: ${pct(r.returnPct)}, ${r.trades} ${vi ? "lệnh đã đóng" : r.trades === 1 ? "closed trade" : "closed trades"}${open}${state}`;
  };
  return `${vi ? `Chạy tiền ảo, ${data.running}/${data.most} đang chạy. ` : `Simulations on virtual USDC, ${data.running} of ${data.most} running. `}${runs.slice(0, SAID).map(one).join(". ")}.${runs.length > SAID ? (vi ? " Còn lại nằm trong danh sách." : " The rest is in the list.") : ""}`;
}
/** Kept with the chat, so that a later question finds the figures. */
export const simFacts = (data: SavedStrategies) => ({
  label: "Simulation", running: data.running, runs: inOrder(data).slice(0, 10).map((r) => ({ name: calledIn(data, r, "en"), status: r.status, returnPct: r.returnPct, trades: r.trades, winPct: r.winPct, open: r.open, openPct: r.openPct, maxDrawdownPct: r.maxDrawdownPct, liquidations: r.liquidations, ...(r.note ? { waiting: r.note.kind } : {}) })),
});
/** For when the model's own words about a simulation cannot be shown. */
export const simLine = (lang: Lang): string => (lang === "vi" ? "Số liệu của các lượt chạy tiền ảo nằm ở Your strategies. Hỏi tôi \"mô phỏng của tôi sao rồi\" để đọc từ sổ ghi." : "The figures of your simulations are under Your strategies. Ask me how your simulations are doing and I read them from the log.");
