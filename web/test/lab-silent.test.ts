// Ways a rule of the user could still leave the card, turn around or stay open without a word.
import { describe, expect, it } from "vitest";
import { draftFrom, type Proposal } from "@/lib/lab/check";
import { answer, apply, locked, nextQuestion, rowsOf, type Draft } from "@/lib/lab/draft";

const c = (block: string, params: Record<string, unknown>, words: string, more = {}) => ({ block, params, words, ...more });
const make = (text: string, args: Proposal) => draftFrom(args, text, "c1");
const lines = (d: Draft) => rowsOf(d).map((r) => `${r.label}: ${r.text}`).join("\n");
const base = { markets: ["BTC"], direction: "long", timeframe: "15m", stopPct: 1 } as const;
const ma = c("price_vs_ma", { ma: "ema", period: 20 }, "above the 20 EMA");
const asked = (d: Draft) => d.questions.map((q) => q.text);

describe("two time rules each keep their own question", () => {
  it("two windows without a place ask for the clock twice", () => {
    let d = make("mua BTC 15m từ 8h đến 10h khi RSI dưới 30, hoặc từ 20h đến 22h khi RSI dưới 30, cắt 1%", { ...base, conditions: [
      c("session", {}, "từ 8h đến 10h", { setup: 1 }), c("rsi_level", { low: 30 }, "RSI dưới 30", { setup: 1 }),
      c("session", {}, "từ 20h đến 22h", { setup: 2 }), c("rsi_level", { low: 30 }, "RSI dưới 30", { setup: 2 })] });
    expect(new Set(d.questions.map((q) => q.id)).size).toBe(d.questions.length);
    for (let n = 0; n < 2; n++) { const q = nextQuestion(d)!; expect(q.text).toMatch(/clock/i); d = answer(d, q.id, q.options.find((o) => /Vietnam/i.test(o.label))!.id)!; }
    expect(nextQuestion(d)).toBeNull();
    expect(lines(d)).toMatch(/01:00 to 03:00 UTC/); expect(lines(d)).toMatch(/13:00 to 15:00 UTC/);
  });
  it("morning or evening asks for both", () => {
    const d = make("Long BTC 15m in the morning above the 20 EMA, or in the evening above the 20 EMA, stop 1%", { ...base, conditions: [
      c("session", {}, "in the morning", { setup: 1 }), { ...ma, setup: 1 }, c("session", {}, "in the evening", { setup: 2 }), { ...ma, setup: 2 }] });
    expect(asked(d).filter((t) => /Which hours/.test(t))).toHaveLength(2);
    const q = nextQuestion(d)!, one = answer(d, q.id, q.options[0]!.id)!;
    expect(locked(one)).not.toBeNull();
  });
});

describe("the price comes to an average", () => {
  it.each(["on a pullback to the 20 EMA", "when it touches the 20 EMA", "when it bounces off the 20 EMA", "khi giá hồi về EMA 20", "khi giá chạm EMA 20"])("%s is asked about: a rule knows only above and below", (words) => {
    const d = make(`Long BTC 1h ${words}, stop 2%`, { ...base, timeframe: "1h", stopPct: 2, conditions: [c("price_vs_ma", { ma: "ema", period: 20 }, words)] });
    expect(nextQuestion(d)?.text).toBe(`You wrote "${words}". Here this rule reads: the price is above EMA 20. Keep it?`);
  });
  it.each([["NEAR", "Short NEAR 1h below the 50 EMA", "short"], ["NEAR", "Long NEAR 1h above the 50 EMA", "long"]])("%s is a coin: %s", (market, words, direction) => {
    expect(nextQuestion(make(`${words}, stop 3%`, { markets: [market], timeframe: "1h", direction, stopPct: 3, conditions: [c("price_vs_ma", { ma: "ema", period: 50 }, words)] }))).toBeNull();
  });
  it.each(["price is near the 50 EMA", "Buy NEAR 4h near EMA 50"])("%s is still asked", (words) => {
    expect(nextQuestion(make(`Buy NEAR 4h when ${words}, stop 3%`, { markets: ["NEAR"], timeframe: "4h", direction: "long", stopPct: 3, conditions: [c("price_vs_ma", { ma: "ema", period: 50 }, words)] }))?.text).toMatch(/Keep it\?$/);
  });
  it("above it is not", () => { expect(nextQuestion(make("Long BTC 1h above the 20 EMA, stop 2%", { ...base, timeframe: "1h", stopPct: 2, conditions: [ma] }))).toBeNull(); });
});

