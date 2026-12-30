// Where a strategy card stands in the chat, what is left of it when it changes, its few lines, its versions, and what the
// sidebar lists (docs/specs/strategy-builder.md section 17). Pure functions, no browser.
import { describe, expect, it } from "vitest";
import { ruleChanges, TEMPLATES, type SavedStrategies, type SavedStrategy, type SimSummary } from "@4lpha/strategy-engine";
import type { Item } from "@/components/copilot/Copilot";
import { balanceOf, isListed, matches, nextSort, ordered, rangesOf, together, within } from "@/lib/lab/strategies";
import { bare, brief, changesOfCard, changesOfRules, changeText } from "@/lib/lab/brief";
import { draftFrom } from "@/lib/lab/check";
import { draftOf } from "@/lib/lab/draft";
import { sidebarOf } from "@/lib/lab/sidebar";
import { cardData, emptyLab, put, type LabCardData } from "@/lib/lab/state";
import { cardsIn, cardShown, cutAfter, keyOf, pickedText, withCard, withKept, withMore, withOpened, withTap, withText } from "@/lib/lab/thread";
import { versionRows } from "@/lib/lab/versions";

const T = Date.UTC(2026, 11, 29), S1 = "s_1", S2 = "s_2";
const often = (entries: number) => ({ from: T - 1, to: T, entries });
/** Without the name of its list, which is another one for every call here. */
const make = (text = "Buy BTC when RSI is below 30 on 4h", more: Partial<LabCardData> = {}): LabCardData => { const { list: _, ...d } = cardData(put(emptyLab(), draftFrom({ conditions: [{ block: "rsi_level", params: { low: 30 }, words: "RSI is below 30" }] }, text, "c1"))); return { ...d, ...more }; };
const user = (text: string): Item => ({ id: `u${text}`, kind: "user", text }), says = (text: string): Item => ({ id: `a${text}`, kind: "assistant", text });
const at = (data: LabCardData): Item => ({ id: `k${data.id}${data.version}`, kind: "block", namespace: "sigma", blockType: "lab_card", version: 1, data });
const shape = (items: readonly Item[]) => items.map((x) => (x.kind === "block" ? `card ${(x.data as LabCardData).version}` : x.kind === "lab_log" ? `log ${x.text}` : x.kind === "user" || x.kind === "assistant" ? `${x.kind}: ${x.text}` : x.kind));
const ids = { log: "l", card: "k", user: "u" };

describe("Sigma's answer and its card", () => {
  it("puts the sentence above the card of the same answer, and only there", () => {
    const one = withText([user("hi"), at(make())], says("Here it is.")); expect(shape(one)).toEqual(["user: hi", "assistant: Here it is.", "card 1"]);
    expect(shape(withText(one, says("More.")))).toEqual(["user: hi", "assistant: Here it is.", "assistant: More.", "card 1"]); expect(shape(withText([at(make()), user("next")], says("Sure.")))).toEqual(["card 1", "user: next", "assistant: Sure."]);
  });
  it("moves a changed card down to the message that changed it", () => {
    expect(shape(withCard([user("a"), at(make()), user("b")], make(undefined, { version: 2 }), "n"))).toEqual(["user: a", "user: b", "card 2"]); expect(shape(withCard([at(make())], make(undefined, { id: "c2" }), "n"))).toEqual(["card 1", "card 1"]);
  });
  it("keeps the switch with the card, and what was counted only for the same rules", () => {
    const old = at(make(undefined, { hide: true, activity: often(7) })), of = (more: Partial<LabCardData>) => cardsIn(withCard([old], make(undefined, more), "n"))[0]!;
    expect([of({}).hide, of({}).activity?.entries, of({ version: 2 }).hide, of({ version: 2 }).activity]).toEqual([true, 7, true, null]); expect(of({ saved: { version: 1, by: "x", strategy: S1, run: { id: "r_1" } } }).hide).toBe(true); expect(of({ hide: false }).hide).toBe(false);
    expect(cardsIn(withMore([old], make(), { hide: false, activity: often(2) }))[0]).toMatchObject({ hide: false, activity: { entries: 2 } }); expect(cardsIn(withMore([old], make(undefined, { version: 2 }), { activity: often(2) }))[0]!.activity!.entries).toBe(7);
  });
});

