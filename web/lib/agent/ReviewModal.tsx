'use client';
// The popup before the owner signs a Grid start, withdrawal or revoke, in the Trade ticket's review popup
// (components/manual/OrderReview.tsx classes). Every figure here is the plane's; nothing builds a transaction.
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import '../../components/manual/manual.css';
import '../../components/design/grid-ticket.css';
import { shortAddress } from '../wallet/WalletProvider';
import { pctText, usdcText } from './draft';
import { createAgentClient } from './client';
import { atomsText, isSwapMarket, SWAP_ASSETS, USDC_DECIMALS } from './swap';
import type { AgentView, CarryBacktest, CarryRun, CarryValidation, DcaValidation, GridValidation, Permission, PreparedOperation } from './types';

const reviewClient = createAgentClient();

/** The popup shell: title, close, body (loading, error or children), the sign button and a foot line. */
export function ReviewModal({ title, busy, loading, error, onRetry, onClose, action, foot, children }: {
  title: string; busy: boolean; loading: boolean; error: string | null;
  onRetry?: () => void; onClose: () => void;
  action: ReactNode; foot: ReactNode; children?: ReactNode;
}) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [busy, onClose]);
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="order-modal-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className="order-modal agent-review-modal" role="dialog" aria-modal="true" aria-labelledby="agent-review-title" aria-busy={loading} data-testid="grid-review">
        <header className="order-modal-head">
          <h2 id="agent-review-title">{title}</h2>
          <button type="button" className="order-modal-close" aria-label="Close" disabled={busy} onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>
        {error ? (
          <div className="order-modal-state" role="alert">
            <p>{error}</p>
            {onRetry ? <button type="button" className="fl-btn fl-btn--secondary fl-btn--sm" onClick={onRetry}>Try again</button> : null}
          </div>
        ) : loading ? (
          <div className="order-modal-state" role="status">
            <div className="order-modal-skeleton" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <span key={i} />)}</div>
            <p>Preparing the transaction…</p>
          </div>
        ) : children}
        {action}
        <p className="order-modal-foot">{foot}</p>
      </div>
    </div>,
    document.body,
  );
}

function Row({ label, tone, children }: { label: string; tone?: 'loss' | 'warn'; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className={tone ? 'agent-review-' + tone : undefined}>{children}</dd>
    </div>
  );
}

const MARK: Record<Permission['kind'], string> = { allow: '✓', deny: '✕', info: '•' };
function Permissions({ items }: { items: readonly Permission[] }) {
  return (
    <ul className="agent-review-perms" aria-label="What the agent key can do">
      {items.map((p) => (
        <li key={p.text} className={'agent-review-perm ' + p.kind}>
          <span aria-hidden="true">{MARK[p.kind]}</span>
          <span>{(p.kind === 'allow' ? 'Can: ' : p.kind === 'deny' ? 'Cannot: ' : '') + p.text}</span>
        </li>
      ))}
    </ul>
  );
}

function TransactionDetails({ prepared }: { prepared: PreparedOperation }) {
  return (
    <details className="agent-review-details">
      <summary>Transaction details</summary>
      <ul>
        {prepared.transactions.flatMap((t) => t.summary).map((s) => <li key={s}>{s}</li>)}
        <li>Agent key {prepared.agentKey}</li>
      </ul>
    </details>
  );
}

/** Plane warnings the review shows as notes: the loss and backtest lines are rows and cells already. */
export function reviewNotes(warnings: readonly string[]): string[] {
  return warnings.filter((w) => !w.startsWith('If the price runs through the range to a stop') && !w.startsWith("In the backtest"));
}

