"use client";
// One strategy (docs/specs/strategy-builder.md sections 18.2 and 19): what its simulation is worth, how it got there and
// what it follows on the left, what it holds and did on the right. Its rules are edited here, and the simulation goes on by them.
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import type { MarketSymbol, SavedStrategies, SavedStrategy, SimBody, SimPosition, SimTrade, SimView } from "@4lpha/strategy-engine";
import { Icon } from "@/components/ds/Icon";
import { changesOfCard } from "@/lib/lab/brief";
import { ruleLabel } from "@/lib/lab/draft";
import type { LabCardData } from "@/lib/lab/state";
import { rangesOf, within, type Range } from "@/lib/lab/strategies";
import { Coin } from "./Coin";
import { count, dollars, dropText, gained, percent, price, REASONS, tone, winRate } from "./format";
import { Changes, Tune, type LabTap } from "./LabParts";
import { PrivateSwitch, whoSees } from "./PrivateSwitch";
import { simRequest, type SimAnswer } from "./simRequest";
import { chatHref } from "./Simulations";
import { noteOf, statusOf, when } from "./simText";
import { focusOnce, StaleLine } from "./StaleLine";
import { usePolled } from "./usePolled";
import { WalletGate } from "./WalletGate";
import s from "./LabCard.module.css";
import l from "./Simulations.module.css";
import v from "./StrategyPage.module.css";

const EquityChart = dynamic(() => import("./EquityChart"), { ssr: false, loading: () => <div style={{ height: 180 }} /> });
/** A basket of five and five is seen whole. */
const ROWS = 10;
/** When it opens, from its rules in words. The exits and the size are in the list of the rules. */
export const opening = (text: string): string => text.split(/ Exits?: /)[0]!;

function Pair({ label, children, value }: { readonly label: string; readonly children: React.ReactNode; readonly value?: number }) {
  return <div><dt>{label}</dt><dd data-tone={value === undefined ? undefined : tone(value)}>{children}</dd></div>;
}

/** What the account is worth, where that comes from, and its line. */
export function Account({ run, stale }: { readonly run: SimBody; readonly stale?: React.ReactNode }) {
  const total = run.equity - run.startEquity, open = run.positions.reduce((sum, x) => sum + x.gain, 0), closed = Math.round((total - open) * 100) / 100 || 0, part = (x: number) => <>{gained(x)} <small>{percent((x / run.startEquity) * 100, 2)}</small></>;
  const ranges = rangesOf(run.line), [range, setRange] = useState<Range>("All"), line = useMemo(() => within(run.line, range).map(([at, usd]) => [at, usd, null] as const), [run.line, range]);
  return (
    <section className={v.card} aria-label="Account">
      <h2 className={v.label}>Account value</h2>
      <strong className={v.worth}>{dollars(run.equity)}</strong>
      <dl className={v.three}>
        <Pair label="Total PnL" value={total}>{part(total)}</Pair>
        <Pair label="Unrealized" value={open}>{part(open)}</Pair>
        <Pair label="Realized" value={closed}>{part(closed)}</Pair>
      </dl>
      {ranges.length > 0 && <div className={v.seg} role="group" aria-label="Period">{ranges.map((r) => <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>{r}</button>)}</div>}
      <EquityChart line={line} label="Account value since the simulation began" local />
      {run.fundingMissedHours > 0 && <p className={l.quiet}>Funding of {count(run.fundingMissedHours, "hour")} {run.status === "running" ? "is not in yet" : "was never read"}.</p>}
      {stale}
    </section>
  );
}