describe("a tap", () => {
  const items = [user("a"), says("One question is open."), at(make())];
  it("that makes a version goes to the end, with what was picked", () => {
    expect(shape(withTap(items, make(), { card: make(undefined, { version: 2 }) }, "Swing", ids))).toEqual(["user: a", "assistant: One question is open.", "log Swing", "card 2"]);
    expect(shape(withTap([...items, user("b")], make(), { card: make(undefined, { version: 2 }) }, null, ids))).toEqual(["user: a", "assistant: One question is open.", "user: b", "card 2"]);
  });
  it("on the same version stays where it is, and keeps what was counted", () => {
    const on = [at(make(undefined, { activity: often(3) })), user("b")], got = withTap(on, make(), { card: make(undefined, { error: "Busy." }) }, null, ids);
    expect(shape(got)).toEqual(["card 1", "user: b"]); expect(cardsIn(got)[0]).toMatchObject({ error: "Busy.", activity: { entries: 3 } });
  });
  it("does not take the card away with a later message that is written again", () => {
    const first = withCard([user("a")], make(), "n"), moved = withTap([...first, user("b"), says("Sure.")], make(), { card: make(undefined, { version: 2 }) }, "You picked Swing", ids);
    expect(shape(moved)).toEqual(["user: a", "user: b", "assistant: Sure.", "log You picked Swing", "card 2"]); expect(shape(cutAfter(moved, 1))).toEqual(["user: a", "user: b", "card 2"]);
    // The message that made the card is written again: the card was its answer.
    expect(shape(cutAfter(moved, 0))).toEqual(["user: a"]);
    // Kept from before cards knew their message.
    const old = withTap([user("a"), at(make()), user("b")], make(), { card: make(undefined, { version: 2 }) }, "x", ids); expect(shape(cutAfter(old, 1))).toEqual(["user: a", "user: b", "card 2"]);
  });
  it("that failed, came late or met a newer card changes no place", () => {
    expect(cardsIn(withTap(items, make(), { error: "No." }, "Swing", ids))[0]).toMatchObject({ version: 1, error: "No." }); const newer = [at(make(undefined, { version: 3 }))];
    expect(shape(withTap(newer, make(), { card: make(undefined, { version: 2 }) }, "x", ids))).toEqual(["card 3"]); expect(shape(withTap(items, make(), { card: make(undefined, { version: 4 }), stale: true }, "Swing", ids))).toEqual(["user: a", "assistant: One question is open.", "card 4"]);
    expect(shape(withTap(items, make(undefined, { id: "c9" }), { card: make(undefined, { id: "c9" }) }, "x", ids))).toEqual(shape(items));
  });
  it("is told in the words of its button", () => {
    const open = make(), done = make("Buy BTC when RSI is below 30 on 4h, stop 3%"), named = (card: LabCardData, tap: Record<string, unknown> & { action: string }) => pickedText(card, tap);
    expect(named(open, { action: "answer", question: "close", option: "swing" })).toBe("You picked Swing"); expect(named(open, { action: "answer", question: "close", option: "never" })).toBe("You picked Never"); expect(named(done, { action: "preset", preset: "let-it-run" })).toBe("You picked Let it run");
    expect(named(done, { action: "timeframe", timeframe: "1h" })).toBe("You picked 1h candles"); expect(named(done, { action: "leverage", leverage: 3 })).toBe("You picked 3x leverage"); expect(named(done, { action: "remove", path: "exit.stop" })).toBe("You removed Stop loss: 3 % of price"); expect(named(done, { action: "back", to: 2 })).toBe("You went back to earlier rules");
    expect([named(done, { action: "odd" }), named(done, { action: "preset", preset: "odd" })]).toEqual([null, null]);
  });
});

