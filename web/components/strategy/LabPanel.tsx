"use client";
// The whole of a strategy next to the chat, where every part has its place: its rules and its edits (docs/specs/
// strategy-builder.md sections 17.2 and 19). Its simulation has a page of its own and is one line here.
import { useId, useState, type KeyboardEvent } from "react";
import type { SavedStrategies, SavedStrategy, SimView } from "@4lpha/strategy-engine";
import { Icon } from "@/components/ds/Icon";
import { useDemo } from "@/lib/demo/client";
import type { LabCardData } from "@/lib/lab/state";
import { versionRows, type VersionRow } from "@/lib/lab/versions";
import { useWallet } from "@/lib/wallet/WalletProvider";
import { activityText, dollars, percent, tone } from "./format";
import { isForeign, KeepBar } from "./KeepBar";
import { Changes, isOpen, OpenThing, Rules, Tune, type LabTap } from "./LabParts";
import { statusOf, when } from "./simText";
import { usePolled, type Polled } from "./usePolled";
import s from "./LabCard.module.css";
import l from "./LabPanel.module.css";

type Tab = "rules" | "edits";
export type Keeping = {
  readonly sessionId: string;
  /** This chat is in the list of the chat page. */
  readonly listed: boolean;
  readonly onWorking: (on: boolean) => void;
  readonly onCard: (card: LabCardData) => void;
  /** Brings earlier rules back, as a change that is not saved yet. */
  readonly onVersion: (x: { id: string; version: number }) => void;
  /** Brings the strategy into the chat as it is now. */
  readonly onLatest: (x: { id: string; version: number }) => void;
  /** The button was pressed on the card in the chat. */
  readonly start?: boolean;
  readonly onStarted?: () => void;
  /** Where there is a Community list. */
  readonly onHide?: (on: boolean) => void;
};
type Props = {
  readonly data: LabCardData;
  /** What this card is waiting for, if anything. */
  readonly working: string | null;
  readonly disabled: boolean;
  readonly onTap: (tap: LabTap) => void;
  readonly onClose: () => void;
  /** Simulating, where this deployment has it. */
  readonly keeping?: Keeping;
};
type Kept = { /** Another wallet saved this card. */ readonly foreign: boolean; /** The simulation this card points at, when it is this wallet's. */ readonly runId: string | null; readonly run: Polled<SimView>; readonly strategy: SavedStrategy | null; readonly reload: () => void };

export function LabPanel(props: Props) { return props.keeping ? <WithKept {...props} /> : <Panel {...props} kept={null} />; }
/** What the wallet has of this strategy is read only here, so that a card without a wallet asks for nothing. */
function WithKept(props: Props) {
  const { address } = useWallet(), demo = useDemo().status !== "off", { saved } = props.data, foreign = isForeign(saved, demo ? null : address, demo), own = saved && !foreign ? saved : null;
  const run = usePolled<SimView>(own?.run ? `/api/lab/runs/${own.run.id}` : null, 10_000), list = usePolled<SavedStrategies>(own ? "/api/lab/strategies" : null, 30_000);
  // A card this browser kept from before does not know its strategy, but the simulation it points at.
  const strategy = own ? list.data?.strategies.find((x) => x.id === own.strategy || (x.run !== null && x.run.id === own.run?.id)) ?? null : null;
  return <Panel {...props} kept={{ foreign, runId: own?.run?.id ?? null, run, strategy, reload: () => { run.reload(); list.reload(); } }} />;
}

