// The second list of the second reader (2026-12-25): what Haiku sent was right, and our code changed it.
import { describe, expect, it } from "vitest";
import { draftFrom, type Proposal } from "@/lib/lab/check";
import { rowsOf, type Draft } from "@/lib/lab/draft";
import { labInstruction } from "@/lib/lab/tools";
import { parseOrderText } from "@/lib/copilot/order/parse";
import { detectLanguage } from "@/lib/copilot/language";
import { numbersOf, read } from "@/lib/lab/text";

const c = (block: string, params: Record<string, unknown>, words: string, more = {}) => ({ block, params, words, ...more });
const make = (text: string, args: Proposal, base?: Draft) => draftFrom(args, text, "c1", base);
const lines = (d: Draft) => rowsOf(d).map((r) => `${r.label}: ${r.text}`).join("\n");
const asked = (d: Draft) => d.questions.map((q) => q.text).join("\n");
const ALL = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], WORKING = ["mon", "tue", "wed", "thu", "fri"];
const card = (symbols = ["BTC"], tail = "", conditions: object[] = [], more: Proposal = {}) =>
  make(`Buy ${symbols.join(", ")} on 1h when RSI below 30, stop 3%${tail}`, { markets: symbols, direction: "long", timeframe: "1h", stopPct: 3, ...more, conditions: [c("rsi_level", { low: 30 }, "RSI below 30"), ...conditions] } as Proposal);
const session = () => card(["BTC"], " during the US session", [c("session", {}, "during the US session")]);

describe("one market for another", () => {
  it.each<[string, string[], string[], string[]]>([
    ["bỏ ETH, thay bằng HYPE", ["SOL", "ETH"], ["SOL", "HYPE"], ["SOL", "HYPE"]], ["swap ETH for HYPE", ["SOL", "ETH"], ["SOL", "HYPE"], ["SOL", "HYPE"]], ["HYPE instead of BTC", ["SOL", "ETH", "BTC"], ["SOL", "ETH", "HYPE"], ["SOL", "ETH", "HYPE"]],
    ["replace ETH with HYPE", ["SOL", "ETH"], ["SOL", "HYPE"], ["SOL", "HYPE"]], ["đổi ETH thành HYPE", ["SOL", "ETH"], ["SOL", "HYPE"], ["SOL", "HYPE"]], ["drop ETH and add BTC", ["SOL", "ETH"], ["SOL", "BTC"], ["SOL", "BTC"]],
    ["switch from ETH to HYPE", ["SOL", "ETH"], ["SOL", "HYPE"], ["SOL", "HYPE"]], ["thay ETH bằng BTC và HYPE", ["SOL", "ETH"], ["SOL", "BTC", "HYPE"], ["SOL", "BTC", "HYPE"]],
    // The whole list, not a swap.
    ["ETH out, HYPE in", ["SOL", "ETH"], ["SOL", "HYPE"], ["SOL", "HYPE"]], ["add HYPE next to ETH", ["SOL", "ETH"], ["HYPE"], ["SOL", "ETH", "HYPE"]], ["replace both with BTC", ["SOL", "ETH"], ["BTC"], ["BTC"]], ["thay hết bằng BTC", ["SOL", "ETH"], ["BTC"], ["BTC"]],
    ["mỗi BTC thôi", ["SOL", "ETH", "BTC"], ["BTC"], ["BTC"]], ["swap SOL and ETH for HYPE and NEAR", ["SOL", "ETH", "BTC"], ["BTC", "HYPE", "NEAR"], ["BTC", "HYPE", "NEAR"]],
    ["đổi sang HYPE", ["SOL", "ETH"], ["HYPE"], ["HYPE"]], ["only HYPE instead of SOL and ETH", ["SOL", "ETH"], ["HYPE"], ["HYPE"]], ["change to ETH and HYPE", ["SOL", "ETH"], ["ETH", "HYPE"], ["ETH", "HYPE"]], ["instead of BTC trade only HYPE", ["SOL", "ETH", "BTC"], ["HYPE"], ["HYPE"]],
    ["bỏ ETH", ["SOL", "ETH"], ["SOL"], ["SOL"]], ["thêm BTC", ["SOL", "ETH"], ["SOL", "ETH", "BTC"], ["SOL", "ETH", "BTC"]],
  ])("%s", (text, had, sent, now) => {
    const d = make(text, { markets: sent }, card(had));
    expect(d.universe?.kind === "list" ? [...d.universe.symbols].sort() : null).toEqual([...now].sort());
  });
});

