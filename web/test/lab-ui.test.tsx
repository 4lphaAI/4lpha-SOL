// A strategy on screen, the short card in the chat and the panel with the whole of it: what they say and which buttons are
// open (display only; taps are in lab-card.test.ts, where the card stands in the chat in lab-thread.test.ts).
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { TEMPLATES } from "@4lpha/strategy-engine";
import { LabCard } from "@/components/strategy/LabCard";
import { Panel } from "@/components/strategy/LabPanel";
import { KeepLine } from "@/components/strategy/KeepBar";
import { LabIdeas } from "@/components/strategy/LabIdeas";
import { WalletCard } from "@/components/strategy/WalletCard";
import type { WalletReport } from "@/lib/lab/habits";
import { draftFrom } from "@/lib/lab/check";
import { cardData, emptyLab, put, type LabCardData } from "@/lib/lab/state";
import { changesBetween, draftOf } from "@/lib/lab/draft";
import { ideas } from "@/lib/lab/tools";
import { parseOrderText } from "@/lib/copilot/order/parse";
import { isStandingRule } from "@/lib/copilot/order/standing";
import { isKnownBlock } from "@/components/copilot/BlockBoundary";

const c = (block: string, params: Record<string, unknown>, words: string) => ({ block, params, words });
const card = (text: string, conditions: ReturnType<typeof c>[], more: Partial<LabCardData> = {}): LabCardData => ({ ...cardData(put(emptyLab(), draftFrom({ conditions }, text, "c1"))), ...more });
const ready = (more: Partial<LabCardData> = {}) => card("Buy BTC when RSI is below 30 on 4h, stop 3%, take profit 6%", [c("rsi_level", { low: 30 }, "RSI is below 30")], more);
const month = { from: Date.UTC(2026, 10, 29), to: Date.UTC(2026, 11, 29), entries: 12 };
const draw = (data: LabCardData, working: string | null = null, tab?: "rules" | "edits") => renderToStaticMarkup(<Panel data={data} working={working} disabled={false} onTap={() => {}} onClose={() => {}} kept={null} {...(tab ? { first: tab } : {})} />);
const short = (data: LabCardData, working: string | null = null, { simulates = true, lists = true, foreign = false } = {}) => renderToStaticMarkup(<LabCard data={data} working={working} disabled={false} foreign={foreign} onTap={() => {}} onOpen={() => {}} {...(simulates ? { onKeep: () => {} } : {})} {...(lists ? { onHide: () => {} } : {})} />);
const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const button = (html: string, text: string) => new RegExp(`<button[^>]*>${text}</button>`).exec(html)?.[0] ?? "";

