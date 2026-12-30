"use client";
// The strategies of the signed-in wallet: what they are worth together, then one row for each strategy
// (docs/specs/strategy-builder.md sections 18.1 and 19). A row opens the strategy.
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { START_EQUITY, type SavedStrategies, type SavedStrategy, type SimSort, type SimView } from "@4lpha/strategy-engine";
import { Icon } from "@/components/ds/Icon";
import { balanceOf, isListed, matches, ordered, together, type Point, type Show, type Sorting } from "@/lib/lab/strategies";
import { Coins } from "./Coin";
import { count, dollars, dropText, gained, percent, tone, winRate } from "./format";
import { simRequest } from "./simRequest";
import { SortHead } from "./SortHead";
import { statusOf, when } from "./simText";
import { StaleLine } from "./StaleLine";
import { usePolled } from "./usePolled";
import { WalletGate } from "./WalletGate";
import s from "./LabCard.module.css";
import t from "./Simulations.module.css";

const EquityChart = dynamic(() => import("./EquityChart"), { ssr: false, loading: () => <div style={{ height: 180 }} /> });
export const strategyHref = (id: string): string => `/sim/${id}`;
/** The strategy in its chat, with a wish typed for Sigma. */
export const chatHref = (strategy: string, version: number, wish = ""): string => `/chat?strategy=${strategy}&version=${version}${wish ? `&q=${encodeURIComponent(wish)}` : ""}`;

function Row({ data }: { readonly data: SavedStrategy }) {
  const { run } = data, href = strategyHref(data.id), state = !run ? "none" : run.status === "ended" ? "ended" : run.note ? "waits" : "runs";
  return (
    <tr className={t.row} onClick={(e) => { if (!(e.target as HTMLElement).closest("a")) location.assign(href); }}>
      <td className={t.first}>
        <a href={href}>{data.name}</a>
        <span className={t.chips}>
          {run && <><Coins symbols={run.symbols} /><span className={t.chip}>{run.timeframe}</span></>}
          {isListed(data) && <span className={t.chip} data-public>Public</span>}
          {data.private && <span className={t.chip}>Private</span>}
          {data.from && <span className={t.chip}>Copied</span>}
        </span>
      </td>
      <td data-label="Account value" className={t.number}>{run ? dollars(run.equity) : "-"}</td>
      <td data-label="PnL" className={t.number} data-tone={run ? tone(run.returnPct) : undefined}>{run ? <>{percent(run.returnPct)}<small>{gained(run.equity - START_EQUITY)}</small></> : "-"}</td>
      <td data-label="Win rate" className={t.number}>{run ? winRate(run.winPct) : "-"}</td>
      <td data-label="Max DD" className={t.number}>{run ? dropText(run.maxDrawdownPct) : "-"}</td>
      <td data-label="Closed trades" className={t.number}>{run ? run.trades : "-"}</td>
      <td data-label="Open now" className={t.number}>{run ? run.open : "-"}</td>
      <td data-label="Status"><span className={t.state} data-state={state} title={run ? (run.endedAt ? `Ended ${when(run.endedAt)}` : `Since ${when(run.startedAt)}`) : undefined}>{run ? statusOf(run) : "Not started"}</span></td>
    </tr>
  );
}

