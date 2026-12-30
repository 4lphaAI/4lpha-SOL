// The sample of the strategy pages (app/sim/sample): its figures agree, every state draws, and the live site does not have it.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { MARKET_SYMBOLS } from "@4lpha/strategy-engine";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import Page from "@/app/sim/sample/page";
import { Coin } from "@/components/strategy/Coin";
import { Pages } from "@/components/strategy/SamplePages";
import { WalletProvider } from "@/lib/wallet/WalletProvider";
import { sampleOf } from "@/components/strategy/sampleData";

const NOW = Date.UTC(2026, 11, 29, 11), sample = sampleOf(NOW), text = (first: string | null) => renderToStaticMarkup(<WalletProvider><Pages sample={sample} first={first} /></WalletProvider>).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
afterEach(() => vi.unstubAllEnvs());

describe("the sample", () => {
  it("adds up: start, closed trades and open positions are what the account is worth", () => {
    for (const r of sample.runs) {
      const closed = r.rows.reduce((s, x) => s + x.pnl, 0), open = r.positions.reduce((s, x) => s + x.gain, 0);
      expect(r.equity).toBeCloseTo(1000 + closed + open, 6); expect(r.returnPct).toBeCloseTo((r.equity - 1000) / 10, 6); expect(r.line[0]![1]).toBeCloseTo(1000, 6); expect(r.line.at(-1)![1]).toBeCloseTo(r.equity, 6);
      expect(r.positions.reduce((s, x) => s + x.margin, 0)).toBeLessThan(r.equity); expect([r.trades, r.open]).toEqual([r.rows.length, r.positions.length]);
      for (const x of r.positions) { const up = x.side === "long" ? 1 : -1; expect(Math.sign(x.gain)).toBe(Math.sign(up * (x.mark - x.entry))); expect(up * (x.mark - x.stop!)).toBeGreaterThan(0); if (x.target !== null) expect(up * (x.target - x.mark)).toBeGreaterThan(0); }
      for (const x of r.rows) { expect(x.openedAt).toBeGreaterThanOrEqual(r.startedAt); expect(x.closedAt).toBeGreaterThan(x.openedAt); expect(x.closedAt).toBeLessThanOrEqual(r.endedAt ?? NOW); expect(r.symbols).toContain(x.symbol); }
      for (const x of r.positions) expect(r.symbols).toContain(x.symbol);
    }
  });
  it("draws the list and each strategy, and says that it is a sample", () => {
    const list = text(null); for (const s of sample.data.strategies) expect(list).toContain(s.name);
    expect(list).toContain("All 5 Running 4 Ended 1 Public 2"); expect(list).toMatch(/Win rate .*Max DD/); expect(list).not.toMatch(/Trend(?! Rider)|places for simulations/);
    for (const x of [null, ...sample.shows.map((s) => s.id)]) expect(text(x)).toContain("Sample. Made-up strategies");
    const first = text(sample.shows[0]!.id); expect(first).toContain("Open 2 Closed 3"); expect(first).toMatch(/SOL Long .* ETH Short/); expect(first).toContain("In 4lphaSim since"); expect(first).toContain("Closes by the rules from before the last edit"); expect(first).not.toMatch(/backtest|version/i); const theirs = text(sample.shows[1]!.id); expect(theirs).toContain("by Trust Me Bro Copy"); expect(theirs).toContain("Open 2 Closed 3"); expect(theirs).not.toMatch(/ Edit |Stop and delete/); expect(text(sample.shows[2]!.id)).toContain("Only you can see it.");
    expect(text(sample.shows[3]!.id)).not.toMatch(/Prices are back|Put on hold|Not taken/); expect(text(sample.shows[4]!.id)).toContain("Ended by the drawdown stop"); expect(text(sample.shows[5]!.id)).toContain("Nothing is open.");
    expect(sample.data.strategies.map((s) => Math.sign(s.run!.returnPct))).toEqual([1, 1, -1, -1, 0]);
  });
  it("is not there on the live site", () => {
    vi.stubEnv("NODE_ENV", "production"); expect(() => Page()).toThrow(/NOT_FOUND|404/); vi.stubEnv("NODE_ENV", "development"); expect(Page()).toBeTruthy();
  });
});

it("every market has a logo that is there", () => {
  for (const x of MARKET_SYMBOLS) { const src = /src="([^"]+)"/.exec(renderToStaticMarkup(<Coin symbol={x} />))?.[1]; expect(src, x).toBeTruthy(); expect(src!.startsWith(`https://phoenixcdn.trade/logos/${x}/`) || existsSync(join(process.cwd(), "public", src!)), x).toBe(true); }
});
