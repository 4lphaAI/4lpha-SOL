// "Long the 5 strongest, short the 5 weakest" in the chat (docs/specs/strategy-builder.md section 22.6): one rule for both
// groups, whatever the model makes of it, with the places, the size and the way out that belong to it.
import { COINS, cardSentence, STOCKS, TEMPLATES, type Spec } from "@4lpha/strategy-engine";
import { describe, expect, it } from "vitest";
import { useTemplate } from "@/lib/lab/actions";
import { brief } from "@/lib/lab/brief";
import { draftFrom, type Proposal } from "@/lib/lab/check";
import { answer, checked, draftOf, locked, nextQuestion, rowsOf, type Draft } from "@/lib/lab/draft";
import { basketOf, backOf, groupsOf, rhythmOf } from "@/lib/lab/groups";
import { cardData, emptyLab, put } from "@/lib/lab/state";
import { read } from "@/lib/lab/text";
import { ideas, wasOrder } from "@/lib/lab/tools";

const c = (block: string, params: Record<string, unknown>, words: string) => ({ block, params, words });
const make = (text: string, args: Proposal = {}, base?: Draft) => draftFrom(args, text, "c1", base);
const row = (d: Draft, path: string) => rowsOf(d).find((r) => r.path === path)?.text;
const rule = (d: Draft) => d.entry[0]?.[0]?.condition.params;
const out = (d: Draft) => d.signals.map((s) => [s.condition.block, s.condition.is, s.condition.params.count]);
const both = "long 5 coin mạnh nhất, short 5 coin yếu nhất trong 14 ngày";