it("a market named for another change stays, and so do the others", () => {
  for (const [text, args] of [["change ETH to 4h", { timeframe: "4h" }], ["switch BTC to long only", { direction: "long" }], ["only long on SOL", { direction: "long" }]] as const) expect(make(text, args, card(["SOL", "ETH", "BTC"])).universe, text).toEqual({ kind: "list", symbols: ["SOL", "ETH", "BTC"] });
});

describe("a stop that trails", () => {
  it("and a fixed one in place of the trailing one", () => {
    const had = () => make("Buy BTC on 1h when RSI below 30, trailing stop 4%", { markets: ["BTC"], direction: "long", timeframe: "1h", trailPct: 4, conditions: [c("rsi_level", { low: 30 }, "RSI below 30")] });
    for (const text of ["use a fixed 3% stop instead", "stop 3% instead of the trailing one", "thay trailing bằng cắt lỗ 3%"]) { const d = make(text, { stopPct: 3, remove: ["trail"] }, had()); expect(d.exit.stop, text).toEqual({ pct: 3 }); expect(d.exit.trail, text).toBeUndefined(); }
    expect(make("add a hard stop at 8%", { stopPct: 8 }, had()).exit).toMatchObject({ stop: { pct: 8 }, trail: { pct: 4 } });
  });
  it.each(["and trail the stop 4% instead of a fixed one", "trail the stop 4%", "use a trailing stop of 4% instead", "make the stop trail by 4%", "change the stop to a 4% trailing stop", "make it a trailing stop, 4%", "đổi sang trailing stop 4%", "cho cắt lỗ chạy theo giá 4%", "replace the fixed stop with a 4% trailing stop", "đổi cắt lỗ cố định thành cắt lỗ trượt 4%"])("%s", (text) => {
    const d = make(text, { trailPct: 4, remove: ["stop"] }, card());
    expect(d.exit.trail).toEqual({ pct: 4 }); expect(d.exit.stop).toBeUndefined(); expect(asked(d)).toBe("");
  });
  it("a trailing stop next to the fixed one keeps both, whatever the model takes away", () => {
    for (const text of ["add a 4% trailing stop", "thêm trailing stop 4%", "trail the stop 4% too", "keep the stop and trail 4%"]) for (const remove of [undefined, ["stop"]]) { const d = make(text, { trailPct: 4, ...(remove ? { remove } : {}) }, card()); expect(d.exit).toMatchObject({ stop: { pct: 3 }, trail: { pct: 4 } }); }
    expect(make("stop 4%", { stopPct: 4 }, card()).exit).toMatchObject({ stop: { pct: 4 } });
  });
});