/** The start of a Grid agent: the plane's plan, its outcome distribution (history) and the agent key's permissions. */
export function GridHireReview({ v, prepared }: { v: Extract<GridValidation, { ok: true }>; prepared: PreparedOperation }) {
  const e = v.estimate, d = e.distribution, n = v.normalized;
  const deposit = prepared.expected.depositMicro ?? '0';
  const stoppedHigh = Number(d.stoppedShare) >= 0.75;
  const cells: [string, string, boolean?][] = [
    ['Made money', pctText(d.positiveShare)],
    ['Median 30d', pctText(d.median, true)],
    ['Worst 10%', pctText(d.p10, true)],
    ['Worst', pctText(d.worst, true)],
    ['Stopped out', pctText(d.stoppedShare), stoppedHigh],
    ['Fast-move worst', pctText(d.stress.worst, true)],
  ];
  return (
    <section className="order-review" aria-label="Review the start">
      <header className="order-review-head">
        <span className="order-side long">Grid</span>
        <span className="num">{n.market}-PERP</span>
        <span className="order-review-at">·</span>
        <span className="num">{usdcText(n.amountMicro)} USDC</span>
      </header>
      <dl className="order-review-rows">
        <Row label="Price range">{e.lowerPrice} - {e.upperPrice}</Row>
        <Row label="Grids">{n.range.gridCount}<span className="order-review-dim"> · {e.buyOrders} buys / {e.sellOrders} sells</span></Row>
        <Row label="Qty per order">{e.qtyPerOrder} {n.market}</Row>
        <Row label="Leverage">1x</Row>
        <Row label="Stop loss">{e.stopLowerPrice} / {e.stopUpperPrice}</Row>
        <Row label="Loss at stop" tone="loss">{usdcText(e.worstLossAtStopMicro)} USDC<span className="order-review-dim"> · {pctText(e.worstLossAtStopShare)}, ex. funding</span></Row>
        <Row label="From your wallet">{deposit === '0' ? 'Nothing, uses your Phoenix USDC' : usdcText(deposit) + ' USDC'}</Row>
      </dl>
      <div className="agent-review-history">
        <div className="agent-review-history-head">
          <span>Backtest, 30-day windows</span>
          <span title={'Stops filled at the end of the hourly move that crossed them in the fast-move case.'}>{d.windows} windows</span>
        </div>
        <div className="agent-review-cells">
          {cells.map(([label, value, warn]) => (
            <span key={label}>
              <small>{label}</small>
              <strong className={warn ? 'agent-review-warn' : value.startsWith('-') ? 'agent-review-loss' : undefined}>{value}</strong>
            </span>
          ))}
        </div>
        <p className="agent-review-caption">History, not an expected return. {d.period.from} to {d.period.to}.</p>
      </div>
      {reviewNotes(v.warnings).map((w) => <p key={w} className="order-review-note">{w}</p>)}
      <Permissions items={prepared.permissions} />
      <dl className="order-review-rows order-review-fees">
        <Row label="Agent key">{shortAddress(prepared.agentKey)}</Row>
        <Row label="Maker fee">0.005%</Row>
        <Row label="Network fee">Paid in SOL by your wallet</Row>
      </dl>
      <TransactionDetails prepared={prepared} />
    </section>
  );
}

/** A withdrawal (which also revokes) or a revoke of one agent. */
export function OwnerOpReview({ agent, prepared }: { agent: AgentView; prepared: PreparedOperation }) {
  const withdraw = prepared.kind === 'withdraw';
  return (
    <section className="order-review" aria-label={withdraw ? 'Review the withdrawal' : 'Review the revoke'}>
      <header className="order-review-head">
        <span className="order-side">{withdraw ? 'Withdraw' : 'Revoke'}</span>
        <span className="num">{agent.market}-PERP</span>
        {withdraw && prepared.expected.withdrawMicro ? (
          <>
            <span className="order-review-at">·</span>
            <span className="num">{usdcText(prepared.expected.withdrawMicro)} USDC</span>
          </>
        ) : null}
      </header>
      <dl className="order-review-rows">
        {withdraw ? <Row label="To your wallet">{usdcText(prepared.expected.withdrawMicro ?? '0')} USDC</Row> : null}
        <Row label="Trading permission">Back to your wallet</Row>
        <Row label="Agent key">{shortAddress(agent.agentKey)}</Row>
        <Row label="Network fee">Paid in SOL by your wallet</Row>
      </dl>
      <TransactionDetails prepared={prepared} />
    </section>
  );
}

const LEVEL_LABEL: Record<string, string> = {
  conservative: 'Conservative', standard: 'Standard', efficient: 'Efficient', 'conservative-hype': 'Conservative', 'standard-hype': 'Standard',
};