/** `since`: what the account counts from, before the time. */
function Overview({ run, since }: { readonly run: SimBody; readonly since: string }) {
  const longs = run.positions.filter((x) => x.side === "long").length, shorts = run.positions.length - longs;
  const margin = run.positions.reduce((sum, x) => sum + x.margin, 0), used = run.equity > 0 ? Math.min(100, (margin / run.equity) * 100) : 0;
  return (
    <>
      <p className={l.quiet}>{run.status === "running" ? `${since} ${when(run.startedAt)}` : `Ran from ${when(run.startedAt)} to ${when(run.endedAt!)}`}</p>
      <dl className={v.four}>
        <Pair label="Max DD">{dropText(run.maxDrawdownPct)}<small>from its highest value</small></Pair>
        <Pair label="Win rate">{winRate(run.winPct)}<small>{run.trades ? `of ${run.trades} closed` : "none closed yet"}</small></Pair>
        <Pair label="Open now">{run.open}<small>{longs && shorts ? `${longs} long, ${shorts} short` : run.open === 1 ? "position" : "positions"}</small></Pair>
        <Pair label="Liquidations">{run.liquidations}<small>{run.liquidations ? "margin lost" : "none"}</small></Pair>
      </dl>
      <div className={v.two}>
        <dl className={v.list}>
          <dt className={v.group}>Setup</dt>
          <Pair label="Started with">{dollars(run.startEquity)}</Pair>
          <Pair label="Markets">{run.symbols.length > 4 ? <span title={run.symbols.join(", ")}>{run.symbols.length} markets</span> : run.symbols.join(", ")}</Pair>
          <Pair label="Candles">{run.timeframe}</Pair>
        </dl>
        <dl className={v.list}>
          <dt className={v.group}>Costs</dt>
          <Pair label="Fees and slippage">{dollars(run.costUsd)}</Pair>
          <Pair label="Funding">{dollars(run.fundingUsd)}</Pair>
        </dl>
      </div>
      <div className={v.margin}>
        <span>Margin used</span><span>{dollars(margin)} of {dollars(run.equity)}</span>
        <i role="img" aria-label={`${used.toFixed(0)} % of the account`}><b style={{ width: `${used}%` }} /></i>
      </div>
    </>
  );
}