describe("the short card in the chat", () => {
  it("is a few lines and the one next step, with the switch and what it means", () => {
    const html = short(ready()), t = plain(html);
    expect(t).toBe("RSI level, BTC Details Buys BTC when RSI 14 is below 30, on 4h candles Exits Stop 3 %, take profit 6 % Size 30 % of equity each, 1x, at most 1 position at once Simulate Private Everyone can see and copy it in 4lphaSim. Your wallet is never shown.");
    expect(html).toMatch(/role="switch" aria-checked="false"/); const hidden = short(ready({ hide: true })); expect(hidden).toMatch(/role="switch" aria-checked="true"/); expect(plain(hidden)).toMatch(/Private Only you can see it\.$/);
    expect(plain(short(ready(), null, { lists: false }))).toMatch(/Simulate$/); expect(plain(short(ready(), null, { simulates: false }))).toMatch(/at once$/);
  });
  it("says how often the rules would have traded lately, and nothing about money", () => {
    const t = (entries: number) => plain(short(ready({ activity: { ...month, entries } }))); expect(t(12)).toContain("30 days 12 positions would have opened Simulate"); expect(t(1)).toContain("1 position would have opened"); expect(t(0)).toContain("30 days no position would have opened"); expect(t(12)).not.toMatch(/[-+]\d|backtest|PnL|return/i);
  });
  it("says that the rules of a ready strategy are not listed until something is changed", () => {
    const of = (spec: (typeof TEMPLATES)[number]["spec"]) => cardData(put(emptyLab(), draftOf(spec, "c1", "template"))), { spec } = TEMPLATES[0]!; expect(of(spec).same).toBe(true); expect(plain(short(of(spec)))).toMatch(/Not listed in 4lphaSim: nothing in these rules was changed yet\. Change anything to list it\.$/); expect(of({ ...spec, direction: "long" }).same).toBe(false);
  });
  it("asks the one open thing, and Simulate stands there turned off until then", () => {
    const html = short(card("Buy BTC when RSI is below 30", [c("rsi_level", { low: 30 }, "RSI is below 30")])), t = plain(html);
    expect(t).toContain("Exits Not chosen yet"); expect(t).toContain("When should it close a position? Let it run Stop at 8 %, starts keeping gains at +20 % Swing Stop at 8 %"); expect(t).toMatch(/Never Or type it in the chat\. Simulate Answer the question first\.$/); expect(button(html, "Simulate")).toContain("disabled");
    expect(plain(short(card("Buy BTC when RSI is below 30 and the news is good", [c("rsi_level", { low: 30 }, "RSI is below 30")])))).toContain("Leave it out");
  });
  it("goes to the simulation, and saves a change to the one there is", () => {
    const saved = { version: 1, by: "x", strategy: "s_1", run: { id: "r_1" } }, runs = short(ready({ saved })); expect(plain(runs)).toMatch(/Open simulation$/); expect(runs).toContain('href="/sim/s_1"');
    const changed = plain(short(ready({ saved, version: 2 }))); expect(changed).toMatch(/Save changes$/); expect(changed).toContain("changes not saved"); expect(changed).not.toContain("Private");
    expect(plain(short(ready({ saved }), null, { foreign: true }))).toMatch(/Simulate Private Everyone/);
  });
  it("says what the last change was, a ready exit only in its line", () => {
    const t = (changes: LabCardData["changes"]) => plain(short({ ...ready(), changes }));
    expect(t([{ label: "Stop loss", before: "8 % of price", after: "3 % of price" }])).toContain("Details Stop loss 8 % 3 % Buys");
    expect(t([{ label: "Stop loss", before: "8 % of price", after: "2.67 % of price (8 % of margin at 3x)", follows: true }, { label: "Size", before: "30 % of equity each, 1x leverage", after: "30 % of equity each, 3x leverage" }])).toContain("Details Leverage 1x 3x Buys");
  });
  it("says that it is being worked on, and never what a strategy is worth", () => {
    expect(plain(short(ready(), "Changing…"))).toMatch(/Changing…$/); expect(plain(short(ready({ activity: month })))).not.toMatch(/profitable|proven|best|winner|safe|recommend|guarantee/i);
  });
});

describe("the buttons under the panel", () => {
  const line = (data: LabCardData, run: "unknown" | "running" | "ended" | "gone", more: { foreign?: boolean; lists?: boolean; older?: boolean; appears?: boolean } = {}) => plain(renderToStaticMarkup(<KeepLine data={data} run={run} working={null} disabled={false} foreign={more.foreign ?? false} older={more.older} appears={more.appears} onGo={() => {}} {...(more.lists === false ? {} : { onHide: () => {} })} />)), saved = { version: 1, by: "x", strategy: "s_1", run: { id: "r_1" } };
  it("start a simulation once, and after that belong to it", () => {
    expect(line(ready(), "unknown")).toBe("Simulate Private It runs from now on, at live prices, with 1,000 virtual USDC. Everyone can see and copy it in 4lphaSim. Your wallet is never shown."); expect(line(ready(), "unknown", { lists: false })).toBe("Simulate It runs from now on, at live prices, with 1,000 virtual USDC.");
    expect(line(ready({ saved }), "running")).toMatch(/^Open simulation It runs on virtual USDC/); expect(line(ready({ saved }), "ended")).toMatch(/^Simulate Private Its last simulation has ended, so this is a new strategy\. It runs from now on/);
  });
  it("say what saving a change does to it", () => {
    expect(line(ready({ saved, version: 2 }), "running")).toBe("Save changes Open simulation Its simulation goes on with the same account. Open positions keep the exit they were opened with."); expect(line(ready({ saved, version: 2 }), "running", { appears: true })).toContain("With this change everyone can see and copy it in 4lphaSim: turn on Private on its page first");
    expect(line(ready({ saved, version: 2 }), "running", { older: true })).toBe("Open simulation It runs by newer rules than these.");
    for (const [run, more] of [["gone", {}], ["running", { foreign: true }]] as const) expect(line(ready({ saved }), run, more)).toMatch(/^Simulate Private/);
  });
});