/** "+5.88%" per calendar year with the days of data, the honest form for carry (history, not an expected return). */
function YearRow({ label, run }: { label: string; run: CarryRun | null | undefined }) {
  if (!run) return <div className="agent-review-years"><small>{label}</small><span className="order-review-dim">No history</span></div>;
  return (
    <div className="agent-review-years">
      <small>{label}</small>
      <span>
        {Object.entries(run.byYear).sort(([a], [b]) => a.localeCompare(b)).map(([year, value]) => (
          <span key={year} title={(run.byYearDays[year] ?? 0) + ' days of data'}>
            {year} <strong className={value.startsWith('-') ? 'agent-review-loss' : undefined}>{pctText(value, true)}</strong>
            {(run.byYearDays[year] ?? 365) < 300 ? <small> ({run.byYearDays[year]}d)</small> : null}
          </span>
        ))}
      </span>
    </div>
  );
}

/** The carry backtest for this market and safety level, read from the plane (rules mode only). */
function useCarryHistory(market: string, preset: string) {
  const [data, setData] = useState<CarryBacktest | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const ctl = new AbortController();
    reviewClient.carryBacktest(ctl.signal).then(setData).catch(() => { if (!ctl.signal.aborted) setFailed(true); });
    return () => ctl.abort();
  }, []);
  const level = data?.markets.find((m) => m.symbol === market)?.levels?.find((l) => l.preset === preset) ?? null;
  return { level, loading: !data && !failed };
}

/**
 * The start of an Arbitrage (Neutral Carry) agent: the plane's plan, the carry history by year next to Phoenix's own
 * shorter history, funding now labelled "now", the two signatures that follow, and the agent key's permissions.
 */
export type CarryLevelHistory = NonNullable<ReturnType<typeof useCarryHistory>['level']>;
export function CarryHireReview({ v, prepared, fundingNow, history }: {
  v: Extract<CarryValidation, { ok: true }>; prepared: PreparedOperation; fundingNow?: string | null;
  /** A fixed history (tests and previews); read from the plane otherwise. */
  history?: CarryLevelHistory | null;
}) {
  const e = v.estimate, n = v.normalized;
  const deposit = prepared.expected.depositMicro ?? '0';
  const fetched = useCarryHistory(n.market, n.preset);
  const level = history !== undefined ? history : fetched.level;
  const loading = history !== undefined ? false : fetched.loading;
  const bufferPct = +(n.params.bufferBps / 100).toFixed(2) + '%';
  return (
    <section className="order-review" aria-label="Review the start">
      <header className="order-review-head">
        <span className="order-side long">Arbitrage</span>
        <span className="num">{n.market}-PERP</span>
        <span className="order-review-at">·</span>
        <span className="num">{usdcText(n.amountMicro)} USDC</span>
      </header>
      <dl className="order-review-rows">
        <Row label="Safety level">{LEVEL_LABEL[n.preset] ?? n.preset} · {bufferPct} buffer<span className="order-review-dim"> · covers a rise of +{pctText(e.bufferCoversRise)}</span></Row>
        <Row label="Spot to buy">About {usdcText(e.spotNotionalMicro)} USDC of {e.collateralSymbol}<span className="order-review-dim"> · you sign this swap next</span></Row>
        <Row label="Short">About {e.baseQty} {n.market}<span className="order-review-dim"> · the agent opens it after the swap lands</span></Row>
        <Row label="USDC buffer">About {usdcText(e.bufferMicro)} USDC</Row>
        <Row label="Swap price limit">At most 2% below Phoenix's mark</Row>
        <Row label="Leverage">None. The short matches the spot</Row>
        <Row label="From your wallet">{deposit === '0' ? 'Nothing, uses your Phoenix USDC' : usdcText(deposit) + ' USDC'}</Row>
        <Row label="Signatures" tone="warn">This start, then the swap. Stop takes two: the swap back, then the withdrawal</Row>
      </dl>
      <div className="agent-review-history">
        <div className="agent-review-history-head">
          <span>Carry backtest by year, {bufferPct} buffer</span>
          <span>Rules mode</span>
        </div>
        {loading ? <p className="agent-review-caption">Loading the history…</p> : (
          <>
            <YearRow label="Hyperliquid funding" run={level?.hyperliquid} />
            <YearRow label="Phoenix funding" run={level?.phoenix} />
          </>
        )}
        <div className="agent-review-years">
          <small>Funding now</small>
          <span>{fundingNow ? fundingNow + ' an hour, now' : '--'}{e.fundingApr7d !== null ? <span className="order-review-dim"> · 7-day average {pctText(e.fundingApr7d)} a year</span> : null}</span>
        </div>
        <p className="agent-review-caption">
          History, not an expected return. Returns within each calendar year; partial years show their days. Funding can fall or turn negative.
          {level ? ' ' + level.hyperliquid.from + ' to ' + level.hyperliquid.to + '.' : ''}
        </p>
      </div>
      <p className="order-review-note">Until the short fills after your swap, the {e.collateralSymbol} is unhedged.</p>
      <p className="order-review-note">If funding turns negative the agent keeps the hedge and asks you to press Stop: leaving needs your swap back.</p>
      {reviewNotes(v.warnings).map((w) => <p key={w} className="order-review-note">{w}</p>)}
      <Permissions items={prepared.permissions} />
      <dl className="order-review-rows order-review-fees">
        <Row label="Agent key">{shortAddress(prepared.agentKey)}</Row>
        <Row label="Taker fee">0.035% on the short</Row>
        <Row label="Network fee">Paid in SOL by your wallet, here and for each swap</Row>
      </dl>
      <TransactionDetails prepared={prepared} />
    </section>
  );
}