describe("windows with two ends", () => {
  it.each<[string, Record<string, unknown>[], string]>([
    ["từ trưa đến 4h chiều giờ Việt Nam", [{ fromHour: 12, toHour: 16 }, {}], "05:00 to 09:00 UTC"], ["từ trưa đến 16h giờ Việt Nam", [{ fromHour: 12, toHour: 16 }], "05:00 to 09:00 UTC"], ["từ trưa đến 4h chiều giờ New York", [{ fromHour: 12, toHour: 16, zone: "new_york" }], "12:00 to 16:00 New York"],
    ["từ 9h sáng đến trưa giờ Việt Nam", [{ fromHour: 9, toHour: 12 }], "02:00 to 05:00 UTC"], ["từ 8h30 sáng đến 2h30 chiều giờ Việt Nam", [{ fromHour: 8.5, toHour: 14.5 }], "01:30 to 07:30 UTC"],
    ["from 10am New York time until the close", [{ fromHour: 10, toHour: 16, zone: "new_york" }, { fromHour: 10 }], "10:00 to 16:00 New York"], ["from 10am until the close New York time", [{ fromHour: 10, toHour: 16, zone: "new_york" }], "10:00 to 16:00 New York"],
    ["between noon and 2:30pm New York time", [{ fromHour: 12, toHour: 14.5, zone: "new_york" }, {}], "12:00 to 14:30 New York"], ["from 9:30 am to 2:45 pm New York time", [{ fromHour: 9.5, toHour: 14.75, zone: "new_york" }], "09:30 to 14:45 New York"],
    ["during the US session except the last hour", [{ fromHour: 9.5, toHour: 15, zone: "new_york" }, {}], "09:30 to 15:00 New York"], ["trong phiên Mỹ trừ 1 tiếng đầu", [{ fromHour: 10.5, toHour: 16, zone: "new_york" }, {}], "10:30 to 16:00 New York"],
    ["from 30 minutes after the open to an hour before the close New York time", [{ fromHour: 10, toHour: 15, zone: "new_york" }, {}], "10:00 to 15:00 New York"],
    ["two hours after the US open until the close", [{ fromHour: 11.5, toHour: 16, zone: "new_york" }, {}], "11:30 to 16:00 New York"],
  ])("%s", (words, given, reads) => {
    for (const params of given) { const d = card(["BTC"], `, only ${words}`, [c("session", params, words)]); expect(lines(d)).toContain(reads); expect(asked(d)).toBe(""); }
  });
  it("the half of the day behind the second hour is said for both", () => {
    for (const [words, reads] of [["between 2 and 4pm New York time", "14:00 to 16:00 New York"], ["from 9 to 5pm New York time", "09:00 to 17:00 New York"], ["từ 2h đến 4h chiều giờ Việt Nam", "07:00 to 09:00 UTC"], ["từ 8h đến 2h chiều giờ Việt Nam", "01:00 to 07:00 UTC"], ["từ 7h đến 9h tối giờ Việt Nam", "12:00 to 14:00 UTC"], ["tối từ 8h đến 11h giờ Việt Nam", "13:00 to 16:00 UTC"], ["tối thứ sáu từ 8h đến 11h giờ Việt Nam", "Fri, 13:00 to 16:00 UTC"], ["từ 14h đến khi Mỹ đóng cửa giờ New York", "14:00 to 16:00 New York"], ["buổi chiều từ 1h đến 5h giờ Việt Nam", "06:00 to 10:00 UTC"], ["sáng từ 8h đến 11h giờ Việt Nam", "01:00 to 04:00 UTC"], ["tối từ 10h đến 2h sáng giờ Việt Nam", "15:00 to 19:00 UTC"], ["from 10 to 2am UTC", "22:00 to 02:00 UTC"], ["from 09:30 to 4pm New York time", "09:30 to 16:00 New York"], ["từ 10h đến 12h đêm giờ Việt Nam", "15:00 to 17:00 UTC"]] as const) {
      const d = card(["BTC"], `, only ${words}`, [c("session", {}, words)]); expect(lines(d), words).toContain(reads); expect(asked(d), words).toBe("");
    }
  });
  it("a day taken out of hours that were said", () => {
    for (const [words, reads] of [["during US hours except Fridays", "09:30 to 16:00 New York"], ["from 8:00 to 11:00 UTC but not on Fridays", "08:00 to 11:00 UTC"], ["trong phiên Mỹ trừ thứ sáu", "09:30 to 16:00 New York"]] as const) { const d = card(["BTC"], `, only ${words}`, [c("session", { days: ["fri"] }, words)]); expect(lines(d), words).toContain(reads); expect(lines(d), words).not.toMatch(/Fri|Every/); expect(asked(d), words).toBe(""); }
    const skip = card(["BTC"], ", avoid Fridays 9am to 5pm New York time", [c("session", { days: ["fri"], fromHour: 9, toHour: 17, zone: "new_york" }, "avoid Fridays 9am to 5pm New York time")]); expect(skip.questions.length + skip.gaps.length).toBeGreaterThan(0);
  });
  it("nothing outside is only inside", () => { for (const words of ["nothing outside US hours", "no trades except during US hours", "không trade ngoài phiên Mỹ"]) expect(lines(card(["BTC"], `, ${words}`, [c("session", {}, words)])), words).toContain("09:30 to 16:00 New York"); });
  it("one long stretch over days is asked about", () => { const words = "from Monday 9am to Friday 5pm New York time"; expect(asked(card(["BTC"], `, only ${words}`, [c("session", { days: WORKING, fromHour: 9, toHour: 17, zone: "new_york" }, words)]))).toContain("Keep it?"); });
  it("hours to stay out of", () => {
    const d = card(["BTC"], ", không vào lệnh từ trưa đến 2h chiều giờ Việt Nam", [c("session", { fromHour: 14, toHour: 12 }, "không vào lệnh từ trưa đến 2h chiều giờ Việt Nam")]);
    expect(lines(d)).toContain("07:00 to 05:00 UTC");
  });
  it("an end that code cannot place is asked about", () => {
    for (const words of ["from half past nine to noon New York time", "from 10am to shortly before the close New York time", "từ sáng đến 4h chiều giờ Việt Nam", "from 10am Vietnam time to the US close"]) {
      const d = card(["BTC"], `, only ${words}`, [c("session", { fromHour: 10, toHour: 15, zone: "new_york" }, words)]); expect(d.questions.length + d.gaps.length, `${words}: ${lines(d)}`).toBeGreaterThan(0);
    }
  });
  it("minutes keep their half of the day", () => {
    const first = (s: string) => numbersOf(read(s)).filter((x) => x.unit === "clock").map((x) => x.values[0]);
    expect(first("2:30pm")).toEqual([14.5]); expect(first("12:15 am")).toEqual([0.25]); expect(first("12:15pm")).toEqual([12.25]); expect(first("lúc 8h30 tối")).toEqual([20.5]); expect(first("7h15 sáng")).toEqual([7.25]); expect(first("21:30")).toEqual([21.5]);
  });
});

