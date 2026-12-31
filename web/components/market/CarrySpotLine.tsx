"use client";
// The connected owner's Arbitrage spot leg under the chart: entry, and an estimated PnL at Phoenix's index price, when
// an Arbitrage agent (or Smart Switch in its Arbitrage mode) holds spot in this market. Read only: the agents every 15 s.
import { useEffect, useState } from "react";
import { useWallet } from "../../lib/wallet/WalletProvider";
import { createAgentClient } from "../../lib/agent/client";
import { carryActive, spotLeg, spotSummary, useSpotEntry } from "../../lib/agent/carrySpot";
import type { AgentView } from "../../lib/agent/types";

const client = createAgentClient();

export default function CarrySpotLine({ market, indexPrice }: { market: string; indexPrice: number | null }) {
  const owner = useWallet().address;
  const [agent, setAgent] = useState<{ key: string; a: AgentView | null } | null>(null);
  const key = (owner ?? "") + ":" + market;
  useEffect(() => {
    if (!owner) return;
    let live = true;
    const read = () => client.agents(owner).then((list) => {
      const a = list.find((x) => x.owner === owner && x.market === market && carryActive(x)) ?? null;
      if (live) setAgent({ key, a });
    }).catch(() => undefined);
    void read();
    const t = setInterval(read, 15_000);
    return () => { live = false; clearInterval(t); };
  }, [owner, market, key]);
  const a = owner && agent?.key === key ? agent.a : null;
  const leg = spotLeg(a, useSpotEntry(a, client.activity));
  if (!leg) return null;
  const { label, pnl, pnlText } = spotSummary(leg, indexPrice);
  return (
    <div title="Estimated at Phoenix's index price for the market, not the token's own price" style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px", padding: "8px 14px", borderTop: "1px solid var(--line-1)", font: "600 12px/1.3 var(--font-sans)" }}>
      <span style={{ color: "var(--profit)" }}>{label}</span>
      <span style={{ color: !pnl ? "var(--ink-2)" : pnl > 0 ? "var(--profit)" : "var(--loss)" }}>{pnlText}</span>
      <span style={{ fontWeight: 400, color: "var(--ink-3)" }}>{"Est. at Phoenix index price"}</span>
    </div>
  );
}
