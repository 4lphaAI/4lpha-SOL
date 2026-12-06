import { describe, expect, it } from "vitest";
import { boldFirstLine, grade, hasTable, language, numbersIn, ungroundedNumbers, words } from "./grade";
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

  it("every scenario names a known pattern and has checks", () => {
    for (const s of spec.scenarios) {
      expect(Object.keys(spec.patterns)).toContain(s.pattern);
      expect(s.turns.length).toBeGreaterThan(0);
      for (const t of s.turns) expect(Object.keys(t.checks).length).toBeGreaterThan(0);
    }
    expect(spec.scenarios.length).toBeGreaterThanOrEqual(40);
  });
});