const DCA_SHAPE_LABEL: Record<string, string> = {
  steady: 'Steady', balanced: 'Balanced', active: 'Active', 'ladder-1-3': '1% steps / 3% TP', 'ladder-1-25': '1% steps / 2.5% TP',
  'ladder-2-15': '2% steps / 1.5% TP', 'ladder-3-15': '3% steps / 1.5% TP', custom: 'Custom',
};
const bpsText = (bps: number) => +(bps / 100).toFixed(2) + '%';
const frac = (v: number, signed = false) => (Number.isFinite(v) ? (signed && v > 0 ? '+' : '') + (v * 100).toFixed(2) + '%' : '--');

/**
 * The start of a Futures DCA agent (docs/agents-ui/futures-dca.md "Review popup body"): the plane's round-1 plan, the
 * outcome distribution of exactly this setting labelled history, the plane's warnings and disclosures, and the key's
 * permissions. Every figure is the plane's.
 */
export function DcaHireReview({ v, prepared }: { v: Extract<DcaValidation, { ok: true }>; prepared: PreparedOperation }) {
  const e = v.estimate, n = v.normalized, p = n.params, d = e.distribution.base, s = e.distribution.stress;
  const deposit = prepared.expected.depositMicro ?? '0';
  const long = n.side === 'long';
  const first = e.adds[0], last = e.adds[e.adds.length - 1];
  const cells: [string, string, boolean?][] = [
    ['Made money', frac(d.positiveShare)],
    ['Median 30d', frac(d.median, true)],
    ['Worst 10%', frac(d.p10, true)],
    ['Worst', frac(d.worst, true)],
    ['Stopped out', frac(d.stoppedShare), d.stoppedShare >= 0.5],
    ['Cost stress worst', frac(s.worst, true)],
  ];
  // The loss line and the backtest lines are rows and cells already.
  const notes = v.warnings.filter((w) => !w.startsWith('If the price runs through every add') && !w.startsWith('In the backtest'));
  return (
    <section className="order-review" aria-label="Review the start">
      <header className="order-review-head">
        <span className={'order-side ' + (long ? 'long' : 'short')}>Futures DCA · {long ? 'Long' : 'Short'}</span>
        <span className="num">{n.market}-PERP</span>
        <span className="order-review-at">·</span>
        <span className="num">{usdcText(n.amountMicro)} USDC</span>
      </header>
      <dl className="order-review-rows">
        <Row label="Side">{long ? 'Long: adds buy below the price' : 'Short: adds sell above the price'}</Row>
        <Row label="Leverage">{p.leverage}x</Row>
        <Row label="Shape">{DCA_SHAPE_LABEL[n.shape] ?? n.shape}<span className="order-review-dim"> · {bpsText(p.stepBps)} steps{p.stepScalePct > 100 ? ' x' + (p.stepScalePct / 100).toFixed(2) : ''}, {p.adds} adds, base {p.baseWeight} : add {p.addWeight}</span></Row>
        <Row label="Base order">{e.base.qty} {n.market} at market<span className="order-review-dim"> · limit {e.baseLimitPrice}{e.baseMarginMicro ? ' · ' + usdcText(e.baseMarginMicro) + ' USDC margin' : ''}</span></Row>
        <Row label="Add ladder">{first && last ? first.price + ' to ' + last.price : '--'}<span className="order-review-dim"> · {e.adds.length} adds{e.addMarginMicro ? ' of ' + usdcText(e.addMarginMicro) + ' USDC margin' : ''}</span></Row>
        <Row label="Take profit">{bpsText(p.takeProfitBps)} from the average entry<span className="order-review-dim"> · now {e.provisionalBracket.takeProfitPrice}</span></Row>
        <Row label="Stop loss" tone="loss">{bpsText(p.stopLossBps)} from the average entry<span className="order-review-dim"> · ends the agent</span></Row>
        {e.allFilled ? <Row label="If every add fills">Average {e.allFilled.averagePrice}<span className="order-review-dim"> · TP {e.allFilled.takeProfitPrice} · SL {e.allFilled.stopLossPrice}</span></Row> : null}
        <Row label="Worst loss at stop" tone="loss">{usdcText(e.worstLossMicro)} USDC<span className="order-review-dim"> · {pctText(e.worstLossShare)}, fees in, ex. funding</span></Row>
        <Row label="From your wallet">{deposit === '0' ? 'Nothing, uses your Phoenix USDC' : usdcText(deposit) + ' USDC'}</Row>
      </dl>
      <div className="agent-review-history">
        <div className="agent-review-history-head">
          <span>Backtest of this setting, 30-day windows</span>
          <span title="Research rules: hourly prices, continuous sizes. The cost stress doubles the price impact and the stop slippage.">{d.windows} windows</span>
        </div>
        <div className="agent-review-cells">
          {cells.map(([label, value, warn]) => (
            <span key={label}>
              <small>{label}</small>
              <strong className={warn ? 'agent-review-warn' : value.startsWith('-') ? 'agent-review-loss' : undefined}>{value}</strong>
            </span>
          ))}
        </div>
        <p className="agent-review-caption">History, not an expected return. {d.from} to {d.to}.</p>
      </div>
      {notes.map((w) => <p key={w} className="order-review-note">{w}</p>)}
      <details className="agent-review-details">
        <summary>What the backtest leaves out</summary>
        <ul>{v.disclosures.map((t) => <li key={t}>{t}</li>)}</ul>
      </details>
      <Permissions items={prepared.permissions} />
      <dl className="order-review-rows order-review-fees">
        <Row label="Agent key">{shortAddress(prepared.agentKey)}</Row>
        <Row label="Fees">Taker 0.035% on the base and exits, maker 0.005% on adds</Row>
        <Row label="Network fee">Paid in SOL by your wallet</Row>
      </dl>
      <TransactionDetails prepared={prepared} />
    </section>
  );
}

