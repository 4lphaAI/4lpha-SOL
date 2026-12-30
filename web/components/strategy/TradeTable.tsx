"use client";
// Closed trades of a simulation, the newest first: on the page of a public strategy.
import { useState } from "react";
import type { SimTrade } from "@4lpha/strategy-engine";
import { dollars, percent, price, REASONS, tone } from "./format";
import { when } from "./simText";
import s from "./LabCard.module.css";
import p from "./Sim.module.css";

const SHOWN = 30;
/** `total`: how many there are in all; the server sends the latest ones. */
export function TradeTable({ rows, total }: { readonly rows: readonly SimTrade[]; readonly total: number }) {
  const [more, setMore] = useState(false), shown = more ? rows : rows.slice(0, SHOWN);
  if (!rows.length) return <p className={p.none}>None yet.</p>;
  return (
    <>
      <div className={`${s.scroll} ${p.pad}`}><table className={s.table}>
        <thead><tr><th>Market</th><th>Side</th><th>Opened</th><th>Closed</th><th>In</th><th>Out</th><th>Result (% of position)</th><th>Closed by</th></tr></thead>
        <tbody>{shown.map((x) => (
          <tr key={`${x.symbol}${x.openedAt}`}><td>{x.symbol}</td><td>{x.side === "long" ? "Long" : "Short"}</td><td>{when(x.openedAt)}</td><td>{when(x.closedAt)}</td><td>{price(x.entry)}</td><td>{price(x.exit)}</td><td data-tone={tone(x.pnl)}>{dollars(x.pnl)} ({percent(x.pnlPct, 2)})</td><td>{REASONS[x.reason]}{x.history ? ", filled from history" : ""}</td></tr>
        ))}</tbody>
      </table></div>
      {rows.length > SHOWN && <p className={p.none}><button type="button" className={s.link} onClick={() => setMore(!more)}>{more ? "Show fewer" : `Show ${rows.length < total ? `the latest ${rows.length} of ${total}` : `all ${total}`}`}</button></p>}
    </>
  );
}
