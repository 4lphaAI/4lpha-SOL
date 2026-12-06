import { describe, expect, it } from "vitest";
import { candidateSetups, chainCampaigns, replayCampaign } from "../tools/marketplace-dca-replay.mjs";
import { simulateWindow } from "../tools/futures-dca-backtest.mjs";
import report from "../fixtures/marketplace-dca-replay.json";

const HOUR=3_600_000;
const bar=(hour,o,h,l,c)=>({t:hour*HOUR,o,h,l,c});
const lookup=(market,preset,leverage)=>candidateSetups(market)
  .find(s=>s.preset===preset && s.leverage===leverage);

describe("DCA chronological marketplace replay",()=>{
  it("uses UI order budgets, leverage caps, both directions and unmodified named presets",()=>{
    expect(candidateSetups("BTC")).toHaveLength(56);
    expect(candidateSetups("HYPE")).toHaveLength(42);
    expect(candidateSetups("HYPE").some(s=>s.leverage===5)).toBe(false);
    expect(lookup("BTC","r2-steady-short",1)).toMatchObject({mode:"named",
      params:{base:30,dca:20,n:6,step:1.5,sm:1.2,am:1,tp:1.5,sl:15}});
    expect(lookup("BTC","r2-steady-short",5).mode).toBe("manual");
    expect(lookup("SOL","r2-active-long",2).params).toMatchObject({base:30,dca:12,n:10,sm:1.1});
    expect(report.rows.filter(r=>r.market==="HYPE").every(r=>!r.training && !r.eligible)).toBe(true);
  });

  it("reproduces the earlier simulator on its shared 2x ladder and uses the correct short funding sign",()=>{
    const bars=[bar(0,100,101,96,97),bar(1,97,102,95,101),bar(2,101,105,99,104)];
    const funding=new Map([[0,0.0001],[1,0.0001],[2,0.0001]]);
    for (const side of ["short","long"]) {
      const setup=lookup("ETH","r2-manual-3-15-"+side,2);
      const legacy=simulateWindow(bars,funding,{market:"ETH",side,leverage:2,takeProfit:0.015,stopLoss:0.12,spacing:0.03});
      const r=replayCampaign(bars,funding,setup);
      expect(r.ret).toBeCloseTo(legacy.ret,12);
      expect(r.fundingPaid).toBeCloseTo(legacy.fundingPaid/140,12);
      expect(r.fees).toBeCloseTo(legacy.fees/140,12);
      expect(r.slippage).toBeGreaterThan(0);
    }
  });

  it("gives a gap liquidation precedence over a theoretical stop fill at high leverage",()=>{
    const bars=[bar(0,100,100,91.5,92),bar(1,67,70,60,65)];
    const funding=new Map([[0,0],[1,0]]);
    const high=replayCampaign(bars,funding,lookup("BTC","r2-manual-1-25-long",5));
    const low=replayCampaign(bars,funding,lookup("BTC","r2-manual-1-25-long",1));
    expect(high.stop).toBe("liquidation");
    expect(high.ret).toBe(-1);
    expect(low.stop).toBe("stop");
    expect(low.ret).toBeGreaterThan(-1);
  });

  it("compounds disjoint campaign results and keeps the full drawdown across windows",()=>{
    const make=offset=>Array.from({length:720},(_,i)=>bar(offset+i,100,100,100,100));
    const windows=[make(0),make(720)];
    const funding=new Map(windows.flat().map(b=>[b.t/HOUR,0]));
    const setup=lookup("BTC","r2-balanced-long",2);
    const one=replayCampaign(windows[0],funding,setup);
    const chained=chainCampaigns({windows,omitted:0},funding,setup);
    expect(chained.netReturn).toBeCloseTo((1+one.ret)**2-1,7);
    expect(chained.apr).toBeCloseTo(chained.netReturn*365/60,7);
    expect(chained.maxDrawdown).toBeGreaterThan(one.drawdown);
    expect(()=>chainCampaigns({windows:[make(0),make(719)],omitted:0},funding,setup)).toThrow("Noncontiguous");
    expect(()=>chainCampaigns({windows,omitted:1},funding,setup)).toThrow("Incomplete");
  });

  it("reports exact replay APR, both mean and median and negative outcomes for every leverage",()=>{
    expect(report.rows).toHaveLength(210);
    const row=report.rows.find(r=>r.market==="ETH" && r.preset==="r2-manual-3-15-short" && r.leverage===2);
    expect(row.test).toMatchObject({from:"2026-01-02",toExclusive:"2026-11-28",days:330});
    expect(row.test.equity).toHaveLength(12);
    expect(row.test.apr).toBeCloseTo((row.test.campaignReturns.reduce((v,r)=>v*(1+r),1)-1)*365/330,7);
    expect(row.distribution.windows).toBe(43);
    const sorted=[...row.distribution.returns].sort((a,b)=>a-b);
    expect(row.distribution.median).toBeCloseTo(sorted[21],7);
    expect(row.distribution.meanReturn).toBeCloseTo(sorted.reduce((a,b)=>a+b,0)/43,7);
    expect(row.test.maxDrawdown).toBeGreaterThan(0.4);
    expect(report.rows.find(r=>r.market==="ETH" && r.preset===row.preset && r.leverage===5).test.apr).toBeLessThan(0);
  });
});
