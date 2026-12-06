import { describe, expect, it } from "vitest";
import { simulateWindow } from "../tools/futures-dca-backtest.mjs";

const base = { market:"SOL",side:"long",leverage:2,takeProfit:0.03,stopLoss:0.12 };
const bar = (hour,o,h,l,c) => ({t:hour*3600000,o,h,l,c});
const funding = new Map([[0,0],[1,0],[2,0]]);

describe("offline Futures DCA fills", () => {
  it("charges entry and term exit on filled notional, and hourly funding only on open positions", () => {
    const bars = [bar(0,100,100,100,100),bar(1,100,100,100,100)];
    const qty = 40/100.02;
    const actual = simulateWindow(bars,new Map([[0,0.25],[1,0.001]]),base);
    const pnl = qty*(99.98-100.02)-40*0.00035-qty*99.98*0.00035-qty*100*0.001;
    expect(actual.ret).toBeCloseTo(pnl/140,12);
    expect(actual.totalAdds).toBe(0);
    const short = simulateWindow(bars,new Map([[0,0],[1,0.001]]),{...base,side:"short"});
    expect(short.fundingPaid).toBeLessThan(0);
  });
  it("reinvests only on the next hourly open after TP", () => {
    const bar1 = bar(0,100,108,100,100);
    const one = simulateWindow([bar1],funding,base);
    const two = simulateWindow([bar1,{...bar1,t:3600000}],funding,base);
    expect([one.takes,two.takes]).toEqual([1,2]);
    expect(two.ret).toBeCloseTo((1+one.ret)**2-1,12);
  });
  it("fills the ladder before the updated stop and stays flat after SL", () => {
    const first = bar(0,100,101,70,100);
    const stopped = simulateWindow([first],funding,base);
    expect(stopped.totalAdds).toBe(8);
    expect(stopped.stopped).toBe(true);
    expect(simulateWindow([first,bar(1,100,160,100,150)],funding,base)).toEqual(stopped);
    const short = simulateWindow([bar(0,100,140,99,100)],funding,{...base,side:"short"});
    expect([short.totalAdds,short.stopped]).toEqual([8,true]);
  });
  it("fills a gap through the active stop at the open and refuses missing funding", () => {
    const bars = [bar(0,100,100,100,100),bar(1,75,99,75,93)];
    const gap = simulateWindow(bars,funding,base);
    expect([gap.totalAdds,gap.stopped]).toEqual([0,true]);
    expect(gap.ret).toBeLessThan(-0.07);
    expect(()=>simulateWindow(bars,new Map(),base)).toThrow("Missing hourly funding");
  });
});