describe("days to leave out", () => {
  it.each<[string, string]>([["skip weekends", "Mon to Fri"], ["no weekends", "Mon to Fri"], ["not on weekends", "Mon to Fri"], ["bỏ cuối tuần", "Mon to Fri"], ["không đánh cuối tuần", "Mon to Fri"], ["weekdays only", "Mon to Fri"]])("%s", (text, days) => {
    for (const p of [{ days: WORKING }, { days: ["sat", "sun"] }, {}]) { const d = make(text, { conditions: [c("session", p, text)] }, card()); expect(lines(d), JSON.stringify(p)).toContain(days); expect(asked(d)).toBe(""); }
  });
  it("one day", () => {
    for (const [text, gone] of [["skip Fridays", "Fri"], ["bỏ thứ hai", "Mon"]] as const) { const d = make(text, { conditions: [c("session", { days: ALL.filter((x) => x !== gone.toLowerCase()) }, text)] }, card()); expect(lines(d)).toMatch(/And: /); expect(lines(d)).not.toContain(gone); expect(asked(d)).toBe(""); }
  });
  it("days that come and go on hours that stay", () => {
    for (const text of ["drop Fridays from the US hours", "remove Fridays", "loại thứ sáu"]) { const d = make(text, { conditions: [c("session", {}, text, { replaces: 2 })] }, session()); expect(lines(d), text).toContain("09:30 to 16:00 New York"); expect(lines(d), text).not.toMatch(/Fri|Every/); expect(asked(d), text).toBe(""); }
    const less = () => make("no Mondays", { conditions: [c("session", {}, "no Mondays", { replaces: 2 })] }, session()); expect(lines(less())).not.toMatch(/Mon|Every/);
    for (const text of ["add Mondays back", "Mondays too", "đánh cả thứ hai"]) { const d = make(text, { conditions: [c("session", { days: ["mon"] }, text, { replaces: 2 })] }, less()); expect(lines(d), text).toContain("Every day, 09:30 to 16:00 New York"); expect(asked(d), text).toBe(""); }
  });
  it("and any hour", () => {
    for (const text of ["any time is fine", "bỏ khung giờ đi", "trade cả ngày luôn", "drop the time filter", "trade around the clock"]) for (const p of [{}, { fromHour: 0, toHour: 24 }]) { const d = make(text, { conditions: [c("session", p, text, { replaces: 2 })] }, session()); expect(lines(d), text).not.toMatch(/New York|Every day/); expect(lines(d)).toContain("RSI"); expect(asked(d), text).toBe(""); expect(d.gaps, text).toEqual([]); }
  });
  it("and back to every day", () => {
    const only = () => card(["BTC"], ", only on weekdays", [c("session", { days: WORKING }, "on weekdays")]), hours = () => card(["BTC"], ", only on weekdays from 8:00 to 11:00 UTC", [c("session", { days: WORKING, fromHour: 8, toHour: 11 }, "on weekdays from 8:00 to 11:00 UTC")]);
    expect(lines(only())).toContain("Mon to Fri"); expect(lines(hours())).toContain("Mon to Fri, 08:00 to 11:00 UTC");
    for (const text of ["actually any day is fine", "every day then", "ngày nào cũng được", "trade every day"]) for (const p of [{ days: ALL }, {}]) {
      const a = make(text, { conditions: [c("session", p, text, { replaces: 2 })] }, only()); expect(lines(a), text).not.toMatch(/Mon|Every day/); expect(lines(a)).toContain("RSI"); expect(asked(a), text).toBe("");
      const b = make(text, { conditions: [c("session", p, text, { replaces: 2 })] }, hours()); expect(lines(b), text).toContain("Every day, 08:00 to 11:00 UTC"); expect(asked(b), text).toBe("");
    }
  });
});