/** The accounts of the running strategies as one line. Read less often than the figures. */
function useTogether(ids: readonly string[], wallet: string | null): readonly Point[] | null {
  const key = ids.join(" "), [got, setGot] = useState<{ key: string; line: Point[] } | null>(null);
  useEffect(() => {
    if (!key || !wallet) return;
    let alive = true;
    const read = async () => {
      const runs = await Promise.all(key.split(" ").map((id) => simRequest<SimView>(`/api/lab/runs/${id}`, { wallet })));
      // A sum without one of them would show a loss that is none.
      if (alive && runs.every((r) => r.data)) setGot({ key, line: together(runs.map((r) => r.data!.line)) });
    };
    void read();
    const timer = setInterval(() => { if (document.visibilityState === "visible") void read(); }, 60_000);
    return () => { alive = false; clearInterval(timer); };
  }, [key, wallet]);
  return got && got.key === key ? got.line : null;
}
function BalanceCard({ list, wallet }: { readonly list: readonly SavedStrategy[]; readonly wallet: string | null }) {
  return <Balance list={list} line={useTogether(list.flatMap((x) => (x.run?.status === "running" ? [x.run.id] : [])).sort(), wallet)} />;
}
export function Balance({ list, line }: { readonly list: readonly SavedStrategy[]; /** Null until it was read. */ readonly line: readonly Point[] | null }) {
  const b = balanceOf(list), drawn = useMemo(() => line?.map(([at, usd]) => [at, usd, null] as const) ?? null, [line]);
  return (
    <section className={t.balance} aria-label="Simulation balance">
      <div className={t.sum}>
        <h2>Simulation balance <span className={t.chip}>Virtual</span></h2>
        <p className={t.worth}><strong>{dollars(b.equity)}</strong>{b.running > 0 && <span data-tone={tone(b.pnl)}>{gained(b.pnl)} ({percent(b.pct, 2)})</span>}</p>
        <p className={t.quiet}>{b.running ? `${count(b.running, "strategy", "strategies")} running` : "Nothing is running"}. Each one starts with 1,000 virtual USDC and trades at live Phoenix prices, also when this page is closed.</p>
      </div>
      {b.running > 0 && (drawn && drawn.length > 1 ? <EquityChart line={drawn} label="Account value of the running strategies together" local /> : <div style={{ height: 180 }} />)}
    </section>
  );
}

const SHOWS: readonly [Show, string][] = [["all", "All"], ["running", "Running"], ["ended", "Ended"], ["public", "Public"]];
const NOTHING: Record<Show, string> = { all: "", running: "Nothing is running.", ended: "No simulation has ended.", public: "None of your strategies is public." };
const COLUMNS: readonly (readonly [SimSort, string])[] = [["value", "Account value"], ["return", "PnL"], ["win", "Win rate"], ["drop", "Max DD"], ["trades", "Closed trades"], ["open", "Open now"]];
/** Changed last on top, until a column is pressed. */
export function StrategyTable({ data }: { readonly data: SavedStrategies }) {
  const [show, setShow] = useState<Show>("all"), [sort, setSort] = useState<Sorting>(null), rows = ordered(data.strategies, sort).filter((x) => matches(x, show));
  return (
    <>
      <div className={t.bar}>
        <div className={t.tabs} role="group" aria-label="Show">
          {SHOWS.filter(([id]) => id !== "public" || data.community.on).map(([id, label]) => <button key={id} type="button" aria-pressed={show === id} onClick={() => setShow(id)}>{label} <span>{data.strategies.filter((x) => matches(x, id)).length}</span></button>)}
        </div>
      </div>
      {data.running >= data.most && <p className={t.quiet}>All {data.most} places for simulations are taken. Delete one to start another.</p>}
      {rows.length ? (
        <div className={t.box}>
          <table className={t.table}>
            <thead><tr><th>Strategy</th>{COLUMNS.map(([by, label]) => <SortHead key={by} by={by} label={label} sort={sort} onSort={setSort} />)}<th>Status</th></tr></thead>
            <tbody>{rows.map((x) => <Row key={x.id} data={x} />)}</tbody>
          </table>
        </div>
      ) : <p className={t.empty}>{NOTHING[show]}</p>}
    </>
  );
}

export function Simulations() {
  const { data, failure, readAt, wallet, reload } = usePolled<SavedStrategies>("/api/lab/strategies", 30_000);
  const some = data !== null && data.strategies.length > 0;
  return (
    <main className={t.page}>
      <header className={t.top}>
        <h1>Your strategies</h1>
        <a className="fl-btn fl-btn--primary" href="/chat"><Icon name="plus" size={14} />New strategy</a>
      </header>
      <StaleLine failed={data !== null && failure !== null} readAt={readAt} />
      {failure?.code === "sign_in" || failure?.code === "demo" ? <div className={s.card}><WalletGate stop={failure.code} why="to see your strategies" onSignedIn={reload} /></div>
        : failure && !data ? <p className={t.empty} role="alert">{failure.message}</p>
        : !data ? <p className={t.empty}>Loading your strategies…</p>
        : !some ? (
          <div className={t.empty}><p>Nothing here yet. Tell Sigma what you want to trade, then let it run on virtual USDC at live prices.</p><a className="fl-btn fl-btn--primary" href="/chat">Build one with Sigma</a></div>
        ) : <><BalanceCard list={data.strategies} wallet={wallet} /><StrategyTable data={data} /></>}
    </main>
  );
}
