import { describe, expect, it } from "vitest";
import { marketplaceCards, relatedMarketplaceCards } from "../lib/backtestCards";
import { markets, readSetup } from "../lib/backtests";
import { replayFor } from "../lib/marketplaceReplay";
import DcaDetail from "../components/design/DcaDetail.jsx";
import GridDetail from "../components/design/GridConfigure.jsx";
import SwitchDetail from "../components/design/RegimeDetail.jsx";
import CarryDetail from "../components/design/CarryDetail.jsx";

const screens = {"futures-dca":DcaDetail, grid:GridDetail, regime:SwitchDetail, "neutral-carry":CarryDetail};

describe("related strategy cards", () => {
  it("links each compact card to the measured market, preset and leverage of its four metrics", () => {
    const published = marketplaceCards();
    for (const strategy of Object.keys(screens)) {
      for (const market of markets) {
        const cards = relatedMarketplaceCards(strategy,market);
        expect(cards.length).toBeGreaterThan(0);
        expect(new Set(cards.map(c=>c.market)).size).toBe(cards.length);
        for (const c of cards) {
          const setup = readSetup(new URL(c.detail,"http://localhost").searchParams);
          expect(setup).toEqual(c.setup);
          expect(setup.strategy).toBe(strategy);
          expect(setup.market).not.toBe(market);
          expect(replayFor(setup).rankable).toBe(true);
          expect(c.metric).toBe("Backtest APR");
          expect(c.stats.map(s=>s.label)).toEqual(["330D Return","Max Drawdown","Sharpe Ratio"]);
          const outside = published.find(featured=>featured.detail===c.detail);
          if (outside) expect([c.apr,c.stats,c.presetLabel]).toEqual([outside.apr,outside.stats,outside.presetLabel]);
        }
      }
    }
  });

  it("opens a recommendation on the chart from the history tab without losing local agent state", () => {
    for (const [strategy,Screen] of Object.entries(screens)) {
      const screen = new Screen({availableUsdc:null});
      screen.setState = patch => Object.assign(screen.state,patch);
      const saved = screen.state.agents;
      const card = relatedMarketplaceCards(strategy,"HYPE")[0];
      const row = replayFor(card.setup);
      screen.state.chart = strategy === "neutral-carry" ? "funding" : "backtest";
      screen.openSetup(card.setup);
      expect(screen.state.chart).toBe("chart");
      expect(screen.state.market).toBe(row.market);
      expect(screen.state.agents).toBe(saved);
      if (strategy === "futures-dca") {
        // Futures DCA runs at 3x at most: a 5x research row opens at 3x with a note.
        expect(screen.state).toMatchObject({side:row.params.side,lev:Math.min(3,row.leverage),step:String(row.params.step),takeProfit:String(row.params.tp),mode:"manual"});
      } else if (strategy === "grid") {
        expect(screen.state).toMatchObject({preset:row.preset,lev:row.leverage,grids:String(row.params.gridCount)});
      } else {
        expect(screen.state.level).toBe(row.preset.replace(/^adx-4h-/,"").replace(/-hype$/,""));
      }
    }
  });
});