describe("a piece of the session the model calls unsupported", () => {
  it.each<[string, string]>([["don't open anything in the first hour", "10:30 to 16:00"], ["nothing in the last 30 minutes", "09:30 to 15:30"], ["bỏ 30 phút đầu phiên", "10:00 to 16:00"]])("%s", (text, reads) => {
    const d = make(text, { unsupported: [text] }, session()); expect(d.gaps).toEqual([]); expect(lines(d)).toContain(`${reads} New York`); expect(asked(d)).toBe("");
  });
  it("what no rule covers is still named", () => { expect(make("only when Elon tweets", { unsupported: ["only when Elon tweets"] }, session()).gaps.length).toBe(1); });
});

describe("a card in the chat keeps the chat on the card", () => {
  it.each(["6pm to 10pm UTC", "8 to 11 UTC", "bỏ ETH, thay bằng HYPE", "bỏ điều kiện đầu tiên đi", "drop the EMA part", "bỏ 30 phút đầu phiên đi", "only on weekdays", "them dieu kien volume gap doi", "thu don bay 3x xem", "so voi viec chi mua roi giu thi sao?", "close before the US close", "can you drop the EMA?", "bỏ EMA được không?"])("%s", (text) => {
    expect(labInstruction(text, true)?.text, text).toMatch(/card/); expect(labInstruction(text, true)!.text).toMatch(/market reading/);
  });
  it("other business goes its own way", () => { for (const s of ["what is the market doing today?", "phân tích ETH giúp tao", "long $100 BTC with 10% stop loss", "how does the grid agent work?", "what is funding?", "hi", "giá BTC bao nhiêu?", "add funds", "switch to english", "close my position", "withdraw everything", "is this good?", "add $50 margin to BTC"]) expect(labInstruction(s, true), s).toBeNull(); });
});