describe("the panel", () => {
  it("is the rules, and has their history only when there is one", () => {
    expect(draw(ready())).not.toContain('role="tab"'); const past = [{ version: 2, preset: "Swing", changes: [{ label: "Stop loss", before: "None", after: "8 % of price" }, { label: "Close after", before: "None", after: "After 3 days" }] }, { version: 1, preset: null, changes: [] }], data = ready({ version: 3, past, changes: [{ label: "Candles", before: "1h", after: "4h" }] });
    const html = draw(data); expect(html).toMatch(/aria-selected="true"[^>]*>Rules/); expect(html).toContain("Edit history 3"); expect(plain(draw(data, null, "edits"))).toContain("Candles 1h 4h now, not saved Exits Swing never saved Go back to it As it began never saved Go back to it"); expect(plain(html)).not.toMatch(/backtest|compare|version/i);
  });
  it("does not say that something is missing while the wallet's list is not known", () => {
    const t = plain(draw(ready({ version: 3, saved: { version: 3, by: "x", strategy: "s_1", run: null }, past: [{ version: 2, preset: null, changes: [], saved: true }] }), null, "edits")); expect(t).toContain("What was saved before could not be read just now."); expect(t).not.toContain("As it began");
  });
  it("calls candles one change, not the rules that are read on them", () => {
    const s = emptyLab(), first = put(s, draftFrom({ conditions: [c("price_vs_ma", { ma: "sma", period: 20 }, "price is above SMA 20")] }, "Buy BTC when the price is above SMA 20 on 4h, stop 3%", "c1")), next = { ...first.draft, timeframe: "1d" as const };
    const changes = changesBetween(first.draft, next); expect(changes.filter((x) => !x.follows).map((x) => x.label)).toEqual(["Candles"]);
  });

  it("shows each rule next to the words it came from, and what was assumed", () => {
    const html = draw(ready());
    expect(html).toContain("RSI 14 is below 30"); expect(html).toContain("RSI is below 30</q>"); expect(html).toContain("default: period 14");
    expect(html).toContain("3 % of price");
  });
  it("quotes every market the user named", () => {
    expect(draw(card("Buy SOL and ETH when RSI is below 30, stop 3%", [c("rsi_level", { low: 30 }, "RSI is below 30")]))).toMatch(/>[^<]*SOL and ETH[^<]*<\/q>/);
  });
  it("says what is open, and what a card without a stop risks", () => {
    const html = draw(card("Buy BTC when RSI is below 30 and the news is good", [c("rsi_level", { low: 30 }, "RSI is below 30")]));
    expect(html).toContain("Leave it out"); expect(html).toContain("has no rule here yet"); expect(plain(draw(ready({ notes: ["Liquidation about 20 % away."] })))).toContain("Liquidation about 20 % away.");
  });
  it("shuts every button that changes something while it works", () => {
    const open = [...draw(ready(), "Changing…").matchAll(/<button(?![^>]*disabled)[^>]*>(.*?)<\/button>/g)].map((x) => plain(x[1]!)); expect(open).toEqual([""]); expect(short(ready(), "Changing…").match(/<button(?![^>]*disabled)/g)).toHaveLength(1);
  });
});

describe("the ideas", () => {
  it("offers ready strategies in one line each and sentences to try", () => {
    const list = ideas(emptyLab(), "Suggest me a strategy", "en"), html = renderToStaticMarkup(<LabIdeas data={list} disabled={false} onUse={() => {}} onPrompt={() => {}} />);
    expect(list.templates.map((t) => t.name)).toEqual(["Trend Rider", "Trend Keeper", "Market League", "Squeeze Break", "Turtle Daily", "Volume Burst"]);
    expect(ideas(emptyLab(), "", "en", true).templates.map((t) => t.name)).toContain("RSI Rebound");
    expect(ideas(emptyLab(), "show me RSI rebound", "en").templates.map((t) => t.name)).toEqual(["RSI Rebound"]);
    // No example is the RSI bounce Sigma does not bring up either, and an example is a rule, never an order.
    for (const p of [...list.prompts, ...ideas(emptyLab(), "", "vi").prompts]) { expect(p).not.toMatch(/RSI/i); expect(isStandingRule(p)).toBe(true); expect(parseOrderText(p, ["BTC", "ETH", "SOL"]).isOrder).toBe(false); }
    for (const t of list.templates) { expect(t.text.length).toBeGreaterThan(20); expect(t.text.length).toBeLessThan(80); expect(html).toContain(t.name); expect(html).toContain(t.facts); }
  });
  it("are drawn by the chat, like the card", () => { expect([isKnownBlock("lab_card", 1), isKnownBlock("lab_ideas", 1)]).toEqual([true, true]); });
});