describe("two groups in the user's words", () => {
  const of = (s: string) => { const g = groupsOf(read(s)); return g && [g.strong, g.weak, g.against]; };
  it.each([
    [both, [5, 5, false]], ["rổ coin 5 mạnh 5 yếu", [5, 5, false]], ["ro coin 5 manh/5 yeu", [5, 5, false]], ["long top 5, short bottom 5 over 7 days", [5, 5, false]], ["long five strongest coins, short five weakest", [5, 5, false]],
    ["long/short 5 mạnh 5 yếu", [5, 5, false]], ["buy 5 best performing coins, sell 5 worst performing coins", [5, 5, false]], ["short the 3 strongest and buy the 3 weakest coins", [3, 3, true]], ["bán khống 4 coin mạnh nhất, mua 4 coin yếu nhất", [4, 4, true]],
    ["mua năm con mạnh nhất", [5, null, false]], ["quét 5 coin yếu nhất 24h rồi short", [null, 5, false]], ["mua 5 coin giảm mạnh nhất 24h", [null, 5, false]], ["long 5 coin tăng đều nhất", [5, null, false]], ["strongest 3 coins of the week", [3, null, false]],
    // A verb may stand behind its group.
    ["5 strongest long, 5 weakest short", [5, 5, false]], ["5 strongest: long, 5 weakest: short", [5, 5, false]], ["top 5 long, bottom 5 short", [5, 5, false]], ["5 mạnh long, 5 yếu short", [5, 5, false]], ["pick the 5 strongest to buy and the 5 weakest to short", [5, 5, false]],
    ["5 coin mạnh nhất 7 ngày thì long, 5 coin yếu nhất thì short", [5, 5, false]], ["5 strongest short, 5 weakest long", [5, 5, true]], ["short 5 mạnh long 5 yếu", [5, 5, true]],
    // "Top 5" belongs to the longer phrase around it.
    ["short the top 5 losers of the last 24h", [null, 5, false]], ["mua top 5 coin giảm mạnh nhất 24h", [null, 5, false]], ["bán khống top 5 coin yếu nhất 7 ngày", [null, 5, false]], ["the 5 coins with the smoothest uptrend", [5, null, false]], ["long 4 con đầu bảng, short 4 con cuối bảng", [4, 4, false]],
    ["mua ba coin mạnh nhất", [3, null, false]], ["long the ten strongest coins", [10, null, false]], ["long the strongest coin, short the 3 weakest", [1, 3, false]], ["đổi 5 mạnh 5 yếu thành 3 mạnh 3 yếu", [3, 3, false]], ["change the 5 strongest to 3", [3, null, false]],
    ["long the 5 strongest coins, but skip the 5 weakest", [5, null, false]], ["buy the 5 strongest coins, sell one when it becomes one of the 5 weakest", [5, null, false]],
    ["bán khống 5 coin tăng giá mạnh nhất 7 ngày", [5, null, false]], ["mua 5 coin bị giảm giá mạnh nhất 7 ngày", [null, 5, false]], ["short 5 coin đang mạnh nhất", [5, null, false]], ["buy the 5 coins that have been weakest over 7 days", [null, 5, false]], ["short the 5 coins that rose the most", [5, null, false]], ["buy the 5 coins that fell the most", [null, 5, false]],
    // "Đồng" is a coin and "đóng" closes, "rồi" is then and "rời" leaves, "bộ" is a set and "bỏ" drops.
    ["khi đồng nào thuộc 5 đồng mạnh nhất thì mua", [5, null, false]], ["khi dong nao thuoc 5 dong manh nhat thi mua", [5, null, false]], ["xếp hạng 30 coin rồi top 5 mạnh nhất thì long, top 5 yếu nhất thì short", [5, 5, false]], ["bộ 5 coin mạnh nhất và 5 coin yếu nhất", [5, 5, false]], ["bán khống khi coin thuộc 5 coin yếu nhất", [null, 5, false]],
    ["when a coin is one of the 5 weakest, sell it short", [null, 5, false]], ["long the 5 strongest coins instead of the 5 weakest", [5, null, false]], ["long the 5 strongest coins, sell a coin when it drops to the bottom 10", [5, null, false]], ["5 mạnh 5 yếu nhưng bỏ BTC", [5, 5, false]],
    // What the accents stand for is kept: "dùng" is still using, "mà" ends nothing. A word about closing in front of a group counts more than "then buy" behind it.
    ["mua 5 coin mạnh nhất, không dùng 5 coin yếu nhất", [5, null, false]], ["mua 5 coin mạnh nhất, nếu mà nó thuộc 5 coin yếu nhất thì bán", [5, null, false]], ["short the 5 weakest coins, cover when one gets into the 5 strongest, then short the next one", [null, 5, false]],
    ["buy a coin when it is one of the 5 strongest and sell it when it is not one of the 8 strongest", [5, null, false]], ["buy the 5 strongest coins, sell once a position has lost most of its gain", [5, null, false]],
  ] as const)("%s", (text, want) => { expect(of(text)).toEqual(want); });
  it.each(["long the strongest of BTC, ETH and SOL over 7 days", "top 5 coins by volume, RSI below 30", "coin mạnh nhất 7 ngày", "mua mạnh nhất 24h", "never short the 5 weakest", "đừng mua 5 coin yếu nhất", "stop 5%, strongest coin", "long BTC, tối đa 5 lệnh", "close when it leaves the 8 strongest", "RSI 14 mạnh",
    "pause after 3 losers in a row", "no more than 2 losers a day", "long BTC after 3 strong green candles, exit after 2 weak ones", "bounces off the 3 strongest support levels", "mua coin mạnh nhất năm nay", "long con mạnh nhất sau 3 ngày thì đóng", "trade the top 10 coins by volume but skip the bottom 5",
    "close when it is not one of the 8 strongest anymore", "khi nó không nằm trong 8 coin mạnh nhất nữa thì đóng", "sell when it is one of the 5 weakest", "bỏ 5 coin yếu nhất đi", "stop shorting the 5 weakest", "giữ khi còn trong 8 coin mạnh nhất", "close the 2 weakest positions first", "long the 10 biggest coins, but not the 3 weakest", "don't close when it leaves the 8 strongest",
    "top 10 coin nào mạnh nhất thì long", "of the 10 coins which is the strongest, buy it", "use 3 instead of the 5 strongest", "khi một coin rớt khỏi 10 coin mạnh nhất thì mua coin khác thay vào", "close when it leaves the 8 strongest or the 8 weakest"])("no group with a number: %s", (text) => { expect(of(text)).toBeNull(); });
  it("how far back, in words", () => {
    const of = (s: string) => backOf(read(s))?.hours; expect([of("of the past week"), of("tháng qua"), of("over two weeks"), of("ba tuần qua"), of("today"), of("every week"), of("after two weeks"), of("ba con, sau tuần"), of("weeks")]).toEqual([168, 720, 336, 504, 24, undefined, undefined, undefined, undefined]);
  });
  it("how often, and when a position leaves or gets into a group", () => {
    const days = (s: string) => rhythmOf(read(s))?.days, left = (s: string) => { const x = basketOf(read(s)).leave; return x === null ? undefined : x.count; }, reached = (s: string) => { const x = basketOf(read(s)).reach; return x && [x.count, x.which]; };
    expect([days("mỗi ngày xếp hạng lại"), days("rebalance daily"), days("rank again"), days("rebalance every 2 days"), days("xếp lại hàng tuần"), days("2 ngày một lần"), days("every other day"), days("tối đa 3 lệnh mỗi ngày"), days("at most 3 trades a day"), days("mất 5% mỗi ngày thì nghỉ"), days("mỗi tuần tối đa 5 lệnh")]).toEqual([1, 1, null, 2, 7, 2, 2, undefined, undefined, undefined, undefined]);
    expect([left("close when it drops out of the top 8"), left("đóng khi rớt khỏi top 8"), left("no longer one of the 8 strongest"), left("không còn thuộc 8 coin mạnh nhất"), left("khi nó rời nhóm"), left("rớt top 10 thì bán"), left("hold while it is among the 8 strongest"), left("giữ khi còn trong top 8"), left("leave after the first 10"), left("khi nó không nằm trong 8 coin mạnh nhất nữa"), left("khi nào tụt xuống dưới top 9 thì thoát"), left("not in the top 10 anymore")]).toEqual([8, 8, 8, 8, null, 10, 8, 8, 10, 8, 9, 10]);
    expect([left("con nào không nằm trong 8 con mạnh nhất thì đóng"), left("coins that are not in the 10 strongest get sold"), left("don't sell until it leaves the 8 strongest"), left("không bán non mà chỉ bán khi rời top 8"), left("sell when it leaves the top 10, then buy the replacement")]).toEqual([8, 10, 8, 8, 10]);
    for (const s of ["close when RSI falls below 50", "out at 5% profit", "no trades outside 8 to 16 UTC", "chọn ra top 5 coin mạnh nhất", "don't close when it leaves the top 8 any more", "không đóng khi rời top 8 nữa", "but not the 3 weakest", "the 5 strongest coins out of the top 20 by volume"]) expect(left(s), s).toBeUndefined();
    expect([reached("sell when it is one of the 5 weakest"), reached("đóng khi nó thuộc 5 coin yếu nhất"), reached("buy it when it is one of the 5 strongest")]).toEqual([[5, "weak"], [5, "weak"], null]);
  });
  it("a long text of the same word is read at once", () => {
    const at = performance.now(); for (const w of ["coin ", "đồng ", "look back ", "lookback "]) make(`mua 5 đồng mạnh nhất ${w.repeat(200)}x 7 ngày, cắt lỗ 5%`); expect(performance.now() - at).toBeLessThan(1500);
  });
  it("is never an order", () => { for (const s of [both, "buy the 5 strongest coins", "long 5 mạnh short 5 yếu", "long 5 strongest"]) expect(wasOrder(s), s).toBe(false); });
});

