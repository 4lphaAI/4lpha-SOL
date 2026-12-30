"use client";
// A strategy of Sigma Lab in the chat: a few lines, what the last change was, the one thing that is open, and the next step
// (docs/specs/strategy-builder.md sections 17.1 and 19). The whole of it is in the panel (LabPanel.tsx).
import { brief, changesOfCard } from "@/lib/lab/brief";
import type { LabCardData } from "@/lib/lab/state";
import { Icon } from "@/components/ds/Icon";
import { activityText } from "./format";
import { Changes, OpenThing, type LabTap } from "./LabParts";
import { PrivateSwitch, whoSees } from "./PrivateSwitch";
import s from "./LabCard.module.css";

export type { LabTap } from "./LabParts";
type Props = {
  readonly data: LabCardData;
  /** What this card is waiting for, if anything. */
  readonly working: string | null;
  readonly disabled: boolean;
  /** It is the one in the panel. */
  readonly shown?: boolean;
  /** Another wallet than the connected one saved it, so its simulation is not on offer. */
  readonly foreign?: boolean;
  readonly onTap: (tap: LabTap) => void;
  readonly onOpen: () => void;
  /** Where this deployment simulates: opens the panel and starts or saves there, since a sign-in may come first. */
  readonly onKeep?: () => void;
  /** Where there is a Community list: the switch for a strategy that does not run yet. */
  readonly onHide?: (on: boolean) => void;
};

export function LabCard({ data, working, disabled, shown = false, foreign = false, onTap, onOpen, onKeep, onHide }: Props) {
  const off = disabled || working !== null, lines = brief(data), preset = data.presets.find((p) => p.active)?.name;
  // A ready exit that was just taken stands in the line of the exits.
  const changed = changesOfCard(data.changes, preset).filter((c) => !(c.label === "Exits" && c.to === preset)), saved = foreign ? null : data.saved, runs = Boolean(saved?.run), waits = runs && saved!.version !== data.version;
  return (
    <article className={`${s.card} ${s.short}`} aria-label={`Strategy card: ${data.name}`} aria-busy={working !== null} data-shown={shown || undefined}>
      <header className={s.head}>
        <h3 className={s.name}>{data.name}</h3>
        {waits && <span className={s.from}>changes not saved</span>}
        <button type="button" className={`${s.link} ${s.open}`} onClick={onOpen} aria-label={`Open ${data.name}`}>Details <Icon name="chevron-right" size={12} /></button>
      </header>
      {changed.length > 0 && <p className={s.changedLine}><Changes list={changed} most={3} /></p>}
      <dl className={s.lines}>
        {lines.map((l) => <div key={l.label}><dt className={s.label}>{l.label}</dt><dd data-open={l.open}>{l.text}</dd></div>)}
        {data.activity && <div><dt className={s.label}>30 days</dt><dd>{activityText(data.activity)}</dd></div>}
      </dl>
      <OpenThing data={data} off={off} onTap={onTap} />
      {data.error && <p className={s.error} role="alert">{data.error}</p>}
      {working ? <p className={s.working} role="status">{working}</p> : onKeep && data.locked !== null ? (
        // In its place, but off, with the reason: a button that is not there looks like a fault.
        <div className={s.actions} data-lab-next><button type="button" className="fl-btn fl-btn--primary fl-btn--sm" disabled>{runs ? "Save changes" : "Simulate"}</button><span className={s.quiet}>{data.locked}</span></div>
      ) : onKeep && (
        // Next to the panel, whose buttons are always in sight, these would be there twice (copilot.css).
        <div className={s.actions} data-lab-next>
          {runs && !waits ? <a className="fl-btn fl-btn--primary fl-btn--sm" href={`/sim/${saved!.strategy ?? saved!.run!.id}`}>Open simulation</a>
            : <button type="button" className="fl-btn fl-btn--primary fl-btn--sm" disabled={off} onClick={onKeep}>{waits ? "Save changes" : "Simulate"}</button>}
          {!runs && onHide && <span className={s.privacy}><PrivateSwitch on={data.hide === true} disabled={off} onChange={onHide} /><span className={s.quiet}>{whoSees(data.hide === true, data.same)}</span></span>}
        </div>
      )}
    </article>
  );
}
