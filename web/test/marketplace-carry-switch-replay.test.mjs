import { describe, expect, it } from "vitest";
import { carryBars, prepareFunding, prepareRegimes, replay, walkGrid } from "../tools/marketplace-carry-switch-replay.mjs";
import result from "../fixtures/marketplace-carry-switch-replay.json";

const HOUR = 3_600_000, DAY = HOUR*24;
const neutral = { strategy:"neutral-carry", market:"SOL", bufferBps:2000 };
const rules = {
  gridFees:{makerBps:0.5,takerBps:3.5,exitImpactBps:2,stopSlippageBps:10},
  carry:{enterApr7d:0.05,exitBelowApr7d:0,panicBelowApr24h:-0.3,minHoldHours:168},
  band:{bandCheckHours:24,bandBps:1000},
};
const bars = n => Array.from({length:n},(_,i) => ({t:i*HOUR,o:100,h:100,l:100,c:100}));

describe("Carry and Smart Switch chronological replay", () => {
  it("never uses the current settlement or today's unfinished daily close", () => {
    const rates = new Map(Array.from({length:169},(_,i) => [i*HOUR,i===168 ? 1 : 0]));
    expect(prepareFunding([168*HOUR],rates).get(168*HOUR)).toEqual({d7:0,h24:0});
    const marks = carryBars(new Map([[DAY,0],[2*DAY-HOUR,0]]),[{t:0,c:80},{t:DAY,c:160}]);
    expect(marks.map(b=>[b.o,b.c])).toEqual([[80,80],[80,160]]);
  });
  it("warms Wilder signals only with completed contiguous four-hour bars", () => {
    const fake = {regime:{windowBuckets:2},aggregate:rows=>Array.from({length:Math.ceil(rows.length/4)},(_,k)=>({
      k, end:(4*k+3)*HOUR, c:rows[4*k+3]?.c})),
      indicators:xs=>xs.map(x=>({atr:x.c})),classify:xs=>xs.map(()=>({regime:"range"}))};
    const sample=bars(12);
    sample[11].c=400;
    const complete=prepareRegimes(sample,fake), prefix=prepareRegimes(sample.slice(0,9),fake);
    expect(complete.get(8*HOUR)).toEqual(prefix.get(8*HOUR));
    expect(prefix.has(12*HOUR)).toBe(false);
    expect(complete.get(12*HOUR).atr).toBe(400);
  });
  it("settles funding on incoming inventory, charges both legs on entry and final exit", () => {
    const sample=bars(2), rates=new Map([[0,1],[HOUR,0.001]]);
    const signals=new Map(sample.map(b=>[b.t,{d7:0.08,h24:0.05}]));
    const r=replay({bars:sample,rates,funding:signals},neutral,rules,0,2*HOUR);
    const expectedFees=2*(3.5+3)/10000*800*2;
    expect(r.fundingUsdc).toBeCloseTo(0.8,8);
    expect(r.feesUsdc).toBeCloseTo(expectedFees,8);
    expect(r.netReturn).toBeCloseTo((0.8-expectedFees)/1000,8);
    expect(r.equity.at(-1)[1]).toBeCloseTo(1000+0.8-expectedFees,8);
  });
  it("executes the grid stop before any subsequent candle reversal", () => {
    const grid={lower:85,upper:115,qty:1,levels:[{price:90,side:1},{price:100,side:0},{price:110,side:-1}]};
    const trades=[];
    walkGrid(grid,{o:100,l:80,h:115,c:105},(q,p)=>trades.push([q,p]),p=>trades.push(["stop",p]));
    expect(trades).toEqual([[1,90],["stop",85]]);
  });
  it("retains per-buffer test APRs, complete common clocks and partial Phoenix coverage", () => {
    expect(result.rows).toHaveLength(22);
    for (const row of result.rows) {
      expect(row.test.observedHours).toBe(7920);
      expect(row.test.apr).toBeCloseTo(row.test.netReturn*365/330,7);
      expect(row.test.equity[0][1]).toBe(1000);
      expect(row.test.equity.at(-1)[1]/1000-1).toBeCloseTo(row.test.netReturn,7);
      if (row.strategy==="regime") expect(row.preset).toMatch(/^adx-4h-/);
      else {
        expect(row.phoenixTest.coverage).toBeLessThan(1);
        expect(row.phoenixTest.apr).toBeNull();
      }
    }
    const hype=result.rows.filter(r=>r.strategy==="regime" && r.market==="HYPE");
    expect(hype[0].test.apr).not.toBe(hype[1].test.apr);
  });
});