describe("a saved strategy that is opened", () => {
  const kept = (version: number, more: Partial<LabCardData> = {}) => make(undefined, { version, saved: { version, by: "x", strategy: S1, run: null }, ...more });
  it("is one card in the chat, whichever version was in hand", () => {
    const items = [user("a"), at(kept(5)), at(make(undefined, { id: "c7" }))], got = withOpened(items, kept(2, { id: "c2" }), "Open version 2.", ids);
    expect(shape(got)).toEqual(["user: a", "card 1", "user: Open version 2.", "card 2"]); expect(cardShown(got, "/c2")!.version).toBe(2);
  });
  it("only comes on show when it is there already as it is", () => { const items = [at(kept(2, { activity: often(4) })), user("b")]; const got = withOpened(items, kept(2), null, ids); expect(shape(got)).toEqual(["card 2", "user: b"]); expect(cardsIn(got)[0]!.activity).not.toBeNull(); });
  it("leaves another strategy alone that had the same card id", () => {
    // The server's list of cards began again, so its "c1" is not the "c1" on screen.
    const other = make(undefined, { version: 2, list: "aaaaaaaa", activity: often(99) }), got = withOpened([at(other)], kept(2, { list: "bbbbbbbb" }), "Open.", ids); expect(shape(got)).toEqual(["card 2", "user: Open.", "card 2"]); expect(cardsIn(got)[1]!.activity).toBeNull();
    expect(shape(withCard([at(other)], make(undefined, { list: "bbbbbbbb" }), "n"))).toEqual(["card 2", "card 1"]); expect(shape(withTap(got, other, { error: "Old." }, null, ids))).toEqual(shape(got)); expect(cardsIn(withTap(got, other, { error: "Old." }, null, ids)).map((d) => d.error)).toEqual(["Old.", null]);
    expect(cardShown(got, keyOf(other))).toMatchObject({ list: "aaaaaaaa" });
    // A card from before lists were named is the same one when its id is.
    expect(shape(withCard([at(make())], make(undefined, { version: 2, list: "bbbbbbbb" }), "n"))).toEqual(["card 2"]);
  });
  it("counts as a message only when the server wrote one down, so that messages can still be edited", () => {
    expect(shape(withOpened([user("a"), at(kept(2))], kept(1, { id: "c2" }), null, ids))).toEqual(["user: a", "card 1"]);
    // The server began again: its message is new, what was counted stays with its rules.
    const back = withOpened([user("a"), at(kept(2, { activity: often(1), list: "aaaaaaaa" }))], kept(2, { list: "bbbbbbbb" }), "Open.", ids); expect(shape(back)).toEqual(["user: a", "user: Open.", "card 2"]); expect(cardsIn(back)[0]!.activity).not.toBeNull();
  });
  it("a save never goes back to an older card", () => { expect(cardsIn(withKept([at(make())], kept(4)))[0]!.version).toBe(4); expect(cardsIn(withKept([at(make(undefined, { version: 6 }))], kept(4)))[0]!.version).toBe(6); });
  it("the one on show is the one that was opened, else the last", () => { const items = [at(make()), at(make(undefined, { id: "c2", version: 7 }))]; expect([cardShown(items, null)!.id, cardShown(items, "/c1")!.id, cardShown(items, "gone")!.id, cardShown([user("a")], null)]).toEqual(["c2", "c1", "c2", null]); });
});

