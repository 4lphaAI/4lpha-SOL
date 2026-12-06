import { describe, it, expect } from "vitest";
import { hourlyRisk } from "../tools/marketplace-risk-metrics.mjs";
import { gridHourlyCloses } from "../tools/marketplace-grid-replay.mjs";

const start = Date.UTC(2026,0,2), day = 86400000;

describe("common Marketplace risk measures", () => {
  it("keeps hourly peaks and uses only UTC daily returns in the annualized Sharpe", () => {
    const equity = Array(97).fill(100);
    equity[1] = 150;
    equity[2] = 90;
    equity.fill(110,24,48);
    equity.fill(99,48,96);
    equity[96] = 103.95;
    const result = hourlyRisk(start,start+4*day,equity);
    const daily = [0.10,-0.10,0,0.05], avg = 0.0125;
    const sd = Math.sqrt(daily.reduce((s,r)=>s+(r-avg)**2,0)/3);
    expect(result.hourlyCloses).toBe(96);
    expect(result.dailyReturnCount).toBe(4);
    expect(result.maxDrawdown).toBe(0.4);
    expect(result.sharpeRatio).toBeCloseTo(avg/sd*Math.sqrt(365),7);
    expect(result.netReturn).toBeCloseTo(0.0395,7);
  });
  it("includes idle days, returns null for zero variance, and rejects incomplete periods", () => {
    expect(hourlyRisk(start,start+3*day,Array(73).fill(1))).toMatchObject({sharpeRatio:null,maxDrawdown:0,dailyReturnCount:3});
    expect(()=>hourlyRisk(start,start+3*day,Array(72).fill(1))).toThrow();
    expect(()=>hourlyRisk(start+3600000,start+day+3600000,Array(25).fill(1))).toThrow();
    const values = Array(49).fill(1); values.fill(0,24);
    expect(hourlyRisk(start,start+2*day,values)).toMatchObject({maxDrawdown:1,sharpeRatio:null});
  });
  it("marks open Grid inventory hourly, then holds the paid stop value until expiry", () => {
    const hour = day/24;
    const bars = Array.from({length:721},(_,i)=>({t:start+(i-1)*hour,o:100,h:100,l:100,c:100}));
    Object.assign(bars[1], {h:111,c:111});
    Object.assign(bars[2], {o:111,l:111,h:131,c:130});
    const funding = new Map(bars.map(b=>[b.t/hour,0]));
    funding.set(bars[2].t/hour,0.001);
    const qty = 0.005, makerFee = qty*110*0.00005, exitFee = qty*130*0.00155;
    const credited = qty*111*0.001;
    const terminal = 1+qty*(110-130)-makerFee-exitFee+credited;
    const closes = gridHourlyCloses({bars,funding},0,{emptySlot:1,lineRatios:[0.9,1,1.1],leverage:1,maxLeverage:25},
      {halfWidthBps:1000,stopSteps:2},{makerBps:0.5,takerBps:3.5,exitImpactBps:2,stopSlippageBps:10},
      {fills:1,stopped:true,liquidated:false,ret:terminal-1,feeShare:makerFee+exitFee,fundingShare:credited});
    expect(closes[0]).toBeCloseTo(1+qty*(110-111)-makerFee,12);
    expect(closes[1]).toBeCloseTo(terminal,12);
    expect(new Set(closes.slice(1)).size).toBe(1);
    expect(hourlyRisk(start,start+30*day,[1,...closes]).dailyReturnCount).toBe(30);
  });
});
