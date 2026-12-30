"use client";
// The parts of a strategy of Sigma Lab: its rules as code reads them, what is still open, the choices of one tap, and what a
// change was. Every rule and number shown comes from the server; a tap sends ids.
import { changeText, type Change } from "@/lib/lab/brief";
import type { Row } from "@/lib/lab/draft";
import type { LabCardData } from "@/lib/lab/state";
import { Icon } from "@/components/ds/Icon";
import s from "./LabCard.module.css";

export type LabTap = Record<string, unknown> & { action: string };
export type Tappable = { readonly data: LabCardData; /** No tap now: something else is being worked on. */ readonly off: boolean; readonly onTap: (tap: LabTap) => void };

const REMOVABLE = /^(?:entry\.|exit\.(?:when|stop|takeProfit|trail|locks|maxHoldHours|closeIfFlatHours))/;
const FROM: Partial<Record<Row["source"], string>> = { default: "default", preset: "preset", template: "ready strategy", copied: "copied", tap: "picked" };

function Rule({ row, disabled, onRemove }: { readonly row: Row; readonly disabled: boolean; readonly onRemove?: () => void }) {
  const from = row.text === "Not chosen yet" ? undefined : FROM[row.source];
  return (
    <div className={s.rule}>
      <dt className={s.label}>{row.label}</dt>
      <dd className={s.value}>
        <span>{row.text}</span>
        {row.words ? <q className={s.words}>{row.words}</q> : from ? <span className={s.from}>{from}</span> : null}
        {row.assumed ? <span className={s.from}>default: {row.assumed.join(", ")}</span> : null}
      </dd>
      {onRemove ? <button type="button" className={s.remove} disabled={disabled} onClick={onRemove} aria-label={`Remove ${row.label.toLowerCase()}: ${row.text}`}><Icon name="close" size={12} /></button> : <span />}
    </div>
  );
}
/** Every rule next to the words it came from, what the card means for the account, and Sigma's own ideas, which do not run. */
export function Rules({ data, off, onTap }: Tappable) {
  return (
    <>
      <dl className={s.rules}>
        {data.rows.map((r) => <Rule key={r.path} row={r} disabled={off} onRemove={REMOVABLE.test(r.path) && r.text !== "None" ? () => onTap({ action: "remove", path: r.path }) : undefined} />)}
      </dl>
      {data.notes.length > 0 && <ul className={s.notes}>{data.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
      {data.ideas.map((i) => (
        <p key={i.path} className={s.sigma}>Sigma&apos;s idea, not on the card: {i.text}. <button type="button" className={s.link} disabled={off} onClick={() => onTap({ action: "add", path: i.path })}>Add it</button></p>
      ))}
    </>
  );
}

/** One thing at a time: the parts without a rule first, then the one question. Nothing when the card can run. */
export function OpenThing({ data, off, onTap }: Tappable) {
  const q = data.question;
  return (
    <>
      {data.gaps.map((g) => (
        <div key={g.id} className={s.ask} role="group" aria-label={`Not supported: ${g.words}`}>
          <p><q>{g.words}</q>: no rule here for {g.name.startsWith("no rule") || g.name.startsWith("not one") ? "this" : g.name} yet{g.name.startsWith("not one") ? ` (${g.name})` : ""}.</p>
          <div className={s.chips}>
            <button type="button" className={s.chip} disabled={off} onClick={() => onTap({ action: "gap", gap: g.id, nearest: false })}>Leave it out</button>
            {g.near && <button type="button" className={s.chip} disabled={off} onClick={() => onTap({ action: "gap", gap: g.id, nearest: true })}>Use instead: {g.near}</button>}
          </div>
        </div>
      ))}
      {q && !data.gaps.length && (
        <div className={s.next} role="group" aria-label={q.text}>
          <p>{q.text}</p>
          <div className={s.chips}>{q.options.map((o) => { const [name, ...rest] = o.label.split(": "); return <button key={o.id} type="button" className={rest.length ? s.option : s.chip} disabled={off} onClick={() => onTap({ action: "answer", question: q.id, option: o.id })}>{rest.length ? <><b>{name}</b> <span>{rest.join(": ")}</span></> : o.label}</button>; })}</div>
          <p className={s.quiet}>Or type it in the chat.</p>
        </div>
      )}
    </>
  );
}

export const isOpen = (data: LabCardData): boolean => data.question !== null || data.gaps.length > 0;
/** Exits, candles and leverage in one tap each, once nothing is open. */
export function Tune({ data, off, onTap }: Tappable) {
  const chips = (label: string, list: readonly { key: string; text: string; active: boolean; tap: LabTap }[]) => (
    <div className={s.adjust}>
      <span className={s.label}>{label}</span>
      <div className={s.chips} role="group" aria-label={label}>
        {list.map((x) => <button key={x.key} type="button" className={s.chip} aria-pressed={x.active} disabled={off || x.active} onClick={() => onTap(x.tap)}>{x.text}</button>)}
      </div>
    </div>
  );
  return (
    <div className={s.block}>
      <span className={s.label}>Ways to exit, as price moves at this leverage</span>
      <div className={s.presets}>
        {data.presets.map((p) => (
          <button key={p.id} type="button" className={s.preset} aria-pressed={p.active} disabled={off || p.active} onClick={() => onTap({ action: "preset", preset: p.id })}>
            <span className={s.ideaName}>{p.name}</span><span className={s.ideaText}>{p.fits}</span><span className={s.presetLine}>{p.line}</span>
          </button>
        ))}
      </div>
      {chips("Candles", data.timeframes.map((t) => ({ key: t.value, text: t.value, active: t.active, tap: { action: "timeframe", timeframe: t.value } })))}
      {chips("Leverage", data.leverages.map((l) => ({ key: String(l.value), text: `${l.value}x`, active: l.active, tap: { action: "leverage", leverage: l.value } })))}
    </div>
  );
}

/** "Stop loss 8 % > 5 %": what a version changed, at most `most` of it, the rest in the tooltip. */
export function Changes({ list, most = 2 }: { readonly list: readonly Change[]; readonly most?: number }) {
  if (!list.length) return null;
  return (
    <span className={s.changed} title={list.map(changeText).join(", ")}>
      {list.slice(0, most).map((c, i) => <span key={`${c.label}${i}`}>{c.gone ? <s>{c.label}</s> : <>{c.label}{c.from !== undefined && <> <s>{c.from}</s></>}{c.to !== undefined && <> <b>{c.to}</b></>}</>}</span>)}
      {list.length > most && <span className={s.from}>+{list.length - most} more</span>}
    </span>
  );
}