describe("the wallet card", () => {
  const HOUR = 3_600_000;
  const report = (more: Partial<WalletReport> = {}): WalletReport => ({
    figures: { trades: 132, markets: 4, most: [{ symbol: "SOL", trades: 90 }], from: Date.UTC(2026, 10, 1), to: Date.UTC(2026, 11, 24), netUsd: -437.214, beforeFeesUsd: -327.1, feesUsd: 110.114, fundingUsd: -3.2, wonPct: 37.9, bestUsd: 211, withoutBestUsd: -648.2, liquidated: 43, heldWonMs: 14 * HOUR, heldLostMs: 6.3 * HOUR, partial: 2 },
    older: true, openNow: 0, readAt: Date.UTC(2026, 11, 25), habits: { priced: 85, entries: 130, checks: [
      { id: "move24", entries: 85, againstPct: 95, chancePct: 55, enough: true, stated: true, p: 0.002 }, { id: "move1", entries: 85, againstPct: 60, chancePct: 52, enough: true, stated: false, p: 0.3 },
      { id: "held", won: 50, lost: 82, wonMs: 14 * HOUR, lostMs: 6 * HOUR, enough: true, stated: false, p: 0.4 }, { id: "again", won: 5, lost: 4, afterWonPct: 0, afterLostPct: 0, enough: false, stated: false, p: null }] }, ...more,
  });
  const show = (r: WalletReport) => renderToStaticMarkup(<WalletCard data={r} />).replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
  it("is a block this app draws", () => { expect(isKnownBlock("lab_wallet", 1)).toBe(true); });
  it("puts the result after fees first, with how many trades and when", () => {
    const text = show(report());
    expect(text).toContain("After fees -$437.21 latest 132 closed trades in 4 markets, 1 Nov 2026 to 24 Dec 2026"); expect(text).toContain("Before fees -$327.10 Fees $110.11 Funding, included -$3.20 Trades won 38 % Without the best trade -$648.20 Liquidated 43 of 132");
    expect(text).toContain("Winners held, median 14 h Losers held, median 6 h 18 min Open now, not counted 0"); expect(text).toContain("2 trades that Phoenix's history holds only in part are left out of the times and habits.");
  });
  it("lists only what stands out as a habit, and says what the rest is", () => {
    const text = show(report());
    expect(text).toContain("Trades against the last 24 hours 95 % of 85 entries"); expect(text).toContain("Could be chance: trading with or against the last hour; holding losers or winners longer."); expect(text).toContain("Too few trades to tell: coming back soon after a loss.");
    expect(text).toContain("Checked on 85 of 130 trades"); expect(text).not.toContain("Holds winning trades longer");
  });
  it("has words for no habit, too few trades and a check that did not run", () => {
    const h = report().habits!, all = (more: object) => ({ ...h, checks: h.checks.map((c) => ({ ...c, stated: false, ...more })) });
    expect(show(report({ habits: all({ enough: true }) }))).toContain("None of those checked."); const few = show(report({ habits: all({ enough: false }) }));
    expect(few).toContain("Too few trades to tell."); expect(few).not.toContain("Checked on"); expect(show(report({ habits: null, openNow: null }))).toMatch(/Not known.*could not be checked right now/);
  });
  it("the ideas say that a wallet can be pasted", () => { expect(renderToStaticMarkup(<LabIdeas data={ideas(emptyLab(), "", "en", true)} disabled={false} onUse={() => {}} onPrompt={() => {}} />)).toContain("Paste a Solana address"); });
});
