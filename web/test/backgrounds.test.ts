import { beforeEach, describe, expect, it } from "vitest";
import { BACKGROUNDS, BACKGROUND_KEY, DEFAULT_BACKGROUND, loadBackground, parseBackground, saveBackground, subscribeBackground } from "@/lib/copilot/backgrounds";

describe("Sigma backgrounds", () => {
  beforeEach(() => window.localStorage.clear());

  it("offers five to eight looks with unique ids and the default among them", () => {
    expect(BACKGROUNDS.length).toBeGreaterThanOrEqual(5);
    expect(BACKGROUNDS.length).toBeLessThanOrEqual(8);
    const ids = BACKGROUNDS.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain(DEFAULT_BACKGROUND);
  });

  it("accepts known ids and falls back for anything else", () => {
    for (const b of BACKGROUNDS) expect(parseBackground(b.id)).toBe(b.id);
    for (const bad of [null, undefined, "", "Void", "../../etc", "<script>", "constructor"]) expect(parseBackground(bad)).toBe(DEFAULT_BACKGROUND);
  });

  it("saves, loads and notifies subscribers", () => {
    let calls = 0;
    const off = subscribeBackground(() => calls++);
    expect(loadBackground()).toBe(DEFAULT_BACKGROUND);
    saveBackground("horizon");
    expect(window.localStorage.getItem(BACKGROUND_KEY)).toBe("horizon");
    expect(loadBackground()).toBe("horizon");
    expect(calls).toBe(1);
    off();
    saveBackground("pixel");
    expect(calls).toBe(1);
  });

  it("ignores a corrupted stored value", () => {
    window.localStorage.setItem(BACKGROUND_KEY, "not-a-background");
    expect(loadBackground()).toBe(DEFAULT_BACKGROUND);
  });
});
