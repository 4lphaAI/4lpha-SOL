import { describe, expect, it } from "vitest";
import report from "../fixtures/marketplace-grid-replay.json";
import { schedule } from "../tools/marketplace-grid-replay.mjs";

describe("Grid Marketplace replay", () => {
  it("seeds the plan at the prior hour close, excludes gaps and never executes the next campaign's first hour", () => {
    const start=Date.parse("2026-01-02"), hour=3_600_000;
    const bars=Array.from({length:721},(_,i)=>({t:start+(i-1)*hour}));
    const funding=new Map(bars.map(({t})=>[t/hour,0]));
    const get=()=>schedule({bars,funding},"2026-01-02","2026-02-01");
    expect(get().sequential.valid).toEqual([{anchor:0,t:start}]);
    funding.delete((start-hour)/hour);
    expect(get().weekly.valid).toHaveLength(1);
    funding.delete((start+719*hour)/hour);
    expect(get().sequential.valid).toHaveLength(0);
    expect(get().coverage.missingFundingHours).toBe(1);
  });

  it("annualizes the actual 11 campaign results and keeps weekly distribution and stress distinct", () => {
    for (const {test,leverage,gridCount,levelsPerSide} of report.rows) {
      expect([leverage,gridCount]).toEqual([1,2*levelsPerSide]);
      expect([test.campaigns.length,test.equity.length,test.windows,test.returns.length]).toEqual([11,12,43,43]);
      expect(test.campaigns[0].from).toBe("2026-01-02");
      expect(test.campaigns.at(-1).untilExclusive).toBe("2026-11-28");
      for(let i=1;i<11;i++) expect(test.campaigns[i].from).toBe(test.campaigns[i-1].untilExclusive);
      const net=test.campaigns.reduce((e,c)=>e*(1+c.ret),1)-1;
      const stressed=test.campaigns.reduce((e,c)=>e*(1+c.stressRet),1)-1;
      expect(test.totalReturn).toBeCloseTo(net,6);
      expect(test.apr).toBeCloseTo(net*365/330,6);
      expect(test.stressApr).toBeCloseTo(stressed*365/330,6);
      expect(test.equity.at(-1)[1]).toBeCloseTo(1+net,6);
      expect(test.meanReturn).toBeCloseTo(test.returns.reduce((s,r)=>s+r,0)/43,6);
      expect(test.grossReturn).toBeGreaterThanOrEqual(test.totalReturn);
    }
    const pass=report.rows.filter(row=>row.test.apr>0.03);
    expect([report.rows.length,pass.length,pass.filter(r=>r.test.apr>0.05).length]).toEqual([164,17,12]);
    const ranked=[...pass].sort((a,b)=>b.test.apr-a.test.apr);
    expect([ranked[0].market,ranked[0].preset,ranked[0].leverage]).toEqual(["HYPE","range-3000-32",1]);
    expect(ranked[0].test.apr).toBeCloseTo(0.14347115,7);
    expect(ranked[0].test.meanReturn).toBeLessThan(0);
    const frozen=pass.filter(r=>r.frozen);
    expect(frozen.map(r=>r.preset)).toEqual(["wide"]);
    expect(frozen[0].test.apr).toBeCloseTo(0.07192194,7);
    expect(frozen[0].test.median).toBeLessThan(0);
  });

  it("keeps training selections and post-hoc screened geometries distinguishable", () => {
    for(const row of report.rows.filter(r=>r.origin==="train-selected-free-range")) {
      expect(row.train.meanReturn).toEqual(Math.max(...report.trainingScan[row.market].map(s=>s.meanReturn)));
      expect(row.train.meanReturn).toBeGreaterThan(0);
    }
    expect(report.coverage.HYPE.train.weeklyComplete).toBe(0);
    expect(report.rows.filter(r=>r.market==="HYPE" && r.frozen).every(r=>r.origin==="named")).toBe(true);
    expect(report.rows.filter(r=>r.origin==="post-hoc-free-range").every(r=>!r.frozen)).toBe(true);
    expect(report.rows.find(r=>r.market==="HYPE").validation.apr).toBeNull();
  });
});