describe("a change that moves one thing", () => {
  const WEEK = "on weekdays from 8:00 to 11:00 UTC", had = () => card(["SOL", "ETH"], `, only ${WEEK}`, [c("session", { days: WORKING, fromHour: 8, toHour: 11 }, WEEK)]);
  const hours = (text: string, params: object = {}) => make(text, { conditions: [c("session", params as Record<string, unknown>, text, { replaces: 2 })] }, had());
  it.each<[string, object, string]>([
    ["start at 9:00 UTC", { fromHour: 9 }, "Mon to Fri, 09:00 to 11:00 UTC"], ["end at 1pm UTC", { toHour: 13 }, "Mon to Fri, 08:00 to 13:00 UTC"], ["until 8pm Vietnam time", { toHour: 20 }, "Mon to Fri, 08:00 to 13:00 UTC"], ["8pm to 11pm Vietnam time", { fromHour: 20, toHour: 23 }, "Mon to Fri, 13:00 to 16:00 UTC"],
    ["skip the first hour", {}, "Mon to Fri, 09:00 to 11:00 UTC"], ["add Saturday", { days: ["sat"] }, "Mon, Tue, Wed, Thu, Fri, Sat, 08:00 to 11:00 UTC"], ["only Mondays", { days: ["mon"] }, "Mon, 08:00 to 11:00 UTC"], ["trade all day on weekdays", { days: WORKING }, "Mon to Fri"],
  ])("%s", (text, params, reads) => { const d = hours(text, params); expect(lines(d)).toContain(reads); expect(asked(d)).toBe(""); });
  it("all day on weekdays has no hours left", () => expect(lines(hours("trade all day on weekdays"))).not.toContain("11:00"));
  it("asks when an end is on another clock, or a part of the day has no hours", () => { for (const [text, params] of [["start at 9am New York time", { fromHour: 9, zone: "new_york" }], ["buổi tối thôi", {}], ["no trading on the weekend or at night", {}]] as const) { const d = hours(text, params); expect(d.questions.length + d.gaps.length, `${text}: ${lines(d)}`).toBeGreaterThan(0); } });
  it("any time, any day", () => { for (const text of ["any time, any day", "remove the time filter but keep the RSI"]) { const d = hours(text, { days: ALL, fromHour: 0, toHour: 24 }); expect(d.gaps, text).toEqual([]); expect(lines(d), text).toContain("RSI"); expect(asked(d), text).toBe(""); expect(lines(d), text).not.toContain("11:00"); } });
  it("everything but one", () => {
    const d = make("remove everything except the RSI", { remove: ["rule2", "stop", "rule1"] }, had()); expect(lines(d)).toContain("RSI"); expect(lines(d)).not.toContain("UTC"); expect(d.exit.stop).toBeUndefined();
    const k = make("remove the rest but keep the stop", { remove: ["rule2", "stop"] }, had()); expect(k.exit.stop).toEqual({ pct: 3 });
  });
  it("the old number and the old side need no question", () => {
    const d = make("stop 5% instead of 3%", { stopPct: 5 }, had()); expect(d.exit.stop).toEqual({ pct: 5 }); expect(asked(d)).toBe("");
    const s = make("short instead of long", { direction: "short" }, had()); expect(s.direction).toBe("short"); expect(asked(s)).not.toContain("Which way");
  });
  it("the word only is about what stands next to it", () => {
    const at = (text: string, args: Proposal) => { const u = make(text, args, had()).universe; return u?.kind === "list" ? [...u.symbols].sort() : null; };
    expect(at("SOL long only", { markets: ["SOL"], direction: "long" })).toEqual(["SOL"]); expect(at("SOL long only", { direction: "long" })).toEqual(["ETH", "SOL"]); expect(at("add HYPE, only long", { markets: ["HYPE"], direction: "long" })).toEqual(["ETH", "HYPE", "SOL"]); expect(at("2 coin thôi: BTC và SOL", { markets: ["BTC", "SOL"] })).toEqual(["BTC", "SOL"]);
  });
});

it("small ones", () => {
  expect(detectLanguage("thoi bo volume di")).toBe("Vietnamese"); expect(detectLanguage("add volume")).not.toBe("Vietnamese");
  expect(parseOrderText("Long $100 SOL outperforming BTC, stop 3%", ["BTC", "ETH", "SOL"]).isOrder).toBe(false);
});

