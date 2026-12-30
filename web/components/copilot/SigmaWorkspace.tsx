"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ds/Icon";
import { loadSessions, removeSession, saveSessions, titleFrom, upsertSession, type StoredSession } from "@/lib/copilot/sessions";
import { scrubStored } from "@/lib/copilot/scrub-core";
import type { StrategyEntry } from "@/lib/lab/sidebar";
import { cardsIn } from "@/lib/lab/thread";
import { Copilot, restoreItems, type Item } from "./Copilot";
import { SigmaSidebar } from "./SigmaSidebar";

// The app's wallpaper (components/wallpaper, chosen from the header) is the chat's background; the sidebar keeps
// only the sessions (operator, 2026-12-07).

const newId = () => crypto.randomUUID();
const noSubscribe = () => () => {};

/**
 * Chats saved before the browser scrubbed input may hold a pasted secret: scrub items and
 * titles on load and write the cleaned list back at once, so the raw text leaves storage.
 */
function loadScrubbedSessions(): StoredSession<Item>[] {
  const list = loadSessions<Item>();
  let changed = false;
  const clean = list.map((s) => {
    const items = restoreItems(s.items);
    const firstUser = items.find((x) => x.kind === "user");
    const rawFirst = s.items.find((x) => x.kind === "user");
    const firstChanged = !!firstUser && firstUser.kind === "user" && !!rawFirst && rawFirst.kind === "user" && firstUser.text !== rawFirst.text;
    const title = firstChanged && firstUser.kind === "user" ? titleFrom(firstUser.text) : scrubStored(s.title);
    if (title !== s.title || JSON.stringify(items) !== JSON.stringify(s.items)) changed = true;
    return { ...s, title, items };
  });
  if (changed) saveSessions(clean);
  return clean;
}

/** Minara-style workspace in 4lpha colours: sidebar with navigation and sessions, chat in the main pane. */
export function SigmaWorkspace({ initialQuestion = "", openStrategy, openChat }: { initialQuestion?: string; openStrategy?: { id: string; version: number }; /** A chat of this browser to go on with. */ openChat?: string }) {
  // False on the server and during hydration, true after: stored chats render only in the browser,
  // so the server render and the hydrating render match.
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [sessions, setSessions] = useState<StoredSession<Item>[]>(() => (typeof window === "undefined" ? [] : loadScrubbedSessions()));
  // A strategy that was worked on in this browser goes on in its chat.
  const [activeId, setActiveId] = useState<string>(() => (openChat && sessions.some((s) => s.id === openChat) ? openChat : openStrategy ? sessions.find((s) => cardsIn(s.items).some((d) => d.saved?.strategy === openStrategy.id))?.id ?? newId() : newId()));
  /** The strategy to bring on screen, in the chat it was asked for. */
  const [opening, setOpening] = useState<{ id: string; version: number | null; turn: number; chat: string } | null>(() => (openStrategy ? { ...openStrategy, turn: 0, chat: activeId } : null));
  const [first] = useState(activeId), [navOpen, setNavOpen] = useState(false);
  /** Where the panel of a strategy stands, next to the chat. */
  const [slot, setSlot] = useState<HTMLElement | null>(null);

  const active = sessions.find((s) => s.id === activeId), cards = active ? cardsIn(active.items) : [];

  const onItems = useCallback(
    (items: Item[]) => {
      if (items.length === 0) return;
      setSessions((list) => {
        const prev = list.find((s) => s.id === activeId);
        const firstUser = items.find((x) => x.kind === "user");
        const title = prev?.title ?? (firstUser && firstUser.kind === "user" ? titleFrom(firstUser.text) : "New chat");
        const next = upsertSession(list, { id: activeId, title, updatedAt: Date.now(), items });
        saveSessions(next);
        return next;
      });
    },
    [activeId],
  );

  const openSession = (id: string) => {
    setActiveId(id);
    setNavOpen(false);
  };
  const openEntry = (s: StrategyEntry) => {
    const chat = s.chat ?? newId();
    // In its own chat it stands as it was left there, also with a change that is not saved yet.
    if (s.saved) setOpening((x) => ({ id: s.saved!.id, version: s.chat ? null : s.saved!.version, turn: (x?.turn ?? 0) + 1, chat }));
    openSession(chat);
  };
  const newChat = () => {
    setActiveId(newId());
    setNavOpen(false);
  };
  const deleteSession = (id: string) => {
    setSessions((list) => {
      const next = removeSession(list, id);
      saveSessions(next);
      return next;
    });
    if (id === activeId) setActiveId(newId());
  };

  return (
    <div className={`sw${navOpen ? " sw--nav" : ""}`}>
      <SigmaSidebar
        ready={ready} active={activeId} onClose={() => setNavOpen(false)}
        chats={sessions.map((x) => ({ id: x.id, title: x.title, updatedAt: x.updatedAt, cards: cardsIn(x.items) }))}
        onNew={newChat} onChat={openSession} onStrategy={openEntry} onDelete={deleteSession}
      />

      <button type="button" className="sw-scrim" aria-label="Close menu" onClick={() => setNavOpen(false)} />

      <main className="sw-main">
        <header className="sw-bar">
          <button type="button" className="sw-iconbtn sw-bar__menu" aria-label="Open menu" onClick={() => setNavOpen(true)}>
            <Icon name="activity" size={16} />
          </button>
          <span className="sw-bar__title">
            <Icon name="spark" size={14} />
            {(ready && (cards.at(-1)?.name ?? active?.title)) || "New chat"}
          </span>
          <span className="sw-bar__spacer" />
          <button type="button" className="sw-bar__new" onClick={newChat}>
            <Icon name="plus" size={14} />
            New chat
          </button>
        </header>
        <div className="sw-split">
          {ready && (
            <Copilot
              key={activeId}
              sessionId={activeId}
              surface="full"
              initialItems={active?.items ?? []}
              // Typed for a strategy that is opened here, it also goes into the chat that has it already.
              initialQuestion={active && !(openStrategy && activeId === first) ? "" : initialQuestion}
              {...(opening && opening.chat === activeId ? { openStrategy: opening, onOpened: () => setOpening(null) } : {})}
              panelSlot={slot}
              onItems={onItems}
            />
          )}
          <div className="sw-panel" ref={setSlot} />
        </div>
      </main>
    </div>
  );
}
