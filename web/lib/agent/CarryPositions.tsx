'use client';
// The Arbitrage screen's Positions tab: the perp short from the owner's main Phoenix account (the shared account read)
// and the spot collateral the owner's swap bought (the agent's verified swap record). Display only; the agent manages
// its own position, so there is no close button here.
import { useEffect, useState } from 'react';
import { useWallet } from '../wallet/WalletProvider';
import { createAgentClient } from './client';
import { sameMarket, useAccountBook, type AccountBook } from './AgentsTable';
import { SWAP_ASSETS, isSwapMarket } from './swap';
import type { AgentView } from './types';

const client = createAgentClient();

export interface CarryPositionRow {
  readonly key: string;
  readonly market: string;
  readonly leg: 'Short' | 'Spot';
  readonly size: string;
  readonly mark: string;
  readonly liquidation: string;
  readonly note: string;
}

/** Rows for the active Arbitrage agents: each one's short (from the account) and its verified spot (from its swap record). */
export function carryPositionRows(agents: readonly AgentView[], book: AccountBook | null, market: string | null): CarryPositionRow[] {
  const out: CarryPositionRow[] = [];
  for (const a of agents) {
    if (a.strategyId !== 'neutral-carry' || a.state === 'stopped' || (market && a.market !== market)) continue;
    const short = book?.positions.find((p) => sameMarket(p.symbol, a.market) && p.side === 'short') ?? null;
    if (short) {
      out.push({ key: a.agentId + ':short', market: a.market + '-PERP', leg: 'Short', size: '-' + short.size + ' ' + a.market, mark: short.markPrice ?? '--',
        liquidation: short.liquidationPrice && Number(short.liquidationPrice) > 0 ? short.liquidationPrice : 'None', note: 'Perp short in your main Phoenix account' });
    }
    const spot = a.swap && Number(a.swap.remaining) > 0 ? a.swap.remaining : null;
    if (spot && isSwapMarket(a.market)) {
      out.push({ key: a.agentId + ':spot', market: SWAP_ASSETS[a.market].symbol, leg: 'Spot', size: spot + ' ' + SWAP_ASSETS[a.market].symbol, mark: short?.markPrice ?? '--',
        liquidation: '--', note: 'Collateral bought by the swap you signed' + (a.swap?.unattributed && Number(a.swap.unattributed) > 0 ? ' (plus ' + a.swap.unattributed + ' not attributed)' : '') });
    }
  }
  return out;
}

export function CarryPositionsTable({ rows }: { rows: readonly CarryPositionRow[] }) {
  if (!rows.length) return <p className="grid-agent-quiet" style={{ padding: '16px' }}>{'No Arbitrage position open.'}</p>;
  return (
    <div className="acct-wrap grid-agents-wrap">
      <table className="acct-table grid-agents-table">
        <thead>
          <tr><th className="acct-l">Market</th><th>Leg</th><th>Size</th><th>Mark</th><th title="From your Phoenix account">Liq. price</th><th className="acct-l">Note</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <td className="acct-l"><span className="acct-symbol">{r.market}</span></td>
              <td><span className={'acct-badge ' + (r.leg === 'Short' ? 'acct-short' : 'acct-long')}>{r.leg}</span></td>
              <td>{r.size}</td>
              <td>{r.mark}</td>
              <td>{r.liquidation}</td>
              <td className="acct-l"><small className="grid-agent-sub">{r.note}</small></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The owner's Arbitrage agents (read every 15 s) with the shared account read. */
export function CarryPositions({ market = null }: { market?: string | null }) {
  const owner = useWallet().address;
  const book = useAccountBook(owner);
  const [agents, setAgents] = useState<AgentView[]>([]);
  useEffect(() => {
    if (!owner) return;
    let live = true;
    const read = () => client.agents(owner).then((list) => { if (live) setAgents(list.filter((a) => a.owner === owner)); }).catch(() => undefined);
    void read();
    const t = setInterval(read, 15_000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [owner]);
  if (!owner) return <p className="grid-agent-quiet" style={{ padding: '16px' }}>{'Connect your wallet to see positions.'}</p>;
  return <CarryPositionsTable rows={carryPositionRows(agents, book, market)} />;
}