describe("a way out nobody wrote", () => {
  const sol = { markets: ["SOL"], timeframe: "4h", direction: "long", stopPct: 4 } as const, when = (d: Draft) => lines(d).split("\n").filter((x) => /^(?:Open when|And|Close when)/.test(x));
  it.each(["mua sol khung 4h qua ban rsi, cat lo 4%", "mua SOL khung 4h quá bán RSI, cắt lỗ 4%", "Buy SOL 4h oversold RSI, stop 4%", "mua sol 4h cat lo 4% qua ban rsi", "Buy SOL 4h stop 4% oversold RSI"])("%s", (text) => {
    const words = /qua ban rsi|quá bán RSI|oversold RSI/.exec(text)![0], rule = c("rsi_level", {}, words);
    for (const args of [{ conditions: [rule], exitWhen: [rule] }, { exitWhen: [rule] }, { conditions: [rule] }]) expect(when(make(text, { ...sol, ...args }))).toEqual(["Open when: RSI 14 is below 30"]);
  });
  it.each([["Long SOL 4h from oversold to overbought RSI, stop 4%", "from oversold to overbought RSI"], ["Long SOL 4h RSI từ quá bán tới quá mua, cắt lỗ 4%", "RSI từ quá bán tới quá mua"], ["long sol 4h rsi tu qua ban toi qua mua, cat lo 4%", "rsi tu qua ban toi qua mua"], ["Buy SOL 4h oversold RSI close at overbought, stop 4%", "oversold RSI"]])("%s names one", (text, words) => {
    const rule = c("rsi_level", {}, words);
    expect(when(make(text, { ...sol, conditions: [rule], exitWhen: [rule] }))).toEqual(["Open when: RSI 14 is below 30", "Close when: RSI 14 is above 70"]);
    const only = make(text, { ...sol, exitWhen: [rule] });
    expect(when(only)).toEqual(["Close when: RSI 14 is above 70"]); expect(nextQuestion(only)?.text).toBe("When should it open a position?");
  });
  it("one that is written stays", () => {
    const low = c("rsi_level", { low: 30 }, "RSI is under 30");
    expect(when(make("Buy SOL 4h when RSI is under 30, sell when overbought, stop 4%", { ...sol, conditions: [low], exitWhen: [c("rsi_level", {}, "overbought")] }))).toEqual(["Open when: RSI 14 is below 30", "Close when: RSI 14 is above 70"]);
    expect(when(make("Long SOL 4h on RSI 30/65, stop 4%", { ...sol, conditions: [c("rsi_level", { low: 30 }, "RSI 30/65")], exitWhen: [c("rsi_level", { high: 65 }, "RSI 30/65")] })).at(-1)).toBe("Close when: RSI 14 is above 65");
  });
});

describe("open questions follow their rule when another one goes", () => {
  const d = make("Long BTC 15m in the morning above the 20 EMA, stop 1%", { ...base, conditions: [ma, c("session", {}, "in the morning")] });
  it("a rule before it", () => {
    const next = apply(d, { drop: "entry.0.0" }), q = nextQuestion(next)!;
    expect(q.text).toMatch(/Which hours/);
    expect(lines(answer(next, q.id, "us_session")!)).toMatch(/09:30 to 16:00 New York/);
  });
  it("a rule taken out in words", () => {
    const next = draftFrom({ remove: ["rule1"] }, "remove the EMA rule", "c2", d), q = nextQuestion(next)!;
    expect(lines(next)).not.toMatch(/EMA/); expect(q.text).toMatch(/Which hours/);
    expect(lines(answer(next, q.id, "us_session")!)).toMatch(/09:30 to 16:00 New York/);
  });
  it("the rule itself", () => {
    const next = apply(d, { drop: "entry.0.1" });
    expect(asked(next)).toEqual([]); expect(lines(next)).toMatch(/above EMA 20/);
  });
  it("a whole way in before it", () => {
    const two = make("Long BTC 15m above the 20 EMA, or in the morning when RSI is below 30, stop 1%", { ...base, conditions: [{ ...ma, setup: 1 }, c("session", {}, "in the morning", { setup: 2 }), c("rsi_level", { low: 30 }, "RSI is below 30", { setup: 2 })] });
    const next = apply(two, { drop: "entry.0.0" }), q = nextQuestion(next)!;
    expect(lines(answer(next, q.id, "us_session")!)).toMatch(/09:30 to 16:00 New York/);
  });
  it("a closing rule before it", () => {
    const two = make("Long BTC 15m above the 20 EMA, stop 1%, close when RSI is above 70 or in the morning", { ...base, conditions: [ma], exitWhen: [c("rsi_level", { low: 70 }, "RSI is above 70"), c("session", {}, "in the morning")] });
    const hours = () => two.questions.find((q) => /Which hours/.test(q.text))!;
    expect(hours()).toBeDefined();
    const next = apply(two, { drop: "exit.when.0" }), q = next.questions.find((x) => x.id === hours().id)!;
    const paths = q.options.flatMap((o) => o.edits.map((e) => ("drop" in e ? e.drop : "path" in e ? e.path : ""))).filter(Boolean);
    expect(paths.length).toBeGreaterThan(0); for (const p of paths) expect(p).toMatch(/^exit\.when\.0/);
  });
});

