"use client";
// The frame of the 4lphaSim pages: the sidebar of the chat on the left, the page beside it.
import { useState, useSyncExternalStore } from "react";
import { SigmaSidebar } from "@/components/copilot/SigmaSidebar";
import type { Item } from "@/components/copilot/Copilot";
import { Icon } from "@/components/ds/Icon";
import { loadSessions, removeSession, saveSessions } from "@/lib/copilot/sessions";
import { scrubStored } from "@/lib/copilot/scrub-core";
import { cardsIn } from "@/lib/lab/thread";
import { strategyHref } from "./Simulations";

const noSubscribe = () => () => {};
export function SimShell({ title, active = null, children }: { readonly title: string; /** The page with all strategies, or the id of the one on screen. */ readonly active?: string | null; readonly children: React.ReactNode }) {
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false), [nav, setNav] = useState(false);
  const [sessions, setSessions] = useState(() => (typeof window === "undefined" ? [] : loadSessions<Item>()));
  return (
    <div className={`sw${nav ? " sw--nav" : ""}`}>
      <SigmaSidebar
        ready={ready} active={active} onClose={() => setNav(false)}
        chats={sessions.map((x) => ({ id: x.id, title: scrubStored(x.title), updatedAt: x.updatedAt, cards: cardsIn(x.items) }))}
        onNew={() => location.assign("/chat")} onChat={(id) => location.assign(`/chat?chat=${id}`)}
        // What is not saved yet is only in its chat.
        onStrategy={(s) => location.assign(s.saved ? strategyHref(s.saved.id) : `/chat?chat=${s.chat}`)}
        onDelete={(id) => { const next = removeSession(loadSessions<Item>(), id); saveSessions(next); setSessions(next); }}
      />
      <button type="button" className="sw-scrim" aria-label="Close menu" onClick={() => setNav(false)} />
      <div className="sw-main">
        <div className="sw-bar sw-bar--phone">
          <button type="button" className="sw-iconbtn sw-bar__menu" aria-label="Open menu" onClick={() => setNav(true)}><Icon name="activity" size={16} /></button>
          <span className="sw-bar__title">{title}</span>
        </div>
        <div className="sw-scroll">{children}</div>
      </div>
    </div>
  );
}