describe("a strategy in a few lines", () => {
  const lines = (d: Pick<LabCardData, "rows" | "presets" | "question">) => brief(d).map((l) => `${l.label}: ${l.text}`);
  it("reads every ready strategy without side notes, in at most three lines", () => {
    for (const t of TEMPLATES) { const got = lines(cardData(put(emptyLab(), draftOf(t.spec, "c1", "template", t.id)))); expect(got).toHaveLength(3); for (const l of got) { expect(l).not.toMatch(/\(short:|still counts|of margin|\u2014/); expect((l.match(/\(/g) ?? []).length).toBe((l.match(/\)/g) ?? []).length); } }
    expect(lines(cardData(put(emptyLab(), draftOf(TEMPLATES.find((t) => t.id === "trend-rider")!.spec, "c1", "template"))))).toEqual(["Trades: BTC, ETH, SOL when EMA 20 crosses above EMA 50 and the price is above SMA 50 on daily bars, on 4h candles; shorts on the opposite", "Exits: Stop 2x ATR 14 (14 bars of 4h), keeps gains from +2.4 %", "Size: Risks 3 % of equity each, up to 5x, at most 3 positions at once"]);
  });
  it("says of Trend Keeper that only the turn of the trend closes it", () => {
    const card = cardData(put(emptyLab(), draftOf(TEMPLATES.find((t) => t.id === "trend-keeper")!.spec, "c1", "template"))); expect(card.question).toBeNull();
    expect(lines(card)).toEqual(["Trades: BTC, ETH, SOL when EMA 20 is above EMA 50, on 4h candles; shorts on the opposite", "Exits: Closes when EMA 20 is below EMA 50, no stop loss", "Size: 30 % of equity each, 1x, at most 3 positions at once"]);
  });
  it("says what is not chosen, and what closes nothing", () => {
    expect(lines(make("buy when RSI is below 30"))).toEqual(["Buys: a market not chosen yet when RSI 14 is below 30, on 4h candles", "Exits: Not chosen yet", "Size: 30 % of equity each, 1x, at most 1 position at once"]); expect(lines({ ...make(), question: null })[1]).toBe("Exits: Nothing closes a position by itself"); expect(lines(make())[1]).toBe("Exits: Not chosen yet");
    expect(lines(make("Buy BTC when RSI is below 30 on 4h, take profit 6%"))[1]).toBe("Exits: Take profit 6 %, no stop loss");
  });
  it("leaves out whole brackets only", () => { expect(bare("MACD (12, 26, 9) is above its line (short: MACD (12, 26, 9) is below its line) on daily bars")).toBe("MACD (12, 26, 9) is above its line on daily bars"); expect(bare("5 % of price (15 % of margin at 3x)")).toBe("5 % of price"); expect(bare("2x ATR 14 (14 bars of 4h)")).toBe("2x ATR 14 (14 bars of 4h)"); });
  it("tells a change in a few words, from the chat and from the lab alike", () => {
    const { spec } = TEMPLATES.find((t) => t.id === "turtle-daily")!, other = { ...spec, timeframe: "4h" as const, exit: { ...spec.exit, stop: { pct: 6 } }, sizing: { marginPct: 40, leverage: 5 } };
    expect(changesOfRules(ruleChanges(spec, other)).map(changeText)).toEqual(["Candles 1d to 4h", "Stop loss 3.33 % to 1.2 %", "Leverage 3x to 5x"]);
    expect(changesOfCard([{ label: "Take profit", before: "6 % of price", after: "Removed" }, { label: "Keep gains", before: "None", after: "Once a position is up 10 / 20 / 35 % of price, keeps 30 / 30 / 50 % of the best gain" }]).map(changeText)).toEqual(["Take profit removed", "Keep gains changed"]);
    const exits = [{ label: "Stop loss", before: "8 % of price", after: "1.2 % of price" }, { label: "Close after", before: "None", after: "After 2 days" }]; expect(changesOfCard([{ label: "Candles", before: "4h", after: "1h" }, ...exits], "Quick bounce").map(changeText)).toEqual(["Exits Quick bounce", "Candles 4h to 1h"]);
  });
});

const run = (more: Partial<SimSummary> = {}): SimSummary => ({ id: "r_1", strategy: S1, version: 3, changing: false, editedAt: null, name: "RSI", timeframe: "4h", symbols: ["BTC"], status: "running", startedAt: T, endedAt: null, endedBy: null, equity: 1000, returnPct: 1.5, maxDrawdownPct: 0, trades: 0, winPct: null, open: 0, openPct: 0, liquidations: 0, note: null, checkedAt: null, fired: false, nextAt: null, ...more });
const strategy = (more: Partial<SavedStrategy> = {}): SavedStrategy => ({ id: S1, name: "RSI", createdAt: T, updatedAt: T, versions: [{ version: 3, name: "RSI", createdAt: T + 3, text: "", changes: [{ path: "exit.stop", before: "8 % of price", after: "5 % of price" }] }, { version: 1, name: "RSI", createdAt: T + 1, text: "", changes: null }], run: run(), private: false, place: "public", entry: null, from: null, ...more });

describe("the edit history in the panel", () => {
  it("joins the edits of the chat with the saved ones", () => {
    const data = make(undefined, { version: 4, changes: [{ label: "Candles", before: "1h", after: "4h" }], past: [{ version: 3, preset: null, changes: [], saved: true }, { version: 2, preset: null, changes: [] }], saved: { version: 3, by: "x", strategy: S1, run: null } });
    expect(versionRows(data, strategy()).map((r) => [r.version, r.act, r.saved, r.at, r.changes.map(changeText).join()])).toEqual([[4, "now", false, null, "Candles 1h to 4h"], [3, "open", true, T + 3, "Stop loss 8 % to 5 %"], [2, "use", false, null, ""], [1, "open", true, T + 1, ""]]);
    const { past: _, ...old } = data; expect(versionRows(old, null).map((r) => r.version)).toEqual([4]);
  });
  it("does not mix rules of this chat with others that another chat saved under the same number", () => {
    const data = make(undefined, { version: 3, past: [{ version: 1, preset: null, changes: [], saved: true }], saved: { version: 1, by: "x", strategy: S1, run: null } }), rows = versionRows(data, strategy());
    expect(rows.map((r) => [r.version, r.act, r.saved, r.at])).toEqual([[3, "now", false, null], [3, "open", true, T + 3], [1, "open", true, T + 1]]);
  });
  it("shows another wallet nothing as saved", () => { expect(versionRows(make(undefined, { saved: { version: 1, by: "x", strategy: S1, run: null } }), null, true)[0]!.saved).toBe(false); expect(versionRows(make(undefined, { saved: { version: 1, by: "x", strategy: S1, run: null } }), null)[0]!.saved).toBe(true); });
});

describe("a strategy is one thing", () => {
  const ended = { status: "ended" as const, endedAt: T }, shows = (s: SavedStrategy) => (["all", "running", "ended", "public"] as const).map((x) => matches(s, x));
  it("is public only while it runs, is not private and has rules of its own", () => {
    expect(shows(strategy())).toEqual([true, true, false, true]); expect(shows(strategy({ run: null }))).toEqual([true, false, false, false]); expect(shows(strategy({ run: run(ended) }))).toEqual([true, false, true, false]);
    for (const s of [strategy({ private: true, place: "private" }), strategy({ place: "same" }), strategy({ place: "hidden" })]) expect(isListed(s)).toBe(false);
  });
  it("is in the order asked for, one without a simulation last", () => {
    const a = strategy({ updatedAt: T - 5, run: run({ returnPct: 9 }) }), b = strategy({ id: S2, run: run({ returnPct: 1 }) }), none = strategy({ id: "s_3", updatedAt: T - 9, run: null }), nothing = strategy({ id: "s_4", updatedAt: T - 8, run: null });
    const ids = (sort: Parameters<typeof ordered>[1]) => ordered([none, nothing, b, a], sort).map((x) => x.id);
    expect(ids(null)).toEqual([S2, S1, "s_4", "s_3"]); expect(ids({ by: "return", up: false })).toEqual([S1, S2, "s_4", "s_3"]); expect(ids({ by: "return", up: true })).toEqual([S2, S1, "s_4", "s_3"]);
    // A press: the high end, the low end, and back to what was changed last.
    const one = nextSort(null, "win"), two = nextSort(one, "win"); expect([one, two, nextSort(two, "win"), nextSort(two, "drop")]).toEqual([{ by: "win", up: false }, { by: "win", up: true }, null, { by: "drop", up: false }]);
  });
  it("adds up what runs, from 1,000 each", () => {
    const of = (equity: number, more: Partial<SimSummary> = {}) => strategy({ run: run({ equity, ...more }) });
    expect(balanceOf([of(1100), of(980), of(500, ended), strategy({ run: null })])).toEqual({ running: 2, equity: 2080, pnl: 80, pct: 4 }); expect(balanceOf([])).toEqual({ running: 0, equity: 0, pnl: 0, pct: 0 });
  });
  it("draws accounts together without a jump where one begins", () => {
    expect(together([[[0, 1000], [10, 1010], [30, 1030]], [[20, 1000], [30, 990]]])).toEqual([[0, 2000], [10, 2010], [20, 2010], [30, 2020]]); expect(together([])).toEqual([]); expect(together([[], [[5, 1000]]])).toEqual([[5, 1000]]);
  });
  it("offers a period only when it leaves something out", () => {
    const D = 86_400_000, line = (days: number) => Array.from({ length: days * 4 + 1 }, (_, i) => [T + i * D / 4, 1000 + i] as const);
    expect(rangesOf(line(1))).toEqual([]); expect(rangesOf(line(3))).toEqual(["1D", "All"]); expect(rangesOf(line(9))).toEqual(["1D", "1W", "All"]); expect(rangesOf([])).toEqual([]);
    expect(within(line(3), "1D")).toHaveLength(5); expect(within(line(3), "All")).toHaveLength(13); expect(within([[0, 1], [9 * D, 2]], "1D")).toHaveLength(2);
  });
});

describe("the sidebar", () => {
  const chat = (id: string, updatedAt: number, cards: LabCardData[] = []) => ({ id, title: `Chat ${id}`, updatedAt, cards }), kept = (id: string) => make(undefined, { saved: { version: 1, by: "x", strategy: id, run: null } });
  const mine = (...strategies: SavedStrategy[]): SavedStrategies => ({ strategies, running: 0, most: 5, community: { on: false } });
  it("lists a strategy once, with its latest chat, and what is not saved as a draft", () => {
    const got = sidebarOf([chat("old", T - 9, [kept(S1)]), chat("new", T - 1, [make(undefined, { id: "c2" }), kept(S1)]), chat("draft", T + 5, [make()]), chat("talk", T)], mine(strategy()));
    expect(got.strategies.map((s) => [s.name, s.note, s.returnPct, s.chat, s.saved?.version ?? null])).toEqual([["RSI level, BTC", "draft", null, "draft", null], ["RSI", null, 1.5, "new", 3]]); expect(got.chats.map((c) => c.id)).toEqual(["talk", "old"]);
  });
  it("shows the simulation it has", () => {
    expect(sidebarOf([], mine(strategy({ run: run({ returnPct: -2 }) }))).strategies[0]).toMatchObject({ returnPct: -2, note: null, live: true, chat: null }); expect(sidebarOf([], mine(strategy({ run: null }))).strategies[0]).toMatchObject({ returnPct: null, note: "saved", live: false });
    expect(sidebarOf([], mine(strategy({ run: run({ status: "ended", endedAt: T }) }))).strategies[0]).toMatchObject({ returnPct: null, note: "ended", live: false });
  });
  it("reads a card from before cards could be saved", () => {
    const { saved: _, activity: _a, same: _s, ...old } = make(); expect(cardsIn([at(old as LabCardData)])[0]).toMatchObject({ saved: null, activity: null, same: false }); expect(sidebarOf([chat("a", T, [old as LabCardData])], mine(strategy())).strategies.map((s) => s.note)).toEqual(["draft", null]);
  });
  it("does not claim a draft is one when nobody is signed in, and knows an older card by its simulation", () => {
    expect(sidebarOf([chat("a", T, [kept(S1)])], null).strategies[0]).toMatchObject({ note: "saved", saved: null, chat: "a" });
    expect(sidebarOf([chat("a", T, [make(undefined, { saved: { version: 1, by: "x", run: { id: "r_1" } } })])], mine(strategy())).strategies).toHaveLength(1);
    // Deleted meanwhile: what is left is the card in this browser.
    expect(sidebarOf([chat("a", T, [kept("s_gone")])], mine()).strategies[0]).toMatchObject({ note: "draft", chat: "a" });
  });
});