const Side = ({ side }: { readonly side: "long" | "short" }) => <span className={v.side} data-side={side}>{side === "long" ? "Long" : "Short"}</span>;
function Item({ symbol, side, right, under, foot }: { readonly symbol: MarketSymbol; readonly side: "long" | "short"; readonly right: React.ReactNode; readonly under: string | null; readonly foot: readonly (readonly [string, string])[] }) {
  return (
    <li className={v.item}>
      <div><Coin symbol={symbol} size={34} /><span className={v.market}><b>{symbol} <Side side={side} /></b>{under && <small>{under}</small>}</span><span className={v.result}>{right}</span></div>
      <dl>{foot.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
    </li>
  );
}
const Held = ({ x }: { readonly x: SimPosition }) => <Item symbol={x.symbol} side={x.side} under={[x.earlier && "Opened before it was public, counted from then", x.older && "Closes by the rules from before the last edit", x.halted && `No price since ${when(x.halted.since)}. Closes at the last one on ${when(x.halted.until)} if none comes`].filter(Boolean).join(". ") || null} right={<><b>{dollars(x.valueUsd)}</b><small data-tone={tone(x.gain)}>{gained(x.gain)} ({percent(x.gainPct, 2)})</small></>} foot={[["Entry", price(x.entry)], ["Now", price(x.mark)], ["Stop", x.stop === null ? "None" : price(x.stop)], ["Target", x.target === null ? "None" : price(x.target)]]} />;
const Closed = ({ x }: { readonly x: SimTrade }) => <Item symbol={x.symbol} side={x.side} under={`${REASONS[x.reason]}${x.history ? ", filled from history" : ""}`} right={<><b data-tone={tone(x.pnl)}>{gained(x.pnl)}</b><small data-tone={tone(x.pnl)}>{percent(x.pnlPct, 2)}</small></>} foot={[["Entry", price(x.entry)], ["Exit", price(x.exit)], ["Opened", when(x.openedAt)], ["Closed", when(x.closedAt)]]} />;

/** Signals it did not take, and what happened while nobody looked, are in the log and not here (operator, 2026-12-30): Sigma answers "why did it not enter?" from it. */
type Tab = "open" | "closed";
export function Activity({ run, first }: { readonly run: SimBody; readonly first?: Tab }) {
  const [tab, setTab] = useState<Tab>(first ?? "open"), [all, setAll] = useState(false), pick = (to: Tab) => { setTab(to); setAll(false); };
  const rows = tab === "open" ? run.positions.map((x) => <Held key={x.symbol} x={x} />) : run.rows.map((x) => <Closed key={`${x.symbol}${x.openedAt}`} x={x} />);
  const total = { open: run.positions.length, closed: run.trades }, none = { open: "Nothing is open.", closed: "No trade has closed yet." }[tab];
  return (
    <section className={v.activity} aria-label="Activity">
      <div className={v.seg} role="group" aria-label="Activity">
        {([["open", "Open"], ["closed", "Closed"]] as const).map(([to, label]) => <button key={to} type="button" aria-pressed={tab === to} onClick={() => pick(to)}>{label} {total[to]}</button>)}
      </div>
      {rows.length ? <ul className={v.items}>{all ? rows : rows.slice(0, ROWS)}</ul> : <p className={v.none}>{none}</p>}
      {rows.length > ROWS && <button type="button" className={s.link} onClick={() => setAll(!all)}>{all ? "Show fewer" : rows.length < total[tab] ? `Show the latest ${rows.length} of ${total[tab]}` : `Show all ${rows.length}`}</button>}
    </section>
  );
}

export type Part = "overview" | "rules";
/** How it does, or what it follows. Both stay on the page, so that what is picked in the editor is not lost by a look at the other. */
export function About({ run, since = "Running since", part, onPart, editor, onEdit }: { readonly run: SimBody; readonly since?: string; readonly part: Part; readonly onPart: (to: Part) => void; readonly editor?: React.ReactNode; /** Not while it is being edited, nor for one that has ended. */ readonly onEdit?: () => void }) {
  return (
    <section className={v.card} aria-label="About this strategy">
      <div className={v.parts}>
        <div className={v.seg} role="group" aria-label="What to show">{([["overview", "Overview"], ["rules", "Rules"]] as const).map(([to, label]) => <button key={to} type="button" aria-pressed={part === to} onClick={() => onPart(to)}>{label}</button>)}</div>
        {part === "rules" && onEdit && <button type="button" className={s.link} onClick={onEdit}>Edit</button>}
      </div>
      <div className={v.part} hidden={part !== "overview"}><Overview run={run} since={since} /></div>
      <div className={v.part} hidden={part !== "rules"}>
        {editor}
        <dl className={v.rules}>{run.rules.map((x) => <div key={x.path}><dt>{ruleLabel(x.path)}</dt><dd>{x.text.charAt(0).toUpperCase() + x.text.slice(1)}</dd></div>)}</dl>
      </div>
    </section>
  );
}
/** The choices that change the rules on the spot. Nothing changes before "Save changes". */
function Editor({ strategy, running, wallet, onClose, onChanged }: { readonly strategy: SavedStrategy; readonly running: boolean; readonly wallet: string | null; readonly onClose: () => void; readonly onChanged: () => void }) {
  const [{ version }] = useState(() => strategy.versions[0]!), [picks, setPicks] = useState<readonly LabTap[]>([]), [card, setCard] = useState<LabCardData | null>(null), [error, setError] = useState<string | null>(null), [saving, setSaving] = useState(false), [wish, setWish] = useState("");
  const box = useRef<HTMLDivElement>(null), turn = useRef(0), path = `/api/lab/strategies/${strategy.id}/rules`;
  useEffect(() => { box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, []);
  // What the choices so far make of the rules. An answer that a later choice overtook is dropped.
  useEffect(() => {
    const turns = turn, mine = ++turns.current;
    void simRequest<{ card: LabCardData }>(path, { body: { version, picks }, wallet, quiet: true }).then((got) => {
      if (mine !== turns.current) return;
      if (got.code === undefined) { setCard(got.data.card); setError(null); } else setError(got.message);
    });
    return () => { turns.current++; };
  }, [path, version, picks, wallet]);
  const pick = (tap: LabTap) => setPicks((was) => [...was.filter((x) => x.action !== tap.action), tap]), changes = card ? changesOfCard(card.changes, card.presets.find((p) => p.active)?.name) : [];
  const save = async () => {
    if (saving || !changes.length) return;
    setSaving(true); setError(null);
    const got = await simRequest(path, { body: { version, picks, save: true }, wallet });
    setSaving(false);
    if (got.code === undefined) { onChanged(); onClose(); } else setError(got.message);
  };
  return (
    <div className={v.editor} ref={box}>
      {card ? <Tune data={card} off={saving} onTap={pick} /> : !error && <p className={l.quiet}>Loading the choices…</p>}
      <form className={v.wish} onSubmit={(e) => { e.preventDefault(); if (wish.trim()) location.assign(chatHref(strategy.id, version, wish.trim())); }}>
        <input value={wish} maxLength={300} aria-label="Tell Sigma what else to change" placeholder="Tell Sigma: add ETH, longs only" onChange={(e) => setWish(e.target.value)} />
        <button type="submit" className="fl-btn fl-btn--ghost fl-btn--sm" disabled={!wish.trim()}>Ask Sigma</button>
      </form>
      {error && <p className={v.error} role="alert">{error}</p>}
      <div className={v.save}>
        <span className={l.quiet}>{changes.length ? <Changes list={changes} most={4} /> : "Nothing changed yet."}{changes.length > 0 && running && <> The account goes on, open positions keep their exit.</>}{changes.length > 0 && strategy.place === "same" && <> With this change everyone can see and copy it in 4lphaSim, unless you turn on Private first.</>}</span>
        <button type="button" className="fl-btn fl-btn--ghost fl-btn--sm" disabled={saving} onClick={onClose}>Cancel</button>
        <button type="button" className="fl-btn fl-btn--primary fl-btn--sm" disabled={saving || !changes.length} onClick={() => void save()}>{saving ? "Saving…" : "Save changes"}</button>
      </div>
    </div>
  );
}

type ViewProps = {
  readonly strategy: SavedStrategy; readonly run: SimView | null; readonly data: Pick<SavedStrategies, "community" | "running" | "most">; readonly wallet: string | null; readonly onChanged: () => void;
  /** Shown when the figures could not be read again. */
  readonly stale?: React.ReactNode;
  /** In place of the figures while there are none. */
  readonly waiting?: React.ReactNode;
  /** What to begin with. */
  readonly first?: Part;
};
/** What the switch comes to: who can see the strategy, and what they see. */
function Seen({ strategy: x, run }: { readonly strategy: SavedStrategy; readonly run: SimView | null }) {
  if (x.place === "hidden") return <p className={l.quiet}>4lpha took it off 4lphaSim.</p>;
  if (x.place !== "public") return <p className={l.quiet}>{whoSees(x.place === "private", true)}</p>;
  if (run?.status === "ended") return <p className={l.quiet}>It has ended, so it is not in the list.{x.entry ? " One line with its result is on your public page." : ""}</p>;
  if (!run || !x.entry) return <p className={l.quiet}>{run ? "Everyone can see it in a moment." : whoSees(false, false)}</p>;
  return <p className={l.quiet}>In 4lphaSim since {when(x.entry.since)}{x.entry.since - run.startedAt > 60_000 && <>, <b data-tone={tone(x.entry.returnPct)}>{percent(x.entry.returnPct)}</b> since then</>}. <a className={s.link} href={`/community/${x.entry.id}`}>See its page</a></p>;
}

export function StrategyView({ strategy, run, data, wallet, onChanged, stale, waiting, first }: ViewProps) {
  const [part, setPart] = useState<Part>(first ?? "overview"), [asked, setAsked] = useState(false), [editing, setEditing] = useState(false), [working, setWorking] = useState(false), [error, setError] = useState<string | null>(null);
  const now = strategy.versions[0]!, running = run?.status === "running", ended = run?.status === "ended", note = run && noteOf(run), full = data.running >= data.most;
  const did = async (work: Promise<SimAnswer<unknown>>, then?: () => void) => {
    setWorking(true); setError(null);
    const got = await work;
    setWorking(false); setAsked(false);
    if (got.code === undefined) { if (then) then(); else onChanged(); } else setError(got.message);
  };
  const start = () => void did(simRequest("/api/lab/runs", { body: { strategy: strategy.id }, wallet })), hide = (on: boolean) => void did(simRequest(`/api/lab/strategies/${strategy.id}/private`, { body: { private: on }, wallet }));
  const remove = () => void did(simRequest(`/api/lab/strategies/${strategy.id}`, { method: "DELETE", wallet }), () => location.assign("/sim")), over = running ? "Stop and delete" : "Delete";
  const edit = () => { setPart("rules"); setEditing(true); }, editor = editing && !ended ? <Editor strategy={strategy} running={running} wallet={wallet} onClose={() => setEditing(false)} onChanged={onChanged} /> : null;
  return (
    <>
      <header className={v.head}>
        <div>
          <a className={v.back} href="/sim"><Icon name="chevron-right" size={13} style={{ transform: "rotate(180deg)" }} />Your strategies</a>
          <h1>{strategy.name}</h1>
          <p className={v.tags}>
            {run && <span className={l.state} data-state={!running ? "ended" : run.note ? "waits" : "runs"}>{statusOf(run)}</span>}
            <span className={l.chip}>Virtual USDC</span>
          </p>
        </div>
        <div className={v.buttons}>
          {data.community.on && strategy.place !== "hidden" && <PrivateSwitch on={strategy.private} disabled={working || Boolean(waiting)} onChange={hide} />}
          {!run && !waiting && <button type="button" className="fl-btn fl-btn--primary" disabled={working || full} title={full ? `All ${data.most} places are taken. Delete one to start another.` : undefined} onClick={start}>Simulate</button>}
          {ended ? <a className="fl-btn fl-btn--secondary" href={chatHref(strategy.id, now.version)}>New strategy from its rules</a> : !editing && <button type="button" className="fl-btn fl-btn--secondary" onClick={edit}>Edit</button>}
          <button type="button" className={`fl-btn fl-btn--ghost ${v.remove}`} disabled={working} onClick={() => setAsked(true)}>{over}</button>
        </div>
      </header>
      <p className={v.text}>{run ? opening(now.text) : now.text}{strategy.from && <span className={l.quiet}> {strategy.from.state === "gone" ? "Copied from a strategy that is gone." : <>Copied from {strategy.from.state === "live" ? <a className={s.link} href={`/community/${strategy.from.id}`}>{strategy.from.name}</a> : strategy.from.name}.</>}</span>}</p>
      {data.community.on && !waiting && <Seen strategy={strategy} run={run} />}
      {asked && <div className={v.ask} role="alertdialog" aria-label={over}><p>{running ? "Stop it for good? The strategy goes with its simulation and result, in 4lphaSim too." : "Delete this strategy with its result, in 4lphaSim too?"} This cannot be undone.</p><button type="button" className="fl-btn fl-btn--danger fl-btn--sm" disabled={working} onClick={remove}>{working ? "One moment…" : over}</button><button type="button" ref={focusOnce} className="fl-btn fl-btn--ghost fl-btn--sm" onClick={() => setAsked(false)}>Keep it</button></div>}
      {error && <p className={v.error} role="alert">{error}</p>}
      {note && <p className={v.error}>{note}</p>}
      {run?.changing && <p className={v.line} role="status">Your change begins {run.note ? "when prices are back" : "in a moment, once the last candle is worked out"}. Until then it runs by the rules from before.</p>}
      {waiting}
      {run ? (
        <div className={v.grid}>
          <div><Account run={run} stale={stale} /><About run={run} part={part} onPart={setPart} editor={editor} {...(ended || editing ? {} : { onEdit: edit })} /></div>
          <div><Activity run={run} /></div>
        </div>
      ) : !waiting && (
        <>
          <div className={l.empty}><p>It has not run yet. A simulation starts with 1,000 virtual USDC and trades by these rules at live Phoenix prices from now on, also when this page is closed. No real money.</p></div>
          {editor && <section className={v.card} aria-label="Rules">{editor}</section>}
        </>
      )}
      <p className={l.quiet}>Live Phoenix prices and order books, virtual USDC. Fees, slippage and funding are included. No real money. Times are in your time zone.</p>
    </>
  );
}

export function StrategyPage({ id }: { readonly id: string }) {
  const list = usePolled<SavedStrategies>("/api/lab/strategies", 30_000), strategy = list.data?.strategies.find((x) => x.id === id || x.run?.id === id) ?? null;
  const shown = strategy?.run?.id ?? (id.startsWith("r_") ? id : null), run = usePolled<SimView>(shown ? `/api/lab/runs/${shown}` : null, 10_000), stop = list.failure?.code;
  const reload = () => { list.reload(); run.reload(); };
  return (
    <main className={`${l.page} ${v.page}`}>
      {strategy ? <StrategyView key={strategy.id} strategy={strategy} run={run.data} data={list.data!} wallet={list.wallet} onChanged={reload} stale={<StaleLine failed={run.failure !== null} readAt={run.readAt} />} waiting={shown && !run.data ? <p className={l.empty} role={run.failure ? "alert" : undefined}>{run.failure?.message ?? "Loading the simulation…"}</p> : undefined} />
        : stop === "sign_in" || stop === "demo" ? <div className={s.card}><WalletGate stop={stop} why="to see this strategy" onSignedIn={reload} /></div>
        : <div className={l.empty}><p role={list.failure ? "alert" : undefined}>{list.failure?.message ?? (list.data ? "This strategy is not there any more." : "Loading the strategy…")}</p>{(list.failure || list.data) && <a className="fl-btn fl-btn--secondary" href="/sim">Your strategies</a>}</div>}
    </main>
  );
}
