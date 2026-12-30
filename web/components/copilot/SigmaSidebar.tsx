"use client";
// The left side of the Sigma pages: strategies above chats (docs/specs/strategy-builder.md section 17.2). On /chat a press
// changes what is on screen, on /sim it goes there.
import { useEffect, useState } from "react";
import type { SavedStrategies } from "@4lpha/strategy-engine";
import { Icon } from "@/components/ds/Icon";
import { percent, tone } from "@/components/strategy/format";
import { usePolled } from "@/components/strategy/usePolled";
import { sidebarOf, type ChatEntry, type StrategyEntry } from "@/lib/lab/sidebar";

const SHOWN = 8;
type Props = {
  readonly chats: readonly ChatEntry[];
  /** False on the server and while hydrating: what this browser keeps is not known yet. */
  readonly ready: boolean;
  /** The chat on screen, the strategy on its page, or the page with all strategies. */
  readonly active: string | "strategies" | null;
  readonly onChat: (id: string) => void;
  readonly onStrategy: (s: StrategyEntry) => void;
  readonly onNew: () => void;
  readonly onDelete?: (id: string) => void;
  readonly onClose: () => void;
};

export function SigmaSidebar({ chats, ready, active, onChat, onStrategy, onNew, onDelete, onClose }: Props) {
  const [lab, setLab] = useState<{ enabled: boolean; simulations: boolean }>({ enabled: false, simulations: false });
  useEffect(() => {
    let alive = true;
    void fetch("/api/lab").then(async (r) => (r.ok ? ((await r.json()) as { data?: { enabled?: boolean; simulations?: boolean } }) : null)).then((j) => { if (alive) setLab({ enabled: j?.data?.enabled === true, simulations: j?.data?.simulations === true }); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const { data } = usePolled<SavedStrategies>(lab.simulations ? "/api/lab/strategies" : null, 60_000);
  const [all, setAll] = useState(false), list = sidebarOf(ready ? chats : [], data), strategies = all ? list.strategies : list.strategies.slice(0, SHOWN);
  const remove = (id: string, name: string) => onDelete && (
    <button type="button" className="sw-iconbtn sw-session__del" aria-label={`Delete ${name}`} onClick={() => onDelete(id)}><Icon name="close" size={13} /></button>
  );
  return (
    <aside className="sw-side" aria-label="Sigma navigation">
      <div className="sw-side__top">
        <button type="button" className="sw-iconbtn sw-side__close" aria-label="Close menu" onClick={onClose}><Icon name="close" size={15} /></button>
      </div>
      <button type="button" className="fl-btn fl-btn--secondary sw-side__new" onClick={onNew}><Icon name="plus" size={14} />New chat</button>
      <div className="sw-side__lists">
        {(lab.enabled || strategies.length > 0) && (
          <section aria-label="Strategies">
            <h2 className="sw-side__h">Strategies{strategies.some((s) => s.returnPct !== null) && <span title="Of its simulation, on virtual USDC">PnL</span>}</h2>
            {strategies.length > 0 ? (
              <ul className="sw-sessions__list">
                {strategies.map((s) => (
                  <li key={s.key} className={`sw-session${active !== null && (s.chat === active || s.saved?.id === active) ? " sw-session--on" : ""}`}>
                    <button type="button" className="sw-session__open sw-strategy" onClick={() => onStrategy(s)} title={s.name}>
                      <i data-live={s.live || undefined} aria-hidden="true" /><span>{s.name}</span>
                      {s.returnPct !== null ? <b data-tone={tone(s.returnPct)}>{percent(s.returnPct)}</b> : s.note && <b>{s.note}</b>}
                    </button>
                    {s.chat && remove(s.chat, s.saved ? `the chat about ${s.name}` : s.name)}
                  </li>
                ))}
              </ul>
            ) : <p className="sw-sessions__empty">Describe an idea to Sigma and it appears here.</p>}
            {list.strategies.length > SHOWN && <button type="button" className="sw-side__all" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show ${list.strategies.length - SHOWN} more`}</button>}
            {lab.simulations && <a className={`sw-side__all${active === "strategies" ? " sw-side__all--on" : ""}`} href="/sim" aria-current={active === "strategies" ? "page" : undefined}>All strategies<Icon name="chevron-right" size={12} /></a>}
          </section>
        )}
        <section aria-label="Chats">
          <h2 className="sw-side__h">Chats</h2>
          {list.chats.length === 0 ? <p className="sw-sessions__empty">Your chats appear here. They stay in this browser only.</p> : (
            <ul className="sw-sessions__list">
              {list.chats.map((c) => (
                <li key={c.id} className={`sw-session${c.id === active ? " sw-session--on" : ""}`}>
                  <button type="button" className="sw-session__open" onClick={() => onChat(c.id)} title={c.title}>{c.title}</button>
                  {remove(c.id, c.title)}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </aside>
  );
}