describe("some days taken out of others", () => {
  const enter = (words: string, days?: unknown) => lines(make(`Long BTC 15m above the 20 EMA, ${words}, stop 1%`, { ...base, conditions: [ma, c("session", days ? { days } : {}, words)] }));
  it.each([["weekdays except Wednesday", ["mon", "tue", "thu", "fri"]], ["weekdays except Wednesday", undefined], ["trong tuần trừ thứ tư", ["mon", "tue", "thu", "fri"]], ["trong tuần trừ thứ tư", undefined], ["trong tuan tru thu tu", undefined]] as const)("%s, model %j", (w, days) => {
    expect(enter(w, days)).toMatch(/Mon, Tue, Thu, Fri UTC/);
  });
  it.each([undefined, ["mon", "tue", "wed", "thu"], ["mon", "tue", "wed", "thu", "fri"]])("only on weekdays except Friday, model %j", (days) => {
    expect(enter("only on weekdays except Friday", days)).toMatch(/Mon, Tue, Wed, Thu UTC/);
  });
  it.each([undefined, ["tue", "wed", "thu", "fri"], ["sat", "sun", "mon"]])("don't trade on weekends or Mondays, model %j", (days) => {
    expect(enter("don't trade on weekends or Mondays", days)).toMatch(/Tue(?:, Wed, Thu,| to) Fri UTC/);
  });
  it.each([["vào thứ 2", ["mon"], /Mon UTC/], ["thứ 2 đến thứ 5", ["mon", "thu"], /Mon, Tue, Wed, Thu UTC/], ["T2-T6", ["mon", "tue", "wed", "thu", "fri"], /Mon to Fri UTC/]] as const)("the number in %s is a day and is not asked about", (w, days, row) => {
    const d = make(`Mua BTC 4h ${w} khi RSI dưới 30, cắt lỗ 3%`, { ...base, timeframe: "4h", stopPct: 3, conditions: [c("session", { days }, w), c("rsi_level", { low: 30 }, "RSI dưới 30")] });
    expect(lines(d)).toMatch(row); expect([asked(d), d.gaps]).toEqual([[], []]);
  });
  const only = (words: string, days?: unknown) => { const d = make(`Long BTC 15m above the 20 EMA, ${words}, stop 1%`, { ...base, conditions: [ma, c("session", days ? { days } : {}, words)] }); return { row: lines(d), open: [asked(d), d.gaps.map((g) => g.words)] }; };
  it.each([
    ["thứ hai, tư, sáu", ["mon", "wed", "fri"], /Mon, Wed, Fri UTC/], ["thứ 2, 4, 6", ["mon", "wed", "fri"], /Mon, Wed, Fri UTC/], ["thu hai, tu, sau", ["mon", "wed", "fri"], /Mon, Wed, Fri UTC/],
    ["thứ 2-6", ["mon", "tue", "wed", "thu", "fri"], /Mon to Fri UTC/], ["chỉ T3, T5", ["tue", "thu"], /Tue, Thu UTC/], ["Monday, Wed and Fri", ["mon", "wed", "fri"], /Mon, Wed, Fri UTC/],
    ["on Tues and Thursday", ["tue", "thu"], /Tue, Thu UTC/], ["Mon-Wed, Fri", ["mon", "tue", "wed", "fri"], /Mon, Tue, Wed, Fri UTC/], ["on Sat and Sun", ["sat", "sun"], /Sun, Sat UTC/],
  ] as const)("short names: %s", (w, days, row) => {
    for (const model of [days, undefined]) { const x = only(w, model); expect(x.row).toMatch(row); expect(x.open).toEqual([[], []]); }
  });
  it.each(["không trade T7, CN", "not on Sat/Sun", "nghỉ thứ bảy, chủ nhật", "stay out on weekends"])("days off in short: %s", (w) => {
    for (const model of [["sat", "sun"], ["mon", "tue", "wed", "thu", "fri"]]) { const x = only(w, model); expect(x.row).toMatch(/Mon to Fri UTC/); expect(x.open).toEqual([[], []]); }
  });
  it.each([["weekdays except holidays", /holidays/], ["trong tuần trừ ngày lễ", /ngày lễ/], ["weekdays but not 12:00 to 14:00", /12:00 to 14:00/]] as const)("%s keeps the days and names the rest", (w, rest) => {
    for (const p of [{ days: ["mon", "tue", "wed", "thu", "fri"] }, { days: ["mon", "tue", "wed", "thu", "fri"], fromHour: 12, toHour: 14 }]) {
      const d = make(`Long BTC 15m above the 20 EMA, ${w}, stop 1%`, { ...base, conditions: [ma, c("session", p, w)] });
      expect(lines(d)).toMatch(/Mon to Fri UTC/); expect(lines(d)).not.toMatch(/12:00/); expect(d.gaps.map((g) => g.words).join()).toMatch(rest);
    }
  });
  it("a no after the day is about that day", () => {
    for (const w of ["thứ sáu không trade", "thứ sáu không vào lệnh", "Fridays no trading", "thu sau khong trade"]) for (const m of [["fri"], ["sun", "mon", "tue", "wed", "thu", "sat"], undefined]) {
      const x = only(w, m); expect(x.row).toMatch(/Sun, Mon, Tue, Wed, Thu, Sat UTC/); expect(x.open).toEqual([[], []]);
    }
    for (const w of ["thứ sáu không vào lệnh sau 14h", "Friday not after 14:00"]) { const x = only(w, ["fri"]); expect(x.row).not.toMatch(/Fri UTC/); expect(x.open[1]).toEqual([w]); }
  });
  it("days only the model sees are asked, not taken or dropped", () => {
    const x = only("on Mondays and the day after", ["mon", "tue"]);
    expect(x.open[0]!.join()).toMatch(/Keep it\?/);
  });
  it("a plain group is still that group", () => {
    expect(enter("only on weekdays")).toMatch(/Mon to Fri UTC/); expect(enter("except Sundays")).toMatch(/Mon to Sat|Mon, Tue, Wed, Thu, Fri, Sat UTC/); expect(enter("not on weekends")).toMatch(/Mon to Fri UTC/);
  });
});

