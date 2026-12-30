"use client";
// Where a strategy can start: ready ones, and sentences that show how an idea may be typed.
import { Icon } from "@/components/ds/Icon";
import type { LabIdeas as Ideas } from "@/lib/lab/tools";
import s from "./LabCard.module.css";

export function LabIdeas({ data, disabled, onUse, onPrompt }: { readonly data: Ideas; readonly disabled: boolean; readonly onUse: (template: string) => void; readonly onPrompt: (text: string) => void }) {
  return (
    <section className={s.card} aria-label={data.question ?? "Ideas for a strategy"}>
      <header className={s.head}><span className={s.eyebrow}>Sigma Lab</span><h3 className={s.name}>{data.question ?? "Start from a ready strategy"}</h3></header>
      <div className={s.ideas}>
        {data.templates.map((t) => (
          <button key={t.id} type="button" className={s.idea} disabled={disabled} onClick={() => onUse(t.id)}>
            <span className={s.ideaName}>{t.name}</span>
            <span className={s.ideaText}>{t.text}</span>
            <span className={s.presetLine}>{t.facts}</span>
          </button>
        ))}
      </div>
      {data.question && data.note && <div className={s.block}><p className={s.quiet}>{data.note}</p></div>}
      {!data.question && <><div className={s.block}>
        <h4 className={s.label}>Or type your own, for example</h4>
        {data.prompts.map((p) => (
          <button key={p} type="button" className={s.prompt} disabled={disabled} onClick={() => onPrompt(p)}><span>{p}</span><Icon name="arrow-right" size={14} /></button>
        ))}
      </div>
      <div className={s.block}>
        <h4 className={s.label}>Or read a wallet</h4>
        <p className={s.quiet}>Paste a Solana address that has traded on Phoenix to see its result and trading habits. There is nothing to sign.</p>
      </div></>}
    </section>
  );
}
