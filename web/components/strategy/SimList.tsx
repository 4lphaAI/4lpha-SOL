// Simulations one under the other: in an answer of Sigma.
import type { SavedStrategies, SavedStrategy } from "@4lpha/strategy-engine";
import { isListed } from "@/lib/lab/strategies";
import { count, percent, tone } from "./format";
import { statusOf } from "./simText";
import s from "./LabCard.module.css";
import p from "./Sim.module.css";

function SimRow({ strategy }: { readonly strategy: SavedStrategy }) {
  const run = strategy.run!;
  return (
    <a className={p.row} href={`/sim/${strategy.id}`}>
      <span className={p.rowName}><b>{strategy.name}</b>{isListed(strategy) ? <span className={p.status}>Public</span> : null}<span className={p.status} data-status={run.status === "ended" ? "ended" : run.note ? "waits" : "runs"}>{statusOf(run)}</span></span>
      <span className={p.rowFigures}>
        <b data-tone={tone(run.returnPct)}>{percent(run.returnPct)}</b>
        <span>{count(run.trades, "trade")}{run.open ? `, ${run.open} open ${percent(run.openPct)}` : ""}{run.liquidations ? `, liquidated ${run.liquidations === 1 ? "once" : `${run.liquidations} times`}` : ""}</span>
      </span>
    </a>
  );
}

export function SimList({ data }: { readonly data: SavedStrategies }) {
  const list = data.strategies.filter((x) => x.run).sort((a, b) => Number(b.run!.status === "running") - Number(a.run!.status === "running") || b.run!.startedAt - a.run!.startedAt), shown = list.slice(0, 6);
  return (
    <article className={s.card} aria-label="Your simulations">
      <header className={s.head}><span className={s.eyebrow}>4lphaSim</span><h3 className={s.name}>Your simulations</h3><span className={s.tag}>Simulation, virtual USDC</span></header>
      <div className={p.rows}>{shown.map((x) => <SimRow key={x.id} strategy={x} />)}</div>
      <p className={s.foot}>{list.length > shown.length ? `The latest ${shown.length} of ${list.length}. ` : ""}<a className={s.link} href="/sim">All your strategies</a></p>
    </article>
  );
}
