"use client";
// Market menu for the agent screens (Neutral Carry, Grid, Futures DCA, Regime Switch):
// only the four markets the agents trade. It covers its parent (the header's market block)
// with a transparent button and opens a compact list below it. Read-only.
import { useEffect, useRef, useState } from "react";
import type { Ticker, TradeMarket } from "../../lib/market/types";
import { MARKETS } from "../../lib/market/types";
import { fmtPct, fmtPrice, subscribeTickers, subscribeTradeMarkets } from "../../lib/market/live";
import { TokenMark } from "./MarketPicker";

const LOCAL_LOGO: Record<string, string> = { SOL: "/assets/design/coin-sol.svg", BTC: "/assets/design/coin-btc.svg", ETH: "/assets/design/coin-eth.svg", HYPE: "/assets/design/coin-hype.svg" };
const NAMES: Record<string, string> = { SOL: "Solana", BTC: "Bitcoin", ETH: "Ethereum", HYPE: "Hyperliquid" };
const MAX_LEV: Record<string, number> = { SOL: 25, BTC: 40, ETH: 25, HYPE: 10 };

export interface AgentMarketMenuProps {
  readonly current: string;
  readonly onPick: (symbol: string) => void;
  /** Collateral each market holds, shown under its name (SOL, cbBTC, wETH, wHYPE). */
  readonly collateral?: Readonly<Record<string, string>>;
}

export default function AgentMarketMenu({ current, onPick, collateral }: AgentMarketMenuProps) {
  const [open, setOpen] = useState(false);
  const [tickers, setTickers] = useState<readonly Ticker[]>([]);
  const [meta, setMeta] = useState<readonly TradeMarket[]>([]);
  const boxRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const unT = subscribeTickers(setTickers);
    const unM = subscribeTradeMarkets(setMeta);
    const onDown = (e: PointerEvent) => {
      const panel = boxRef.current?.parentElement;
      if (panel && e.target instanceof Node && !panel.contains(e.target)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      unT();
      unM();
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span ref={boxRef} style={{ position: "absolute", inset: 0 }}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={"Market: " + current + ". Change market"}
        onClick={() => setOpen((o) => !o)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, border: "none", background: "transparent", cursor: "pointer" }}
      />
      {open ? (
        <div role="listbox" aria-label="Agent markets" style={{ position: "absolute", top: "calc(100% + 8px)", left: "-8px", zIndex: 80, width: "420px", padding: "6px", border: "1px solid var(--line-2)", borderRadius: "12px", background: "var(--raised)", boxShadow: "var(--shadow-modal)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 0.9fr 0.9fr 0.9fr", gap: "6px", padding: "6px 10px 8px", font: "500 11px/1 var(--font-sans)", color: "var(--ink-3)" }}>
            <span>{"Market"}</span>
            <span style={{ textAlign: "right" }}>{"Price"}</span>
            <span style={{ textAlign: "right" }}>{"24h change"}</span>
            <span style={{ textAlign: "right" }}>{"1h funding"}</span>
          </div>
          {MARKETS.map((k) => {
            const t = tickers.find((x) => x.symbol === k);
            const m = meta.find((x) => x.symbol === k);
            const on = k === current;
            const up = t ? t.change24hPct >= 0 : true;
            return (
              <button
                key={k}
                type="button"
                role="option"
                aria-selected={on}
                className="sol-mkrow"
                {...(on ? { "aria-current": "true" as const } : {})}
                onClick={() => {
                  setOpen(false);
                  if (!on) onPick(k);
                }}
                style={{ display: "grid", gridTemplateColumns: "1.4fr 0.9fr 0.9fr 0.9fr", gap: "6px", alignItems: "center", width: "100%", minHeight: "44px", padding: "6px 10px", border: on ? "1px solid rgb(134 220 87 / 0.24)" : "1px solid transparent", borderRadius: "8px", background: on ? "var(--brand-tint)" : "transparent", color: "var(--ink-1)", font: "500 12px/1.2 var(--font-sans)", textAlign: "right", cursor: "pointer" }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "10px", textAlign: "left", minWidth: 0 }}>
                  <TokenMark symbol={k} logo={m?.logo ?? LOCAL_LOGO[k] ?? null} size={22} />
                  <span style={{ display: "flex", flexDirection: "column", gap: "3px", minWidth: 0 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px", font: "600 13px/1 var(--font-sans)" }}>
                      {k + "-PERP"}
                      <span style={{ padding: "2px 4px", borderRadius: "4px", background: "var(--raised-3)", font: "600 10px/1 var(--font-sans)" }}>{(m?.maxLeverage ?? MAX_LEV[k]) + "x"}</span>
                    </span>
                    <span style={{ font: "400 11px/1 var(--font-sans)", color: "var(--ink-3)" }}>{collateral?.[k] ? "Spot: " + collateral[k] : NAMES[k]}</span>
                  </span>
                </span>
                <span>{t ? fmtPrice(t.markPrice) : "-"}</span>
                <span style={{ color: up ? "var(--profit)" : "var(--loss)" }}>{t ? fmtPct(t.change24hPct) : "-"}</span>
                <span style={{ color: t && t.fundingHourlyPct < 0 ? "var(--loss)" : "var(--profit)" }}>{t ? fmtPct(t.fundingHourlyPct, 4) : "-"}</span>
              </button>
            );
          })}
          <div style={{ padding: "8px 10px 4px", font: "400 11px/1.4 var(--font-sans)", color: "var(--ink-3)" }}>{"Agents trade these four Phoenix markets. Any other market: Trade."}</div>
        </div>
      ) : null}
    </span>
  );
}