describe("a last look at these repairs", () => {
  it("an hour with its own half of the day keeps it", () => {
    for (const [words, from, to, reads] of [["from 8am to 10pm UTC", 8, 22, "08:00 to 22:00 UTC"], ["from 6am to 8pm UTC", 6, 20, "06:00 to 20:00 UTC"], ["from 9am to 11pm UTC", 9, 23, "09:00 to 23:00 UTC"], ["from 11am to 2am UTC", 11, 2, "11:00 to 02:00 UTC"], ["from 8am to 12am UTC", 8, 24, "08:00 to 24:00 UTC"], ["from 8:30am to 10pm UTC", 8.5, 22, "08:30 to 22:00 UTC"], ["từ 8h sáng đến 10h tối giờ Việt Nam", 8, 22, "01:00 to 15:00 UTC"], ["tu 8h sang den 10h toi gio Viet Nam", 8, 22, "01:00 to 15:00 UTC"]] as const)
      for (const p of [{}, { fromHour: from, toHour: to }]) { const d = card(["BTC"], `, only ${words}`, [c("session", p, words)]); expect(lines(d), words + JSON.stringify(p)).toContain(reads); expect(asked(d), words).toBe(""); }
  });
  it("the model's hours that agree with the digits are not changed in silence", () => {
    // "8 to 10pm" said by somebody who means the morning, as the model read it.
    const words = "from 8 to 10pm UTC", d = card(["BTC"], `, only ${words}`, [c("session", { fromHour: 8, toHour: 22 }, words)]); expect(d.questions.length, lines(d)).toBeGreaterThan(0);
  });
  it("days off with one kept", () => {
    for (const [words, on, off] of [["no trades on weekends except Sunday", ["Mon", "Fri", "Sun"], "Sat"], ["không đánh cuối tuần trừ chủ nhật", ["Mon", "Fri", "Sun"], "Sat"], ["don't trade on weekdays except Friday", ["Fri", "Sat", "Sun"], "Mon"]] as const) {
      const d = card(["BTC"], `, ${words}`, [c("session", {}, words)]), row = rowsOf(d).filter((r) => r.label === "And").map((r) => r.text).join();
      if (!d.questions.length && !d.gaps.length) { for (const x of on) expect(row, words).toMatch(x === "Fri" && row.includes("Mon to Fri") ? /Mon to Fri/ : new RegExp(x)); expect(row, words).not.toContain(off); }
    }
  });
  it("a day behind what is cut off", () => {
    const a = "during the US session except the first hour on Fridays", d = card(["BTC"], `, only ${a}`, [c("session", {}, a)]); expect(d.questions.length + d.gaps.length, lines(d)).toBeGreaterThan(0);
    const b = "on Fridays during the US session except the last hour", e = card(["BTC"], `, only ${b}`, [c("session", {}, b)]); expect(lines(e)).toContain("Fri, 09:30 to 15:00 New York"); expect(asked(e)).toBe("");
  });
  it("an order with a card in the chat stays an order", () => {
    for (const s of ["short 2 SOL at 5x, take profit 8%", "long 2 SOL with 3x leverage", "long BTC with 10% stop loss", "long $100 BTC with 10% stop loss", "mua 2 SOL đòn 5x", "short BTC 5x"]) expect(labInstruction(s, true), s).toBeNull();
  });
  it("a market of a rule is not swapped away", () => {
    const d = make("trade SOL and ETH with BTC above its 50 EMA", { markets: ["SOL", "ETH"], conditions: [c("price_vs_ma", { side: "above", length: 50, ma: "ema" }, "BTC above its 50 EMA", { symbol: "BTC" })] }, card(["SOL", "ETH"]));
    expect(d.universe).toEqual({ kind: "list", symbols: ["SOL", "ETH"] });
  });
  it("a closing time next to a target", () => {
    const text = "take profit 6% and close at 4pm UTC", d = make(text, { takeProfitPct: 6, exitWhen: [c("session", { fromHour: 16, toHour: 16 }, "close at 4pm UTC")] }, session());
    expect(d.exit.takeProfit).toBe(6); expect(d.signals.length + d.questions.length + d.gaps.length, lines(d)).toBeGreaterThan(0); expect(lines(d)).toMatch(/1[56]:00/);
    const e = make(text, { takeProfitPct: 6, conditions: [c("session", { toHour: 16 }, "close at 4pm UTC", { replaces: 2 })] }, session()); expect(e.signals.length + e.questions.length + e.gaps.length, lines(e)).toBeGreaterThan(0);
  });
});

