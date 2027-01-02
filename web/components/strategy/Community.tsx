"use client";
// The tab 4lphaSim of the Marketplace: one list of the public strategies, apart from the agents that trade real funds
// (docs/specs/strategy-builder.md sections 9.3, 19.2 and 24). Cards by simulated return, or rows that sort by any column.
import { useEffect, useRef, useState } from "react";
import { isSimSort, type CommunityPage, type PublicEntry, type SimSort } from "@4lpha/strategy-engine";
import type { Sorting } from "@/lib/lab/strategies";
import { MarketplacePager } from "../MarketplacePager";
import { Coins } from "./Coin";
import { CopyButton } from "./CopyButton";
import { copiedText, liquidatedText, madeUsd, runTime, titleOf, tradesText } from "./communityText";
import { dollars, dropText, gained, percent, tone, winRate } from "./format";
import { SortHead } from "./SortHead";
import { StaleLine } from "./StaleLine";
import { Title } from "./Title";
import { usePublic } from "./usePolled";
import p from "./Community.module.css";
import t from "./Simulations.module.css";

const hrefOf = (e: PublicEntry): string => `/community/${e.id}`;

/** Every line of a card is one line, so that all cards are equally high. Who built it and how many copied it is on its page; only a copy says here whose it is. */
export function EntryCard({ entry: e, now }: { readonly entry: PublicEntry; readonly now?: number }) {
  const hurt = liquidatedText(e.liquidations), copied = copiedText(e), about = `${copied ? `${copied}. ` : ""}${hurt ? `${hurt}. ` : ""}${e.note ? "Waiting for prices. " : ""}${tradesText(e)}`;
  return (
    <article className={`sol-mcard run-card ${p.card}`} aria-labelledby={`n-${e.id}`}>
      <a className="run-open" href={hrefOf(e)} aria-labelledby={`n-${e.id}`} />
      <header><span className={p.title}><strong id={`n-${e.id}`} className={p.name} title={titleOf(e)}><Title entry={e} /></strong><Coins symbols={e.symbols} most={3} /></span><span className="sol-tag">Simulation</span></header>
      <p className={p.trades} title={about}>{about}</p>
      <dl className={p.main}>
        <div><dt>PnL</dt><dd data-tone={tone(e.returnPct)}>{percent(e.returnPct)}</dd></div>
        <div><dt>Value</dt><dd>{dollars(e.equity)}</dd></div>
      </dl>
      <dl className={p.facts}>
        <div><dt>Run time</dt><dd>{runTime(e.since, now)}</dd></div>
        <div><dt>Open now</dt><dd>{e.open}</dd></div>
        <div><dt>Win rate</dt><dd>{winRate(e.winPct)}</dd></div>
        <div><dt>Max DD</dt><dd>{dropText(e.maxDrawdownPct)}</dd></div>
      </dl>
      <CopyButton id={e.id} name={titleOf(e)} block />
    </article>
  );
}