describe("the card they make", () => {
  const ways: [string, Proposal][] = [
    ["as the block", { direction: "both", conditions: [c("top_bottom", { count: 5, hours: 336 }, both)] }],
    ["as two rules", { direction: "both", conditions: [c("leader", { hours: 336 }, "5 coin mạnh nhất"), c("leader", { hours: 336 }, "short 5 coin yếu nhất trong 14 ngày")] }],
    ["as a scan and a missing part", { direction: "long", scan: { top: 5, rankBy: "change" }, conditions: [], unsupported: ["short 5 coin yếu nhất"] }],
    ["as nothing at all", {}],
  ];
  it.each(ways)("is the same however the model sends it: %s", (_, args) => {
    const d = make(both, args);
    expect(rule(d)).toEqual({ count: 5, hours: 336, measure: "move", mode: "with" }); expect(d.entry.flat()).toHaveLength(1); expect([d.direction, d.timeframe, d.gaps, d.questions]).toEqual(["both", "4h", [], []]);
    expect(d.universe).toEqual({ kind: "list", symbols: COINS }); expect(d.origin.universe?.source).toBe("default"); expect(d.limits).toEqual({ maxPositions: 10, maxSameSide: 5 }); expect(d.sizing).toEqual({ marginPct: 9, leverage: 1 });
    const q = nextQuestion(d)!; expect([q.id, q.options[0]!.label]).toEqual(["close", "When it leaves the 8 strongest: a short when it leaves the 8 weakest"]); expect(q.options.map((o) => o.id)).not.toContain("opposite");
    const done = answer(d, "close", "leaves")!; expect(out(done)).toEqual([["top_bottom", "gone", 8]]); expect(locked(done)).toBeNull(); expect(checked(done).ok).toBe(true);
  });
  it("ranking again every day says when it closes, and is no schedule to buy by", () => {
    for (const [text, extra] of [[`${both}, mỗi ngày xếp hạng lại`, { unsupported: ["mỗi ngày xếp hạng lại"] }], ["Long the 5 strongest coins and short the 5 weakest over 14 days, rebalance daily", { timeframe: "1d" }]] as const) {
      const d = make(text, { direction: "both", conditions: [c("top_bottom", { count: 5, hours: 336 }, text.split(",")[0]!)], ...extra }); expect([d.timeframe, d.gaps, nextQuestion(d), out(d)], text).toEqual(["4h", [], null, [["top_bottom", "gone", 5]]]); expect(rule(d)!.hours).toBe(336);
    }
    // "Every day" is when to rank, not how far back, whatever the model makes of it.
    expect(rule(make("mua 5 coin mạnh nhất mỗi ngày", { conditions: [c("top_bottom", { count: 5, hours: 24 }, "5 coin mạnh nhất mỗi ngày")] }))!.hours).toBe(336);
  });
  it("another rhythm is asked about, and DCA stays a missing part", () => {
    const d = make("Long the 5 strongest coins and short the 5 weakest over 14 days, rebalance every 2 days", { conditions: [c("leader", { hours: 48 }, "5 strongest coins")], unsupported: ["rebalance every 2 days"] });
    expect(nextQuestion(d)?.text).toBe('You wrote "every 2 days". The markets are ranked once a day, at 00:00 UTC. Keep that?'); expect([rule(d)!.hours, d.gaps]).toEqual([336, []]); expect(locked(answer(d, "rhythm", "daily")!)).toBeNull();
    expect(make("DCA into the 5 strongest coins every week", {}).gaps.map((g) => g.words)).toEqual(["DCA"]);
  });
  it("a number for leaving is the user's", () => {
    const d = make("long 5 strong / short 5 weak over 30 days, close when out of the top 9", { exitWhen: [c("top_bottom", { count: 9 }, "out of the top 9")] }); expect([rule(d)!.hours, out(d), nextQuestion(d)]).toEqual([720, [["top_bottom", "gone", 9]], null]);
    const low = make("long 5 strong / short 5 weak, close when out of the top 3"); expect(nextQuestion(low)?.id).toBe("fix:exit.when.0.params.count"); expect(out(answer(low, "fix:exit.when.0.params.count", "nearest")!)).toEqual([["top_bottom", "gone", 5]]);
  });
  it("a group that is only named for closing is no group to open", () => {
    const buy = make("Buy the 5 strongest coins over 7 days, sell one when it becomes one of the 5 weakest", { direction: "long", conditions: [c("top_bottom", { count: 5, hours: 168 }, "the 5 strongest coins over 7 days")], exitWhen: [c("top_bottom", { count: 5 }, "it becomes one of the 5 weakest")] });
    expect([buy.direction, buy.limits.maxPositions, rule(buy), out(buy), buy.signals[0]!.condition.params.mode, nextQuestion(buy)]).toEqual(["long", 5, { count: 5, hours: 168, measure: "move", mode: "with" }, [["top_bottom", "opposite", 5]], "with", null]);
    const trend = (words: string) => make(`Long BTC, ETH, SOL and HYPE while EMA 20 is above EMA 50, close when it ${words}`, { markets: ["BTC", "ETH", "SOL", "HYPE"], direction: "long", conditions: [c("ma_order", { ma: "ema", fast: 20, slow: 50 }, "EMA 20 is above EMA 50")], exitWhen: [c("top_bottom", { count: 2 }, words)] });
    expect(trend("becomes one of the 2 weakest").entry.flat().map((x) => x.condition.block)).toEqual(["ma_order"]); expect(out(trend("becomes one of the 2 weakest"))).toEqual([["top_bottom", "opposite", 2]]);
    const gone = trend("is no longer one of the 2 strongest"); expect([out(gone), gone.signals[0]!.assumed, row(gone, "exit.when.0")]).toEqual([[["top_bottom", "gone", 2]], ["14 days"], "It is no longer one of the 2 strongest over 14 days"]);
  });
  it("a length that is said twice counts twice", () => {
    const of = (text: string, args: Proposal) => { const d = make(text, { direction: "long", ...args }); return [rule(d)!.hours, d.exit.maxHoldHours ?? d.limits.cooldownHours]; };
    expect([of("Buy the 5 strongest coins over 7 days and hold them for 7 days", { maxHoldHours: 168 }), of("mua 5 coin mạnh nhất 3 ngày, giữ 3 ngày", { maxHoldHours: 72 }), of("Long the 5 strongest coins over 10 days, cooldown 10 days", { cooldownHours: 240 })]).toEqual([[168, 168], [72, 72], [240, 240]]);
  });
  it("a time to hold is not how far back, and one that may be either is asked about", () => {
    const of = (text: string, hours: number) => { const d = make(text, { direction: "long", conditions: [c("top_bottom", { count: 5 }, /5 (?:strongest coins|coin mạnh nhất)/.exec(text)![0])], maxHoldHours: hours, stopPct: 5 }); return [rule(d)!.hours, d.exit.maxHoldHours, d.questions.map((q) => q.id)]; };
    expect([of("mua 5 coin mạnh nhất, 3 ngày thì bán, cắt lỗ 5%", 72), of("Buy the 5 strongest coins for 3 days, then close, stop 5%", 72), of("mua 5 coin mạnh nhất trong 3 ngày rồi bán, cắt lỗ 5%", 72)]).toEqual([[336, 72, []], [336, 72, []], [336, 72, []]]);
    expect([of("Buy the 5 strongest coins over 7 days, stop 5%", 168), of("mua 5 coin mạnh nhất 7 ngày, cắt lỗ 5%", 168)]).toEqual([[168, undefined, []], [168, undefined, ["reads:top_bottom"]]]);
    // "Bán" is what is done with the group here.
    const turned = make("5 coin mạnh nhất 7 ngày thì bán, 5 coin yếu nhất thì mua, cắt lỗ 5%", { direction: "both", stopPct: 5 }); expect([rule(turned), turned.questions]).toEqual([{ count: 5, hours: 168, measure: "move", mode: "against" }, []]);
  });
  it("words that open for code and close for the model are asked about, and the rule to open stays", () => {
    const d = make("coin tụt vào nhóm 10 coin yếu nhất là phải ra ngay", { exitWhen: [c("top_bottom", { count: 10 }, "nhóm 10 coin yếu nhất")] }, answer(make("long 5 coin mạnh nhất trong 14 ngày"), "close", "leaves")!);
    expect([rule(d)!.count, d.direction, out(d), nextQuestion(d)?.text]).toEqual([5, "long", [["top_bottom", "gone", 8], ["top_bottom", "opposite", 10]], 'You wrote "10 coin yếu nhất". Here it closes when it is one of the 10 weakest over 14 days, ranked daily at 00:00 UTC. Keep it?']);
    // A verb of its own leaves no doubt, wherever the model puts the group.
    const both = make("long 5 coin mạnh nhất, short 5 coin yếu nhất", { direction: "both", conditions: [c("top_bottom", { count: 5 }, "5 coin mạnh nhất")], exitWhen: [c("top_bottom", { count: 5 }, "5 coin yếu nhất")] }); expect([both.direction, out(both), both.questions]).toEqual(["both", [], []]);
    // A quote of the whole sentence says nothing about its groups.
    const whole = make("trade 5 strongest vs 5 weakest, out of the top 8 means close, stop 5%", { direction: "both", stopPct: 5, exitWhen: [c("top_bottom", { count: 8 }, "5 strongest vs 5 weakest, out of the top 8 means close")] }); expect([whole.direction, rule(whole)!.count, out(whole), whole.questions]).toEqual(["both", 5, [["top_bottom", "gone", 8]], []]);
    const not = make("Buy BTC, ETH, SOL and HYPE when RSI is below 30 and it is not one of the 2 weakest, stop 5%", { markets: ["BTC", "ETH", "SOL", "HYPE"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 5 }); expect([not.signals, not.gaps.map((g) => g.words)]).toEqual([[], ["2 weakest"]]);
  });
  it("a word about closing and one about opening around a group: the model decides, and without it the user", () => {
    const text = "BTC, ETH, SOL, HYPE: khi EMA 20 cắt lên EMA 50 và coin thuộc 2 coin mạnh nhất thì mua, cắt lỗ 5%", cross = c("ma_cross", { ma: "ema", fast: 20, slow: 50 }, "EMA 20 cắt lên EMA 50"), group = c("top_bottom", { count: 2 }, "coin thuộc 2 coin mạnh nhất"), args = { markets: ["BTC", "ETH", "SOL", "HYPE"], direction: "long", stopPct: 5 };
    const opens = make(text, { ...args, conditions: [cross, group] }); expect([opens.entry.flat().map((x) => x.condition.block), opens.signals, opens.questions]).toEqual([["top_bottom", "ma_cross"], [], []]);
    expect(make(text, { ...args, conditions: [cross] }).questions.map((q) => q.id)).toEqual(["exit-reads:top_bottom"]);
    const front = make("Buy when the price closes above EMA 50 and the coin is one of the 5 strongest, stop 5%", { direction: "long", stopPct: 5, conditions: [c("price_vs_ma", { ma: "ema", period: 50 }, "price closes above EMA 50"), c("top_bottom", { count: 5 }, "one of the 5 strongest")] }); expect([rule(front)!.count, front.signals, front.questions]).toEqual([5, [], []]);
  });
  it("a second group with a word of its own behind it keeps it, and one that is only sold may be a way out", () => {
    const d = make("Buy the 5 strongest, sell when they leave the 8 strongest and the 5 weakest get shorted, stop 5%", { direction: "both", stopPct: 5, conditions: [c("top_bottom", { count: 5 }, "Buy the 5 strongest"), c("top_bottom", { count: 5 }, "the 5 weakest get shorted")], exitWhen: [c("top_bottom", { count: 8 }, "when they leave the 8 strongest")] });
    expect([d.direction, rule(d)!.mode, out(d), d.questions]).toEqual(["both", "with", [["top_bottom", "gone", 8]], []]);
    const ids = (text: string, direction: string) => make(text, { direction, stopPct: 5 }).questions.map((q) => q.id); expect([ids("mua 5 coin mạnh nhất, con nào rơi vào 5 coin yếu nhất thì bán, cắt lỗ 5%", "long"), ids("buy when it is one of the 5 strongest, sell when it is one of the 5 weakest, stop 5%", "both"), ids(`${both}, cắt lỗ 5%`, "long")]).toEqual([["side"], ["side"], []]);
  });
  it("words that code does not know are never on the card without a question", () => {
    const d = make("short the 5 hottest coins over 7 days, stop 5%, take profit 10%", { direction: "short", conditions: [c("top_bottom", { count: 5, hours: 168, mode: "against" }, "the 5 hottest coins over 7 days")], stopPct: 5, takeProfitPct: 10 });
    expect([rule(d), nextQuestion(d)?.id, d.origin.universe?.source]).toEqual([{ count: 5, hours: 168, measure: "move", mode: "against" }, "reads:top_bottom", "default"]);
    const not = make("Long BTC, ETH, SOL and HYPE when RSI is below 30, but not the 2 weakest, stop 5%", { markets: ["BTC", "ETH", "SOL", "HYPE"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 5 });
    expect([not.entry.flat().map((x) => x.condition.block), not.signals, not.gaps.map((g) => g.words)]).toEqual([["rsi_level"], [], ["2 weakest"]]);
  });
  it("other numbers keep their own place", () => {
    const of = (text: string, args: Proposal) => { const d = make(text, { direction: "long", conditions: [c("top_bottom", { count: 5 }, "5 strongest coins")], ...args }); return [rule(d)!.count, rule(d)!.hours, d.limits.cooldownHours, d.exit.maxHoldHours, d.limits.pauseAfterLosses]; };
    expect(of("Long the 5 strongest coins, cooldown 3 days, stop 5%", { cooldownHours: 72, stopPct: 5 })).toEqual([5, 336, 72, undefined, undefined]); expect(of("Long the 5 strongest coins, hold for up to 3 days", { maxHoldHours: 72 })).toEqual([5, 336, undefined, 72, undefined]);
    expect(of("Long the 5 strongest coins over 10 days, pause after 3 losers in a row, stop 5%", { pauseAfterLosses: 3, stopPct: 5 })).toEqual([5, 240, undefined, undefined, 3]); expect(of("Long the 5 strongest coins, no trades outside 8 to 16 UTC, stop 5%", { stopPct: 5 })).toEqual([5, 336, undefined, undefined, undefined]);
    expect(of("the 5 strongest coins that broke their 20 day high", { conditions: [c("top_bottom", { count: 5 }, "5 strongest coins"), c("breakout", { bars: 20 }, "broke their 20 day high")] }).slice(0, 2)).toEqual([5, 336]);
    expect([rule(make("Long the 5 strongest coins of the past week, short the 5 weakest"))!.hours, rule(make("mua 5 coin mạnh nhất tháng này"))!.hours, rule(make("mua 5 coin mạnh nhất 4h qua"))!.hours]).toEqual([168, 720, 4]); expect(nextQuestion(answer(make("mua 5 coin mạnh nhất 4h qua"), "close", "leaves")!)?.options[0]?.label).toBe("Use 24");
  });
  it("the markets the user left out, or cannot be known, are not filled in", () => {
    const less = make("mua 5 coin mạnh nhất trừ BTC và ETH", { scan: { top: 30, rankBy: "volume", exclude: ["BTC", "ETH"] } }); expect(less.universe).toEqual({ kind: "list", symbols: COINS.filter((x) => x !== "BTC" && x !== "ETH") });
    expect(make("Long the 5 strongest of the top 20 coins", { scan: { top: 20, rankBy: "volume" } }).universe).toEqual({ kind: "scan", top: 20, rankBy: "volume" }); expect(nextQuestion(make("Long the 3 strongest memecoins"))?.options.map((o) => o.label)).toEqual(["All 30 coins"]);
    expect(make("Mua 5 cp mạnh nhất 7 ngày").universe).toEqual({ kind: "list", symbols: STOCKS });
  });
  it("the verbs say which group is bought", () => {
    const mode = (text: string, args: Proposal = {}) => { const d = make(text, args); return [d.direction, rule(d)!.mode]; };
    expect([mode("short the 5 strongest coins", { direction: "short" }), mode("mua 5 coin yếu nhất", { direction: "long" }), mode("short 5 coin yếu nhất"), mode("short the 3 strongest and buy the 3 weakest coins")]).toEqual([["short", "against"], ["long", "against"], ["short", "with"], ["both", "against"]]);
    expect(row(make("short the 5 strongest coins"), "entry.0.0")).toBe("It is one of the 5 strongest over 14 days, ranked daily at 00:00 UTC");
    // Without a verb the side is asked, and the group stays the one that was named.
    const open = make("5 coin mạnh nhất 7 ngày"); expect(nextQuestion(open)?.id).toBe("direction"); expect([rule(answer(open, "direction", "long")!)!.mode, rule(answer(open, "direction", "short")!)!.mode]).toEqual(["with", "against"]);
  });
  it("steady climbs only when the user says so", () => {
    expect(rule(make("long 5 coin mạnh nhất", { conditions: [c("top_bottom", { count: 5, measure: "steady" }, "5 coin mạnh nhất")] }))!.measure).toBe("move");
    expect(rule(make("long the 5 steadiest coins over 30 days"))).toMatchObject({ measure: "steady", hours: 720 }); expect(rule(make("mua 5 coin tăng đều nhất"))!.measure).toBe("steady");
    // A wish about the money, not about the coins.
    expect(rule(make("Tôi muốn lợi nhuận ổn định, mua 5 coin mạnh nhất"))!.measure).toBe("move");
  });
  it("two numbers are asked about, and the places follow the answer", () => {
    const d = make("long the 5 strongest, short the 3 weakest coins"); expect(nextQuestion(d)?.options.map((o) => o.label)).toEqual(["5 strongest and 5 weakest", "3 strongest and 3 weakest"]);
    const three = answer(d, "groups", "3")!; expect([rule(three)!.count, three.limits, three.sizing]).toEqual([3, { maxPositions: 6, maxSameSide: 3 }, { marginPct: 15, leverage: 1 }]);
  });
  it("is a filter beside another rule, and trades the markets that were named", () => {
    const d = make("buy the 2 strongest of BTC, ETH, SOL and HYPE over 7 days when RSI is below 70", { markets: ["BTC", "ETH", "SOL", "HYPE"], direction: "long", conditions: [c("leader", { hours: 168 }, "strongest of BTC, ETH, SOL and HYPE over 7 days"), c("rsi_level", { high: 70 }, "RSI is below 70")] });
    expect(d.entry[0]!.map((x) => x.condition.block)).toEqual(["top_bottom", "rsi_level"]); expect([rule(d)!.count, rule(d)!.hours, d.limits.maxPositions, d.universe]).toEqual([2, 168, 2, { kind: "list", symbols: ["BTC", "ETH", "SOL", "HYPE"] }]);
    const scan = make("among the top 20 coins by volume, long the 4 strongest and short the 4 weakest", { scan: { top: 20, rankBy: "volume" } }); expect([scan.universe, rule(scan)!.count]).toEqual([{ kind: "scan", top: 20, rankBy: "volume" }, 4]);
    // "Top gainers" with a rule of its own is the scan it always was.
    expect(make("Long top 5 gainers when RSI is below 70", { direction: "long", scan: { top: 5, rankBy: "change" }, conditions: [c("rsi_level", { high: 70 }, "RSI is below 70")] }).universe).toEqual({ kind: "scan", top: 5, rankBy: "change" });
    expect(rule(make("long top 5 gainers", { scan: { top: 5, rankBy: "change" } }))).toMatchObject({ count: 5, mode: "with" });
  });
  it("stocks are ranked around the clock, and too few markets get the nearest number", () => {
    const d = make("long 5 strongest stocks, short 5 weakest stocks"); expect([d.universe, d.limits.marketHours, d.origin["limits.marketHours"]?.source]).toEqual([{ kind: "list", symbols: STOCKS }, "always", "default"]); expect(checked(answer(d, "close", "leaves")!).ok).toBe(true);
    const few = make("long the 3 strongest of BTC, ETH, SOL and HYPE", { markets: ["BTC", "ETH", "SOL", "HYPE"] }), closes = answer(few, "close", "leaves")!; expect(nextQuestion(closes)?.id).toBe("fix:entry.0.0.params.count");
    const two = answer(closes, "fix:entry.0.0.params.count", "nearest")!; expect([rule(two)!.count, two.limits.maxPositions, out(two)]).toEqual([2, 2, [["top_bottom", "gone", 2]]]); expect(locked(two)).toBeNull();
  });
  it("a stop alone would keep the places: the way out is asked for, and the stop stays", () => {
    const d = make("Mỗi ngày chọn 3 coin mạnh nhất 7 ngày qua để long, cắt lỗ 6%, tối đa 3 lệnh", { direction: "long", scan: { top: 3, rankBy: "change" }, conditions: [c("leader", { hours: 168 }, "3 coin mạnh nhất 7 ngày qua")], stopPct: 6, maxPositions: 3 });
    expect(nextQuestion(d)?.options.map((o) => o.label)).toEqual(["When it leaves the 5 strongest", "Only by its stop loss"]); const done = answer(d, "close", "leaves")!; expect([done.exit.stop, out(done), locked(done)]).toEqual([{ pct: 6 }, [["top_bottom", "gone", 5]], null]);
    expect(locked(answer(d, "close", "never")!)).toBeNull();
  });
});

describe("changing it", () => {
  const base = () => answer(make(both), "close", "leaves")!;
  it("another number takes the places, the size and the way out along", () => {
    const d = make("make it the 3 strongest and the 3 weakest", {}, base()); expect([rule(d)!.count, out(d), d.limits, d.sizing]).toEqual([3, [["top_bottom", "gone", 5]], { maxPositions: 6, maxSameSide: 3 }, { marginPct: 15, leverage: 1 }]);
    expect(d.entry.flat()).toHaveLength(1); expect(nextQuestion(d)).toBeNull();
  });
  it("another length holds for the way out too", () => {
    const d = make("đổi thành 7 ngày", { conditions: [c("top_bottom", { hours: 168 }, "7 ngày")] }, base()); expect([rule(d)!.hours, d.signals[0]!.condition.params.hours, rule(d)!.count]).toEqual([168, 168, 5]);
  });
  it("one side only", () => { const d = make("long only please", { direction: "long" }, base()); expect([d.direction, d.limits, out(d)]).toEqual(["long", { maxPositions: 5 }, [["top_bottom", "gone", 8]]]); });
  it("a way out that is turned down goes", () => {
    const d = make("Don't close when it leaves the top 8 any more, just use a 10% stop", { remove: ["exitSignals"], stopPct: 10 }, base()); expect([d.signals, d.exit.stop]).toEqual([[], { pct: 10 }]);
    for (const [text, side] of [["remove the short side", "long"], ["bỏ phần short đi", "long"], ["bỏ phần long đi", "short"]] as const) expect(make(text, { direction: side }, base()).direction, text).toBe(side);
  });
  it("a card for both ways loses a side only when words and model agree", () => {
    const of = (text: string, args: Proposal = {}, on = base()) => { const d = make(text, args, on); return [d.direction, nextQuestion(d)?.id]; };
    const trend = make("Trade BTC, ETH, SOL both ways when EMA 20 is above EMA 50 and price is above EMA 200, stop 5%, take profit 10%", { markets: ["BTC", "ETH", "SOL"], direction: "both", conditions: [c("ma_order", { ma: "ema", fast: 20, slow: 50 }, "EMA 20 is above EMA 50"), c("price_vs_ma", { ma: "ema", period: 200 }, "price is above EMA 200")], stopPct: 5, takeProfitPct: 10 });
    expect([of("bo phan short di", { direction: "long" }), of("remove the short side"), of("short only"), of("turn off the shorts", { direction: "long" }), of("bỏ lệnh short khi RSI > 70", {}, trend), of("don't remove the short side")]).toEqual([["long", undefined], ["long", undefined], ["short", undefined], ["both", "side"], ["both", "side"], ["both", undefined]]);
    expect([of("drop the long-term trend rule", { remove: ["rule2"] }, trend), of("bỏ lệnh long nào giữ quá 2 ngày", { maxHoldHours: 48 }, trend), of("con nào không nằm trong 8 con mạnh nhất thì đóng"), of("not one of the 8 strongest")]).toEqual([["both", undefined], ["both", undefined], ["both", undefined], ["both", undefined]]);
    // Not all of a side, or not one that code reads: asked. Plain words need no model.
    expect([of("don't short on weekends"), of("skip the 2 weakest"), of("keep only the 5 strongest", { direction: "long" }), of("make it short", { direction: "both" }, trend), of("switch BTC to long only", {}, trend)].map((x) => x.join())).toEqual(Array(5).fill("both,side"));
    expect([of("don't short"), of("no more shorts", { direction: "long" }), of("Long only"), of("đừng bỏ short, bỏ long đi", { direction: "short" }), of("remove the long and short EMA", { remove: ["rule1"] }, trend), of("shorts get a 3% stop", { direction: "both", stopPct: 3 }, trend)]).toEqual([["long", undefined], ["long", undefined], ["long", undefined], ["short", undefined], ["both", undefined], ["both", undefined]]);
    const asked = make("turn off the shorts", { direction: "long" }, base()), long = answer(asked, "side", "long")!; expect([long.direction, rule(long)!.mode, long.limits, out(long), nextQuestion(long)]).toEqual(["long", "with", { maxPositions: 5 }, [["top_bottom", "gone", 8]], null]); for (const [text, args, side] of [["long only", { direction: "long" }, "long"], ["Long only", {}, "long"], ["yes, no shorts", { direction: "long" }, "long"], ["keep both", { direction: "both" }, "both"]] as const) expect(of(text, args, asked), text).toEqual([side, undefined]); expect(of("stop 3%", { direction: "both", stopPct: 3 }, asked)).toEqual(["both", "side"]);
    expect(rule(make("use 3 instead of the 5 strongest", { conditions: [c("top_bottom", { count: 3 }, "3 instead of the 5 strongest")] }, base()))!.count).toBe(3);
  });
  it("one group can go, and the other way round is asked about", () => {
    for (const [text, args] of [["bỏ 5 coin yếu nhất đi, chỉ long thôi", { direction: "long" }], ["remove the 5 weakest", {}], ["stop shorting the 5 weakest, long only", { direction: "long" }]] as const) { const d = make(text, args, base()); expect([d.direction, rule(d)!.mode, d.limits.maxPositions, nextQuestion(d)], text).toEqual(["long", "with", 5, null]); }
    const back = make("ngược lại đi", { conditions: [c("top_bottom", { mode: "against" }, "ngược lại đi")] }, base()); expect([rule(back)!.mode, nextQuestion(back)?.text]).toEqual(["against", 'You wrote "ngược lại đi". Here this rule reads: it is one of the 5 weakest over 14 days, ranked daily at 00:00 UTC (short: one of the 5 strongest). Keep it?']);
  });
  it("the closing question can be answered in the user's own words", () => {
    for (const [text, count] of [["close when it is not one of the 8 strongest anymore", 8], ["đóng khi nó rời nhóm 8 coin mạnh nhất", 8], ["rớt top 10 thì đóng", 10], ["xếp hạng lại mỗi ngày", 5], ["hold while it is among the 9 strongest", 9]] as const) for (const args of [{}, { exitWhen: [c("top_bottom", { count }, text)] }]) {
      const d = make(text, args, make(both)); expect([rule(d)!.count, out(d), nextQuestion(d)], text).toEqual([5, [["top_bottom", "gone", count]], null]);
    }
    const five = make("the 3 strongest and 3 weakest, and leave after the top 5", {}, base()); expect([rule(five)!.count, out(five)]).toEqual([3, [["top_bottom", "gone", 5]]]);
    const wider = make("leave after the first 10 instead of 8", { exitWhen: [c("top_bottom", { count: 10 }, "leave after the first 10 instead of 8")] }, base()); expect([out(wider), nextQuestion(wider)]).toEqual([[["top_bottom", "gone", 10]], null]);
    // Words that code does not know are asked about.
    const weak = make("close when it is weak", { exitWhen: [c("top_bottom", {}, "when it is weak")] }, make("long 5 coin mạnh nhất")); expect(nextQuestion(weak)?.text).toBe('You wrote "when it is weak". Here it closes when it is no longer one of the 8 strongest over 14 days. Keep it?');
  });
  it("what the user set stays", () => {
    const d = make("make it the 3 strongest and the 3 weakest", {}, make("at most 4 positions at once", { maxPositions: 4 }, base())); expect(d.limits).toEqual({ maxPositions: 4, maxSameSide: 2 });
  });
  it("a card on the strongest one becomes a ranking, not both", () => {
    const one = make("Long the strongest coin over 7 days, stop 8%", { direction: "long", conditions: [c("leader", { hours: 168 }, "the strongest coin over 7 days")], stopPct: 8 }), d = make("make it the 4 strongest coins", { conditions: [c("top_bottom", { count: 4 }, "4 strongest coins")] }, one);
    expect(d.entry.flat().map((x) => x.condition.block)).toEqual(["top_bottom"]); expect(d.exit.stop).toEqual({ pct: 8 });
  });
  it("a slower rhythm on a card that is there is asked about", () => { const d = make("xếp hạng lại mỗi tuần thôi", {}, base()); expect([d.gaps, nextQuestion(d)?.id]).toEqual([[], "rhythm"]); });
});

describe("Market League", () => {
  const { spec } = TEMPLATES.find((t) => t.id === "market-league")!;
  it("is on the card in three lines, without a question", () => {
    const card = cardData(put(emptyLab(), draftOf(spec, "c1", "template", "market-league"))); expect(card.question).toBeNull();
    expect(brief(card).map((l) => `${l.label}: ${l.text}`)).toEqual([
      "Trades: All 30 coins when it is one of the 5 strongest over 14 days (steady moves count more), ranked daily at 00:00 UTC, on 4h candles; shorts the 5 weakest",
      "Exits: Closes when it is no longer one of the 8 strongest over 14 days (steady moves count more), no stop loss", "Size: 9 % of equity each, 1x, at most 10 positions at once",
    ]);
    expect(cardSentence(spec, "vi")).toBe("Mua một trong 30 mã khi thuộc 5 mã mạnh nhất qua 14 ngày (đi đều được tính cao hơn), xếp hạng mỗi ngày lúc 00:00 UTC; bán khống 5 mã yếu nhất, nến 4h. Thoát lệnh: khi không còn thuộc 8 mã mạnh nhất qua 14 ngày (đi đều được tính cao hơn). 9 % vốn mỗi lệnh, đòn bẩy 1x.");
  });
  it("is not offered for a market or two, and keeps its own when it is asked for by name", () => {
    const names = (text: string) => ideas(emptyLab(), text, "en").templates.map((t) => t.name); expect(names("suggest a strategy")).toContain("Market League"); expect(names("suggest a strategy for BTC and ETH")).not.toContain("Market League");
    const state = emptyLab(); expect(ideas(state, "Market League on BTC", "en").templates).toEqual([{ id: "market-league", name: "Market League", text: "Buys the 5 strongest coins, shorts the 5 weakest, ranked every day.", facts: "30 markets, 4h candles, long and short" }]);
    expect((useTemplate(state, "market-league")!.draft.universe as Extract<Spec["universe"], { kind: "list" }>).symbols).toHaveLength(30);
  });
});
