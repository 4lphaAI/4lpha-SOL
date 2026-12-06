"use client";
// Footer ticker, rewritten by hand from the Claude Design export "Ticker.dc.html" (2026-12-05).
// Live Phoenix stats for the four agent markets (shared stream), token logos from Phoenix's CDN,
// and two status dots: the Phoenix feed and the web app's Solana RPC (Helius).
/* eslint-disable react/no-did-mount-set-state -- the setState calls run later, in subscription callbacks */
import React from "react";
import { subscribeTickers, subscribeTradeMarkets, fmtPrice } from "../../lib/market/live";

const LOCAL_LOGO = { SOL: "/assets/design/coin-sol.svg", BTC: "/assets/design/coin-btc.svg", ETH: "/assets/design/coin-eth.svg", HYPE: "/assets/design/coin-hype.svg" };
const FRESH_MS = 30000;

function Dot({ on, label, title }) {
  return (
    <span title={title} style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "var(--ink-2)" }}>
      <span style={{ width: "6px", height: "6px", borderRadius: "999px", background: on ? "var(--live)" : on === false ? "var(--warning, #f5a524)" : "var(--ink-4)" }} />
      {label}
    </span>
  );
}

export default class TickerScreen extends React.Component {
  constructor(props) {
    super(props);
    this.state = { tickers: [], markets: [], seenAt: 0, rpc: null, now: Date.now() };
  }
  componentDidMount() {
    this.unT = subscribeTickers((tickers) => this.setState({ tickers, seenAt: Date.now() }));
    this.unM = subscribeTradeMarkets((markets) => this.setState({ markets }));
    this.checkRpc();
    this.rpcTimer = setInterval(() => this.checkRpc(), 30000);
    this.clock = setInterval(() => this.setState({ now: Date.now() }), 5000);
  }
  componentWillUnmount() {
    if (this.unT) this.unT();
    if (this.unM) this.unM();
    clearInterval(this.rpcTimer);
    clearInterval(this.clock);
  }
  async checkRpc() {
    try {
      const res = await fetch("/api/rpc/health", { cache: "no-store" });
      const body = await res.json();
      this.setState({ rpc: body.data || { configured: false, ok: false } });
    } catch {
      this.setState({ rpc: { configured: true, ok: false } });
    }
  }
  render() {
    const { tickers, markets, seenAt, rpc, now } = this.state;
    const logo = (sym) => (markets.find((m) => m.symbol === sym) || {}).logo || LOCAL_LOGO[sym] || null;
    const phoenixOn = seenAt ? now - seenAt < FRESH_MS : null;
    const rpcOn = rpc ? (rpc.configured ? rpc.ok : null) : null;
    const rpcTitle = !rpc ? "Checking the Solana RPC" : !rpc.configured ? "Add WEB_SOLANA_RPC_URL to the root .env" : rpc.ok ? "Helius RPC is healthy" : "Helius RPC is not answering";
    return (
      <footer aria-label="Market prices" style={{ display: "flex", alignItems: "center", gap: "22px", height: "34px", padding: "0 20px", borderTop: "1px solid var(--line-1)", background: "rgb(21 25 29 / 0.94)", backdropFilter: "saturate(1.1) blur(12px)", color: "var(--ink-1)", overflowX: "auto", whiteSpace: "nowrap" }}>
        {tickers.map((t) => {
          const up = t.change24hPct >= 0;
          const src = logo(t.symbol);
          return (
            <a key={t.symbol} href={"/trade/" + t.symbol.toLowerCase()} onClick={(event) => {
              if (!this.props.onPickMarket || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              this.props.onPickMarket(t.symbol);
            }} style={{ display: "inline-flex", alignItems: "center", gap: "7px", fontSize: "12px", color: "var(--ink-1)", textDecoration: "none" }}>
              {src ? <img src={src} alt="" width={14} height={14} style={{ width: "14px", height: "14px", borderRadius: "999px", display: "block" }} /> : null}
              <span style={{ fontWeight: 600 }}>{t.symbol}</span>
              <span>{fmtPrice(t.markPrice)}</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "2px", color: up ? "var(--profit)" : "var(--loss)" }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={up ? "M7 14l5-5 5 5" : "M7 10l5 5 5-5"} />
                </svg>
                {(up ? "+" : "") + t.change24hPct.toFixed(2) + "%"}
              </span>
            </a>
          );
        })}
        <span style={{ flex: 1 }} />
        <Dot on={phoenixOn} label="Phoenix" title={phoenixOn ? "Live Phoenix data" : "Waiting for Phoenix data"} />
        <Dot on={rpcOn} label="Helius RPC" title={rpcTitle} />
      </footer>
    );
  }
}
