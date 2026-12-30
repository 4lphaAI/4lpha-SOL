"use client";
// The pages of 4lphaSim with made-up strategies that are in trades already. Links stay on this page and nothing is sent.
import { useMemo, useState, useSyncExternalStore } from "react";
import { together } from "@/lib/lab/strategies";
import { EntryView } from "./CommunityEntry";
import { Balance, StrategyTable } from "./Simulations";
import { sampleOf, type Sample } from "./sampleData";
import { StrategyView } from "./StrategyPage";
import t from "./Simulations.module.css";
import v from "./StrategyPage.module.css";

const noSubscribe = () => () => {}, SENDS = '[role="alertdialog"] .fl-btn--danger, form [type="submit"], [role="switch"]';
export function SamplePages() {
  // The times count back from now, so there is nothing to draw on the server.
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false), [now] = useState(() => Date.now()), sample = useMemo(() => (ready ? sampleOf(now) : null), [ready, now]);
  return sample && <Pages sample={sample} />;
}
export function Pages({ sample: { data, runs, shows, entry }, first = null }: { readonly sample: Sample; readonly first?: string | null }) {
  const [at, setAt] = useState<string | null>(first), [note, setNote] = useState(false), go = (to: string | null) => { setAt(to); setNote(false); };
  const strategy = data.strategies.find((s) => s.id === at), run = runs.find((r) => r.strategy === at) ?? null;
  const line = together(runs.filter((r) => r.status === "running").map((r) => r.line));
  const stay = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement, href = (target.closest("a") ?? target.closest("tr")?.querySelector("a"))?.getAttribute("href"), button = target.closest("button");
    if (!href && !target.closest(SENDS) && !(button && /^(?:Simulate|Edit|Save changes|Copy)$/.test(button.textContent ?? ""))) return;
    e.preventDefault(); e.stopPropagation();
    if (href?.startsWith("/sim")) go(href === "/sim" ? null : href.slice(5)); else if (href === `/community/${entry.id}`) go(entry.id); else setNote(true);
  };
  return (
    <main className={`${t.page} ${v.page}`} onClickCapture={stay} onSubmitCapture={(e) => { e.preventDefault(); e.stopPropagation(); setNote(true); }}>
      <div className={v.sample} role="note">
        <p><b>Sample.</b> Made-up strategies, to see these pages with trades. Nothing here ran, and nothing you press is sent.</p>
        <div className={v.seg} role="group" aria-label="Sample to show">
          <button type="button" aria-pressed={at === null} onClick={() => go(null)}>List</button>
          {shows.map((x) => <button key={x.id} type="button" aria-pressed={at === x.id} onClick={() => go(x.id)}>{x.label}</button>)}
        </div>
        {note && <p role="status">This is where the real page would send it. In the sample it does nothing.</p>}
      </div>
      {strategy ? <StrategyView key={strategy.id} strategy={strategy} run={run} data={data} wallet={null} onChanged={() => {}} />
        : at === entry.id ? <EntryView entry={entry} />
        : <><header className={t.top}><h1>Your strategies</h1></header><Balance list={data.strategies} line={line} /><StrategyTable data={data} /></>}
    </main>
  );
}