/** On screen, also for a test: what is known of the wallet's side comes in as `kept`. */
export function Panel({ data, working, disabled, onTap, onClose, keeping, kept, first }: Props & { readonly kept: Kept | null; /** The tab to begin with. */ readonly first?: Tab }) {
  const [chosen, setTab] = useState<Tab>(first ?? "rules");
  const off = disabled || working !== null, run = kept?.run.data ?? null, hasRun = kept !== null && kept.runId !== null && !["not_found", "off"].includes(kept.run.failure?.code ?? "");
  const foreign = kept?.foreign === true, rows = versionRows(data, kept?.strategy ?? null, foreign), mine = foreign ? null : data.saved?.strategy ?? kept?.strategy?.id ?? null, tab = rows.length > 1 ? chosen : "rules";
  // Edited on its page or in another chat after this card was saved: saving over that is refused.
  const newest = foreign ? undefined : kept?.strategy?.versions[0]?.version, older = newest !== undefined && data.saved !== null && newest > data.saved.version;
  const status = isOpen(data) ? "Draft" : foreign || !data.saved ? (keeping ? "Not started" : null) : data.saved.version === data.version ? null : "Changes not saved";
  const tabs: [Tab, string][] = [["rules", "Rules"], ["edits", `Edit history ${rows.length}`]];

  const id = useId();
  /** Arrow keys go through the tabs, as the pattern for tabs has it. */
  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const now = tabs.findIndex(([x]) => x === tab), to = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = tabs[(to + tabs.length) % tabs.length]![0];
    setTab(next); document.getElementById(`${id}${next}`)?.focus();
  };

  return (
    <section className={l.panel} aria-label={`Strategy: ${data.name}`} aria-busy={working !== null} tabIndex={-1} data-lab-panel>
      <header className={l.head}>
        <div className={l.title}>
          <h2>{data.name}</h2>
          {(status || data.activity) && <p>{status && <span className={l.status}>{status}</span>}{data.activity && <span className={s.quiet}>Last 30 days: {activityText(data.activity)}</span>}</p>}
        </div>
        <button type="button" className={l.close} onClick={onClose} aria-label="Close the strategy"><Icon name="close" size={14} /></button>
      </header>
      {older && keeping && mine && <p className={l.older} role="status">This strategy was edited somewhere else since. <button type="button" className={s.link} disabled={off} onClick={() => keeping.onLatest({ id: mine, version: newest })}>Open its latest rules</button></p>}
      {hasRun && <RunLine href={`/sim/${mine ?? kept!.runId!}`} run={run} />}
      {rows.length > 1 && <div className={l.tabs} role="tablist" aria-label="Parts of the strategy" onKeyDown={onKeys}>
        {tabs.map(([to, label]) => <button key={to} type="button" role="tab" id={`${id}${to}`} aria-controls={`${id}body`} aria-selected={tab === to} tabIndex={tab === to ? 0 : -1} onClick={() => setTab(to)}>{label}</button>)}
      </div>}

      <div className={l.body} {...(rows.length > 1 ? { role: "tabpanel", id: `${id}body`, "aria-labelledby": `${id}${tab}` } : {})}>
        {tab === "rules" ? (
          <>
            {data.changes.length > 0 && <ul className={s.changes} aria-label="What changed">{data.changes.map((c) => <li key={c.label + c.before + c.after}><b>{c.label}</b> <s>{c.before}</s> {c.after}</li>)}</ul>}
            {/* Next to the chat the question is on the card there. */}
            <div data-lab-over><OpenThing data={data} off={off} onTap={onTap} /></div>
            <Rules data={data} off={off} onTap={onTap} />
            {!isOpen(data) && <Tune data={data} off={off} onTap={onTap} />}
          </>
        ) : <Edits rows={rows} off={off} known={mine === null || kept?.strategy != null} onTap={onTap} onVersion={keeping && mine ? (version) => keeping.onVersion({ id: mine, version }) : undefined} />}
      </div>

      <footer className={l.foot}>
        {data.error && <p className={s.error} role="alert">{data.error}</p>}
        {data.locked !== null && keeping ? <div className={s.keep}><button type="button" className="fl-btn fl-btn--primary fl-btn--sm" disabled>{data.saved?.run ? "Save changes" : "Simulate"}</button><span className={s.quiet}>{data.locked}</span></div> : data.locked !== null || !keeping ? <span className={s.quiet}>{data.locked ?? "Virtual USDC only. No real money."}</span> : (
          <KeepBar sessionId={keeping.sessionId} data={data} disabled={off} listed={keeping.listed} onWorking={keeping.onWorking} onCard={(card) => { keeping.onCard(card); kept?.reload(); }} onHide={keeping.onHide} older={older} appears={keeping.onHide !== undefined && kept?.strategy?.place === "same" && !data.same} start={keeping.start} onStarted={keeping.onStarted} />
        )}
      </footer>
    </section>
  );
}

/** The simulation in one line. What it holds and did is on its page. */
function RunLine({ href, run }: { readonly href: string; readonly run: SimView | null }) {
  const ended = run?.status === "ended";
  return (
    <a className={l.run} href={href} data-ended={ended || undefined}>
      <span>{!run ? "Its simulation" : ended ? "Simulation ended" : statusOf(run) !== "Running" ? `Simulation: ${statusOf(run).toLowerCase()}` : "Simulation running"}</span>
      {run && <><b>{dollars(run.equity)}</b><b data-tone={tone(run.returnPct)}>{percent(run.returnPct)}</b></>}
      <em>Open<Icon name="chevron-right" size={12} /></em>
    </a>
  );
}

/** The newest first. The first one is what the strategy began with. */
function Edits({ rows, off, known, onTap, onVersion }: { readonly rows: readonly VersionRow[]; readonly off: boolean; /** The wallet's list was read, or there is nothing of it there. */ readonly known: boolean; readonly onTap: (tap: LabTap) => void; readonly onVersion?: (version: number) => void }) {
  return (
    <section className={s.block} aria-label="Edit history">
      <ul className={l.edits}>
        {rows.map((r, i) => (
          <li key={`${r.version}${r.act}`}>
            <span>{r.changes.length ? <Changes list={r.changes} most={4} /> : i === rows.length - 1 && known ? "As it began" : "Earlier rules"}<small>{r.act === "now" ? (r.saved ? "now" : "now, not saved") : r.at !== null ? when(r.at) : r.saved ? "saved" : "never saved"}</small></span>
            {r.act === "now" ? null : r.act === "open" ? (onVersion && <button type="button" className={s.link} disabled={off} onClick={() => onVersion(r.version)}>Go back to it</button>)
              : <button type="button" className={s.link} disabled={off} onClick={() => onTap({ action: "back", to: r.version })}>Go back to it</button>}
          </li>
        ))}
      </ul>
      {!known && <p className={s.quiet}>What was saved before could not be read just now.</p>}
    </section>
  );
}
