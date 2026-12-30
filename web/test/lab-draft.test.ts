import { describe, expect, it } from "vitest";
import { conditionText } from "@4lpha/strategy-engine";
import { draftFrom } from "@/lib/lab/check";
import { checked, locked, nextQuestion, rowsOf, type Draft } from "@/lib/lab/draft";
import { ASKS, BAD, GOOD, type Case } from "./lab/prompts";

const symbols = (d: Draft) => (d.universe?.kind === "list" ? [...d.universe.symbols] : null);
function check(x: Case): Draft {
  const d = draftFrom(x.args, x.text, "card"), rows = new Map(rowsOf(d).map((r) => [r.path, r.text]));
  const got = {
    rules: [...rows].filter(([p]) => p.startsWith("entry.")).map(([, t]) => t), direction: d.direction, stop: rows.get("exit.stop") === "None" ? null : rows.get("exit.stop"), target: rows.get("exit.takeProfit") ?? null,
    asks: d.questions.map((q) => q.id), gaps: d.gaps.map((g) => g.id).sort(), off: d.entry.flat().filter((c) => !c.on).map((c) => conditionText(c.condition, { timeframe: d.timeframe, direction: "long" })),
    ...(x.markets !== undefined ? { markets: symbols(d) } : {}), ...(x.timeframe ? { timeframe: d.timeframe } : {}), lines: Object.fromEntries(Object.keys(x.lines ?? {}).map((p) => [p, rows.get(p)])),
  };
  expect(got).toEqual({
    rules: x.rules, direction: x.direction, stop: x.stop, target: x.target, asks: x.asks ?? [], gaps: [...(x.gaps ?? [])].sort(), off: x.off ?? [], ...(x.markets !== undefined ? { markets: x.markets } : {}),
    ...(x.timeframe ? { timeframe: x.timeframe } : {}), lines: x.lines ?? {},
  });
  return d;
}

describe("words to a card: the prompt set", () => {
  for (const x of GOOD) it(x.name, () => {
    const d = check(x);
    // Only "when should it close?" may be left, for a card on which nothing closes a position.
    const q = nextQuestion(d);
    if (q) expect(q.id).toBe("close"); else { expect(checked(d)).toMatchObject({ ok: true }); expect(locked(d)).toBeNull(); }
  });
});
describe("words to a card: what is asked", () => {
  for (const x of ASKS) it(x.name, () => { expect(locked(check(x))).not.toBeNull(); });
});
describe("words to a card: a wrong model", () => {
  for (const x of BAD) it(x.name, () => { check(x); });
});