/** An owner-signed swap of an Arbitrage agent: the swap in after the start, or the swap back during Stop. */
export function SwapReview({ agent, prepared }: { agent: AgentView; prepared: PreparedOperation }) {
  const s = prepared.expected.swap;
  const market = isSwapMarket(agent.market) ? agent.market : null;
  const asset = market ? SWAP_ASSETS[market] : null;
  const buy = prepared.kind === 'swap_in';
  const fmt = (atoms: string | undefined, isUsdc: boolean) => {
    if (!atoms || !/^\d+$/.test(atoms) || !asset) return '--';
    return atomsText(atoms, isUsdc ? USDC_DECIMALS : asset.decimals) + ' ' + (isUsdc ? 'USDC' : asset.symbol);
  };
  return (
    <section className="order-review" aria-label={buy ? 'Review the swap' : 'Review the swap back'}>
      <header className="order-review-head">
        <span className={'order-side ' + (buy ? 'long' : 'short')}>{buy ? 'Swap in' : 'Swap back'}</span>
        <span className="num">{agent.market}-PERP</span>
      </header>
      <dl className="order-review-rows">
        <Row label="You give">{fmt(s?.amountInAtoms, buy)}</Row>
        <Row label="You get at least">{fmt(s?.minOutAtoms, !buy)}</Row>
        <Row label="At the mark">{fmt(s?.fairOutAtoms, !buy)}<span className="order-review-dim"> · the limit is 2% below</span></Row>
        <Row label="Where">Inside your Phoenix account. Nothing leaves it</Row>
        <Row label="Then">{buy ? 'The agent opens a short of the same size' : 'The agent closes the short; then you withdraw'}</Row>
        <Row label="Network fee">Paid in SOL by your wallet</Row>
      </dl>
      {buy ? <p className="order-review-note">Until the short fills, the {asset?.symbol ?? 'spot'} is unhedged.</p> : null}
      <TransactionDetails prepared={prepared} />
    </section>
  );
}