describe("a filter as a way out closes while it is true", () => {
  const leave = (words: string, block: string, params: Record<string, unknown>) => make(`Long BTC 15m above the 20 EMA, stop 1%, close ${words}`, { ...base, conditions: [ma], exitWhen: [c(block, params, words)] });
  it.each([
    ["when ADX is above 40", "adx", { min: 40 }, "holds", /ADX 14 is (?:at least )?(?:above )?40/], ["when ADX falls below 20", "adx", { max: 20 }, "holds", /ADX 14 is .*20/], ["when ADX is no longer above 25", "adx", { min: 25 }, "holds", /ADX 14 is .*25/],
    ["khi volume gấp 2 lần trung bình 20 nến", "volume_spike", { ratio: 2, bars: 20 }, "holds", /[Vv]olume/], ["when volume falls below 2x its 20 bar average", "volume_spike", { ratio: 2, bars: 20 }, "gone", /[Vv]olume/],
    ["when the Bollinger bands squeeze", "band_squeeze", {}, "holds", /./], ["when the squeeze ends", "band_squeeze", {}, "gone", /./],
  ] as const)("%s", (w, block, params, is, row) => {
    const d = leave(w, block, params);
    expect(d.signals[0]?.condition.is).toBe(is); expect(lines(d)).toMatch(row); expect(asked(d)).toHaveLength(/no longer/.test(w) ? 1 : 0);
    if (is === "holds") expect(lines(d)).not.toMatch(/No longer true/); else expect(lines(d)).toMatch(/No longer true/);
  });
  it("the number of ADX goes the way the user wrote", () => {
    expect(leave("when ADX is above 40", "adx", { min: 40 }).signals[0]!.condition.params).toMatchObject({ min: 40, max: 100 });
    for (const w of ["when ADX falls below 20", "when ADX is no longer above 20"]) expect(leave(w, "adx", { min: 20 }).signals[0]!.condition.params).toMatchObject({ min: 0, max: 20 });
  });
  it("answered as a way out", () => {
    const d = make("BTC 15m sell when volume spikes to 2x, stop 1%", { ...base, conditions: [c("volume_spike", { ratio: 2 }, "volume spikes to 2x")] });
    expect(apply(d, { toExit: true } as never).signals[0]!.condition).toMatchObject({ block: "volume_spike", is: "holds" });
  });
  it("one hour of one day has a rule now", () => {
    const d = leave("on Friday at 21:00 UTC", "session", { days: ["fri"], hour: 21 });
    expect(lines(d)).toMatch(/Close when: Fri, 21:00 to 22:00 UTC/); expect([asked(d), d.gaps]).toEqual([[], []]);
  });
});

