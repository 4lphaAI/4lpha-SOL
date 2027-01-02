"use client";
// One public strategy, for everybody: the page that its owner has, with Copy in place of what only the owner may do.
import { useState } from "react";
import type { PublicEntryView, PublicLine, PublicPerson, PublicProfile } from "@4lpha/strategy-engine";
import { Icon } from "@/components/ds/Icon";
import { EntryCard } from "./Community";
import { CopyButton } from "./CopyButton";
import { lineText, REMOVED, titleOf } from "./communityText";
import { count, percent, tone } from "./format";
import { noteOf, statusOf, when } from "./simText";
import { StaleLine } from "./StaleLine";
import { About, Account, Activity, opening, type Part } from "./StrategyPage";
import { usePublic } from "./usePolled";
import s from "./LabCard.module.css";
import p from "./Sim.module.css";
import l from "./Simulations.module.css";
import v from "./StrategyPage.module.css";

const LIST = "/?family=community";

export function EntryView({ entry: e, stale, first }: { readonly entry: PublicEntryView; readonly stale?: React.ReactNode; /** What to begin with. */ readonly first?: Part }) {
  const [part, setPart] = useState<Part>(first ?? "overview"), now = { status: e.status, endedBy: null, note: e.note }, note = noteOf(now);
  return (
    <>
      <header className={v.head}>
        <div>
          <a className={v.back} href={LIST}><Icon name="chevron-right" size={13} style={{ transform: "rotate(180deg)" }} />4lphaSim</a>
          <h1>{titleOf(e)}</h1>
          <p className={v.tags}>
            <span className={l.state} data-state={e.note ? "waits" : "runs"}>{statusOf(now)}</span>
            <span className={l.chip}>Virtual USDC</span>
            <span className={v.by}>by <a className={s.link} href={`/community/by/${e.by.id}`}>{e.by.nickname}</a></span>
          </p>
        </div>
        <div className={v.copy}><CopyButton id={e.id} name={titleOf(e)} /></div>
      </header>
      <p className={v.text}>{opening(e.text)}{e.from && <span className={l.quiet}> Copied from {e.from.id ? <a className={s.link} href={`/community/${e.from.id}`}>{e.from.name}</a> : e.from.name ?? REMOVED}{e.from.by && ` by ${e.from.by}`}.</span>}</p>
      <p className={l.quiet}>Copied by {count(e.copies, "wallet")}.{e.editedAt !== null && ` Its rules were last edited ${when(e.editedAt)}; the account went on.`}</p>
      {note && <p className={v.error}>{note}</p>}
      <div className={v.grid}>
        <div><Account run={e} stale={stale} /><About run={e} since="Public since" part={part} onPart={setPart} /></div>
        <div><Activity run={e} /></div>
      </div>
      <p className={l.quiet}>Live Phoenix prices and order books, virtual USDC. Fees, slippage and funding are included. No real money. Times are in your time zone.</p>
    </>
  );
}
const Frame = ({ children }: { readonly children: React.ReactNode }) => <main className={p.page}>{children}</main>;
const Nothing = ({ failure }: { readonly failure: { message: string } | null }) => (failure
  ? <div className={p.empty}><p role="alert">{failure.message}</p><a className="fl-btn fl-btn--secondary" href={LIST}>Back to 4lphaSim</a></div> : <p className={p.empty}>Loading…</p>);

export function CommunityEntry({ id }: { readonly id: string }) {
  const { data, failure, readAt } = usePublic<{ live: PublicEntryView | null; ended: PublicLine | null; by: PublicPerson }>(`/api/lab/community/${id}`, 15_000);
  if (!data) return <Frame><Nothing failure={failure && failure.code === "not_found" ? { message: "This strategy is not in 4lphaSim. It may be private or deleted." } : failure} /></Frame>;
  if (data.live) return <main className={`${l.page} ${v.page}`}><EntryView key={id} entry={data.live} stale={<StaleLine failed={failure !== null} readAt={readAt} />} /></main>;
  return (
    <Frame><article className={s.card}>
      <header className={s.head}><span className={s.eyebrow}><a className={s.link} href={LIST}>4lphaSim</a></span><h1 className={s.name}>{data.ended!.name}</h1><span className={s.from}>by <a className={s.link} href={`/community/by/${data.by.id}`}>{data.by.nickname}</a></span></header>
      <div className={p.text}><p>This strategy has ended, so it is not in the list and its rules are not shown.</p><EndedLine line={data.ended!} named={false} /></div>
    </article></Frame>
  );
}
function EndedLine({ line: x, named }: { readonly line: PublicLine; readonly named: boolean }) {
  return <div className={p.endedLine}>{named && <b>{x.name}</b>}<strong data-tone={tone(x.returnPct)}>{percent(x.returnPct)}</strong><span className={s.quiet}>{lineText(x)}</span></div>;
}

export function Creator({ id }: { readonly id: string }) {
  const { data, failure, readAt } = usePublic<PublicProfile>(`/api/lab/creators/${id}`, 30_000);
  if (!data) return <Frame><Nothing failure={failure} /></Frame>;
  return (
    <Frame>
      <header className={p.top}><p className={p.places}><a className={s.link} href={LIST}>4lphaSim</a></p><h1>{data.nickname}</h1><p>Strategies on virtual USDC. No real money.</p><StaleLine failed={failure !== null} readAt={readAt} /></header>
      {data.live.length ? <div className={p.two}>{data.live.map((e) => <EntryCard key={e.id} entry={e} />)}</div> : <p className={p.empty}>Nothing in the list right now.</p>}
      {data.ended.length > 0 && <section className={s.card} aria-label="Ended"><h2 className={p.title}>Ended</h2><div className={p.lines}>{data.ended.map((x) => <EndedLine key={`${x.since}${x.name}${x.endedAt}`} line={x} named />)}</div></section>}
    </Frame>
  );
}