const COLUMNS: readonly (readonly [SimSort, string])[] = [["value", "Value"], ["return", "PnL"], ["win", "Win rate"], ["drop", "Max DD"], ["trades", "Closed trades"], ["open", "Open now"], ["time", "Run time"]];
const BY_PNL: Sorting = { by: "return", up: false };
export function EntryTable({ entries, sort, onSort, now }: { readonly entries: readonly PublicEntry[]; readonly sort: Sorting; readonly onSort: (to: Sorting) => void; readonly now?: number }) {
  return (
    <div className={t.box}>
      <table className={t.table}>
        <thead><tr><th>Strategy</th>{COLUMNS.map(([by, label]) => <SortHead key={by} by={by} label={label} sort={sort} base={BY_PNL} onSort={onSort} />)}</tr></thead>
        <tbody>{entries.map((e) => (
          <tr key={e.id} className={t.row} onClick={(x) => { if (!(x.target as HTMLElement).closest("a")) location.assign(hrefOf(e)); }}>
            <td className={t.first}><a href={hrefOf(e)}>{titleOf(e)}</a><span className={t.chips}><Coins symbols={e.symbols} /><span className={t.chip}>{e.timeframe}</span>{e.from && <span className={t.chip}>{copiedText(e)}</span>}{e.note && <span className={t.chip}>Waiting for prices</span>}</span></td>
            <td data-label="Value" className={t.number}>{dollars(e.equity)}</td>
            <td data-label="PnL" className={t.number} data-tone={tone(e.returnPct)}>{percent(e.returnPct)}<small>{gained(madeUsd(e))}</small></td>
            <td data-label="Win rate" className={t.number}>{winRate(e.winPct)}</td>
            <td data-label="Max DD" className={t.number}>{dropText(e.maxDrawdownPct)}</td>
            <td data-label="Closed trades" className={t.number}>{e.trades}</td>
            <td data-label="Open now" className={t.number}>{e.open}</td>
            <td data-label="Run time" className={t.number}>{runTime(e.since, now)}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

const GUIDE = "https://docs.4lpha.tech/sol#4lphasim";
/** Opens beside the app, like Docs in the menu. */
export const GuideBadge = () => (
  <a className={p.guide} href={GUIDE} target="_blank" rel="noopener noreferrer">4lphaSim Guide<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4" /></svg></a>
);
/** What the tab shows, above the chart and the list (Main.jsx). */
export const Intro = () => <div className={p.top}><p className={p.intro}>Strategies that people built with Sigma, each on 1,000 virtual USDC at live Phoenix prices. No real money. <a href="/chat">Build yours</a> <GuideBadge /></p></div>;

type View = "cards" | "rows";
const KEEP = "4lpha:sim-view";
/** Rows, until somebody picked the cards. */
export const keptView = (): View => { try { return localStorage.getItem(KEEP) === "cards" ? "cards" : "rows"; } catch { return "rows"; } };
/** The order stands in the address, so that the next page and a link have it too. */
const sortHere = (): Sorting => { if (typeof window === "undefined") return null; const q = new URLSearchParams(window.location.search), by = q.get("sort"); return isSimSort(by) ? { by, up: q.get("dir") === "up" } : null; };
const queryOf = (sort: Sorting): Record<string, string> => (sort ? { sort: sort.by, ...(sort.up ? { dir: "up" } : {}) } : {});

const Shape = ({ rows }: { readonly rows: boolean }) => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{rows ? <path d="M2 4h12M2 8h12M2 12h12" /> : <path d="M2.5 2.5H7V7H2.5zM9 2.5h4.5V7H9zM2.5 9H7v4.5H2.5zM9 9h4.5v4.5H9z" />}</svg>;

/** Drawn only in the browser, after the Marketplace knows that the list is open. */
export function Community({ page: first, onTotal }: { readonly page: number; /** How many there are, for the tab. */ readonly onTotal?: (total: number) => void }) {
  const [view, setView] = useState<View>(keptView), [at, setAt] = useState<{ page: number; sort: Sorting }>(() => ({ page: first, sort: sortHere() }));
  // Cards have no heads to press: they go by PnL.
  const sort = view === "rows" ? at.sort : null, query = new URLSearchParams({ page: String(at.page), ...queryOf(sort) });
  const { data: read, failure, readAt } = usePublic<CommunityPage>(`/api/lab/community?${query}`, 30_000), [shown, setShown] = useState<CommunityPage | null>(null);
  // While another order is read, the rows of before stay.
  if (read && read !== shown) setShown(read);
  const data = read ?? (failure ? null : shown);
  const total = data?.total, tell = useRef(onTotal);
  useEffect(() => { tell.current = onTotal; });
  useEffect(() => { if (total !== undefined) tell.current?.(total); }, [total]);
  const change = (sort: Sorting) => {
    const url = new URL(window.location.href);
    for (const x of ["page", "sort", "dir"]) url.searchParams.delete(x);
    for (const [k, v] of Object.entries(queryOf(sort))) url.searchParams.set(k, v);
    window.history.replaceState(null, "", url); setAt({ page: 1, sort });
  };
  const look = (to: View) => { setView(to); try { localStorage.setItem(KEEP, to); } catch { /* Not kept, and still shown. */ } if (at.sort) change(null); };
  return (
    <section className={p.list} aria-label="4lphaSim">
      <div className={p.bar}>
        <div className={p.views} role="group" aria-label="View">
          <button type="button" aria-pressed={view === "cards"} aria-label="Cards" title="Cards" onClick={() => look("cards")}><Shape rows={false} /></button>
          <button type="button" aria-pressed={view === "rows"} aria-label="Rows" title="Rows" onClick={() => look("rows")}><Shape rows /></button>
        </div>
      </div>
      <StaleLine failed={data !== null && failure !== null} readAt={readAt} />
      {data ? (!data.entries.length ? <p role="status">Nothing is here yet. Build a strategy with Sigma and press Simulate: it appears here unless you make it private.</p>
        : view === "rows" ? <EntryTable entries={data.entries} sort={sort} onSort={change} /> : <div className="marketplace-grid">{data.entries.map((e) => <EntryCard key={e.id} entry={e} />)}</div>)
        : <p role={failure ? "alert" : "status"}>{failure ? failure.message : "Loading 4lphaSim…"}</p>}
      {data && <MarketplacePager page={data.page} count={data.pages} family="community" query={queryOf(sort)} />}
    </section>
  );
}
