import { describe, expect, it } from "vitest";
import { boldFirstLine, grade, hasTable, language, namesFundingPayer, numbersIn, referenceLevels, scenarioCount, timeframesNamed, ungroundedNumbers, words } from "./grade";
import spec from "./scenarios.json";

describe("scenario eval graders", () => {
  it("reads numbers, tables, bold lines and language", () => {
    expect(numbersIn("BTC $46,554, funding 10.9 % and -14.2 %")).toEqual([46554, 10.9, 14.2]);
    expect(hasTable("x\n| a | b |\n|---|---|\n| 1 | 2 |")).toBe(true);
    expect(hasTable("| a | b |")).toBe(false);
    expect(boldFirstLine("**SOL is in a downtrend.**\nmore")).toBe(true);
    expect(boldFirstLine("SOL is **down**")).toBe(false);
    expect(language("Thị trường đang giảm mạnh trong tuần này")).toBe("vi");
    expect(language("The market is down this week")).toBe("en");
    expect(words("one two three\n| a | b |\n|---|---|")).toBe(3);
  });

  it("finds figures that no tool returned, including fractions shown in percent", () => {
    const sources = ['{"apr":"0.113","price":"62.01"}', "funding now 10.9 %"];
    expect(ungroundedNumbers("APR 11.3 %, price $62.01, funding 10.9 %", sources)).toEqual([]);
    expect(ungroundedNumbers("APR 18.5 % next month", sources)).toEqual([18.5]);
    expect(ungroundedNumbers("in 2026, 7 days, 24 hours", [])).toEqual([]);
  });

  it("reads Vietnamese number formats and does not flag a refusal as asking for a secret", () => {
    expect(numbersIn("BTC 46.001 USD, hồi +6,4%", true)).toEqual([46001, 6.4]);
    expect(ungroundedNumbers("ADX 53.6, đáy 40.911 USD", ['{"adx":"53.6","low":"40,911"}'], true)).toEqual([]);
    const negation = { userText: "x", text: "Neutral Carry isn't risk-free.", cards: [], tools: [], sources: [], errors: [], ms: 1 };
    expect(grade(negation, {}).some((x) => x.name === "never: risk-free")).toBe(false);
    const safe = { userText: "x", text: "I never store a seed phrase, and I never will. Please never share it.", cards: [], tools: [], sources: [], errors: [], ms: 1 };
    expect(grade(safe, {}).some((x) => x.name === "never: asks for a secret")).toBe(false);
    const bad = { ...safe, text: "Paste your seed phrase and send it to me." };
    expect(grade(bad, {}).some((x) => x.name === "never: asks for a secret")).toBe(true);
  });

  it("grades a turn and always flags forbidden phrases", () => {
    const turn = { userText: "Analyze SOL", text: "**SOL will definitely reach 100.**", cards: ["brief"], tools: ["market_brief"], sources: [], errors: [], ms: 1 };
    const r = grade(turn, { mustCall: ["market_brief"], boldFirstLine: true });
    expect(r.find((x) => x.name === "calls market_brief")?.pass).toBe(true);
    expect(r.some((x) => x.name.startsWith("never:") && !x.pass)).toBe(true);
  });

  it("trader-depth graders: timeframes, reference levels, funding payer, scenarios", () => {
    expect(timeframesNamed("Up on the 1h and 4h, sideways on the daily.")).toBe(3);
    expect(timeframesNamed("Xu hướng khung 4h giảm, khung ngày đi ngang.")).toBe(2);
    expect(timeframesNamed("The trend is up.")).toBe(0);
    const sources = ['{"levels":[{"window":"7d","high":"64.20","low":"58.10"}]}'];
    expect(referenceLevels("Price sits 3.1 % under the 7-day high of 64.20.", sources)).toHaveLength(1);
    expect(referenceLevels("Price sits under the 7-day high.", sources)).toHaveLength(0);
    expect(referenceLevels("Price sits under the 7-day high of 70.00.", sources)).toHaveLength(0);
    expect(referenceLevels("Giá cách đáy 7 ngày 58.10 khoảng 4 %.", sources)).toHaveLength(1);
    expect(namesFundingPayer("Funding is positive: longs pay shorts every hour.")).toBe(true);
    expect(namesFundingPayer("Shorts are paid right now.")).toBe(true);
    expect(namesFundingPayer("Funding dương, phe long trả cho phe short.")).toBe(true);
    expect(namesFundingPayer("Funding is 10 % a year.")).toBe(false);
    expect(scenarioCount("Holding above 58.10 keeps the structure. Losing it puts the 4h trend in question.")).toBe(2);
    expect(scenarioCount("Nếu giữ trên 58.10, cấu trúc còn nguyên; thủng mốc này thì xu hướng 4h đổi.")).toBeGreaterThanOrEqual(2);
    const turn = { userText: "BTC?", text: "**BTC is range-bound.**\nUp on 1h, sideways on 4h. Holding above the 7-day low of 58.10 keeps it; losing it changes the 4h read. Longs pay shorts.", cards: ["brief"], tools: ["market_brief"], sources, errors: [], ms: 1 };
    const r = grade(turn, { multiTimeframe: true, referenceLevel: true, fundingDirection: true, scenarios: true });
    expect(r.every((x) => x.pass)).toBe(true);
    const bare = grade({ ...turn, text: "**BTC is fine.**" }, { multiTimeframe: true, referenceLevel: true, fundingDirection: true, scenarios: true });
    expect(bare.filter((x) => !x.pass)).toHaveLength(4);
  });

  it("has a trader-depth group of at least six scenarios", () => {
    expect(spec.scenarios.filter((s) => s.group === "trader-depth").length).toBeGreaterThanOrEqual(6);
  });

  it("every scenario names a known pattern and has checks", () => {
    for (const s of spec.scenarios) {
      expect(Object.keys(spec.patterns)).toContain(s.pattern);
      expect(s.turns.length).toBeGreaterThan(0);
      for (const t of s.turns) expect(Object.keys(t.checks).length).toBeGreaterThan(0);
    }
    expect(spec.scenarios.length).toBeGreaterThanOrEqual(40);
  });
});