describe("other silent paths", () => {
  it("the times of a volume rule do not become the leverage", () => {
    const d = make("DOGE 1h. Go long when MACD crosses up. Volume must be at least 1.5x its 20 candle average. Stop loss 3% of price. 20% of equity each, 5x leverage.", { markets: ["DOGE"], direction: "long", timeframe: "1h", stopPct: 3, percentOf: "price", marginPct: 20, leverage: 5,
      conditions: [c("macd_cross", {}, "MACD crosses up"), c("volume_spike", { bars: 20, ratio: 1.5 }, "Volume must be at least 1.5x its 20 candle average.")] });
    expect(lines(d)).toMatch(/20 % of equity each, 5x leverage/); expect(lines(d)).toMatch(/at least 1.5x its average of 20 bars/); expect([asked(d), d.gaps]).toEqual([[], []]);
  });
  it("removing one part does not swallow another", () => {
    const first = "Long BTC 15m above the 20 EMA, stop 1%", card = make(first, { ...base, conditions: [ma] });
    const say = "bỏ stop, và đừng trade buổi sáng", d = draftFrom({ remove: ["stop"], conditions: [c("session", {}, "đừng trade buổi sáng")] }, say, "c2", card);
    expect(d.exit.stop).toBeUndefined();
    expect([...d.gaps.map((g) => g.words), ...asked(d)].join(" ")).toMatch(/buổi sáng/);
  });
  it("what goes is not also named as missing", () => {
    const first = "Long BTC 15m above the 20 EMA, stop 1%", card = make(first, { ...base, conditions: [ma] });
    const d = draftFrom({ remove: ["stop"], conditions: [c("price_vs_ma", { ma: "ema", period: 20 }, "bỏ stop")] }, "bỏ stop", "c2", card);
    expect(d.exit.stop).toBeUndefined();
    expect(d.gaps).toEqual([]);
  });
  it("unaccented dung before a clock time is that time", () => {
    const card = lines(make("long btc 15m tren ema 20 cat 1%, dong dung 23h gio viet nam", { ...base, conditions: [c("price_vs_ma", { ma: "ema", period: 20 }, "tren ema 20")], exitWhen: [c("session", { hour: 23 }, "dung 23h gio viet nam")] }));
    expect(card).toMatch(/Close when: Every day, 16:00 to 17:00 UTC/);
    const into = lines(make("long btc 15m dung 23h gio viet nam neu tren ema 20 cat 1%", { ...base, conditions: [c("session", { hour: 23 }, "dung 23h gio viet nam"), c("price_vs_ma", { ma: "ema", period: 20 }, "tren ema 20")] }));
    expect(into).toMatch(/16:00 to 17:00 UTC/); expect(into).not.toMatch(/17:00 to 16:00/);
  });
  it("other words for staying out, and dung luc as that time", () => {
    for (const w of ["bỏ qua phiên Mỹ", "né phiên Mỹ", "stay out of the US session"]) expect(lines(make(`Long BTC 15m above the 20 EMA, ${w}, stop 1%`, { ...base, conditions: [ma, c("session", {}, w)] }))).toMatch(/16:00 to 09:30 New York/);
    for (const w of ["luc 21h utc", "dung luc 21h utc"]) expect(lines(make("long btc 15m tren ema 20 cat 1%, vao lenh dung luc 21h utc", { ...base, conditions: [c("price_vs_ma", { ma: "ema", period: 20 }, "tren ema 20"), c("session", { hour: 21 }, w)] }))).toMatch(/21:00 to 22:00 UTC/);
  });
  it("a move in the last hour is no time of day", () => {
    const d = make("Buy BTC when it drops 2% in the last hour, stop 3%", { markets: ["BTC"], direction: "long", stopPct: 3, conditions: [c("price_move", { pct: 2, hours: 1, mode: "against" }, "drops 2% in the last hour")] });
    expect([asked(d), d.gaps]).toEqual([[], []]);
  });
  it("hours to open in become hours to close in when the whole rule is a way out", () => {
    const d = make("BTC 15m at 21:00 UTC, stop 1%", { ...base, conditions: [c("session", { hour: 21 }, "at 21:00 UTC")] });
    const next = apply(d, { toExit: true } as never);
    expect(lines(next)).toMatch(/Close when: Every day, 21:00 to 22:00 UTC/);
  });
});