describe("the third list", () => {
  const TEN = "from 10:00 to 15:00 New York time", ten = () => card(["BTC"], `, only ${TEN}`, [c("session", { fromHour: 10, toHour: 15, zone: "new_york" }, TEN)]);
  it("a new start on the clock of the card keeps its end", () => {
    for (const [text, params, reads] of [["start at 9:30", { fromHour: 9.5 }, "09:30 to 15:00 New York"], ["start at 9:30", {}, "09:30 to 15:00 New York"], ["start at 9:30 instead", { fromHour: 9.5, toHour: 15 }, "09:30 to 15:00 New York"], ["bắt đầu từ 9h30", { fromHour: 9.5 }, "09:30 to 15:00 New York"], ["stop at 14:00", { toHour: 14 }, "10:00 to 14:00 New York"], ["until 14:00", { toHour: 14 }, "10:00 to 14:00 New York"]] as const) {
      const d = make(text, { conditions: [c("session", params, text, { replaces: 2 })] }, ten()); expect(lines(d), text + JSON.stringify(params)).toContain(reads); expect(asked(d), text).toBe("");
    }
  });
  it("a piece of the session on one day", () => {
    for (const [words, reads] of [["the last hour on Fridays of the US session", "Fri, 15:00 to 16:00 New York"], ["the last hour of the US session on Fridays", "Fri, 15:00 to 16:00 New York"], ["the first 2 hours on Mondays of the US session", "Mon, 09:30 to 11:30 New York"]] as const) {
      const d = card(["BTC"], `, only ${words}`, [c("session", {}, words)]); if (!d.questions.length && !d.gaps.length) expect(lines(d), words).toContain(reads);
    }
  });
  it("skipping the stop", () => {
    for (const text of ["skip the stop, 2% target, 8 to 12 UTC", "skip the stop", "no stop please", "lose the stop", "không cần stop nữa"]) expect(make(text, { remove: ["stop"], ...(text.includes("2%") ? { takeProfitPct: 2, conditions: [c("session", { fromHour: 8, toHour: 12, zone: "utc" }, "8 to 12 UTC")] } : {}) }, card()).exit.stop, text).toBeUndefined();
    for (const text of ["skip the target, keep the stop", "don't skip the stop"]) expect(make(text, { remove: ["stop"] }, card()).exit.stop, text).toEqual({ pct: 3 });
  });
  it("one more day, and no window at all", () => {
    const mon = () => card(["BTC"], ", only on Mondays from 8:00 to 11:00 UTC", [c("session", { days: ["mon"], fromHour: 8, toHour: 11 }, "on Mondays from 8:00 to 11:00 UTC")]), bare = () => card(["BTC"], ", only on Mondays", [c("session", { days: ["mon"] }, "on Mondays")]);
    for (const text of ["also Wednesdays", "and Wednesdays too", "thêm thứ tư nữa"]) for (const days of [["mon", "wed"], ["wed"]]) for (const had of [mon, bare]) { const d = make(text, { conditions: [c("session", { days }, text, { replaces: 2 })] }, had()); expect(lines(d), text).toContain("Mon, Wed"); expect(asked(d), text).toBe(""); }
    for (const text of ["any day is fine", "cả tuần luôn"]) for (const p of [{ days: ALL }, {}]) { const d = make(text, { conditions: [c("session", p, text, { replaces: 2 })] }, bare()); expect(lines(d), text).not.toMatch(/And: /); expect(asked(d), text).toBe(""); expect(d.gaps, text).toEqual([]); }
    for (const text of ["bỏ giới hạn giờ đi", "bỏ giới hạn thời gian đi", "remove the time limit"]) for (const args of [{ remove: ["rule2"] }, { conditions: [c("session", {}, text, { replaces: 2 })] }]) { const d = make(text, args, session()); expect(lines(d), text).not.toContain("New York"); expect(asked(d), text).toBe(""); expect(d.gaps, text).toEqual([]); }
  });
});
