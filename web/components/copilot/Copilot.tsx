"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ds/Button";
import { Icon } from "@/components/ds/Icon";
import { DRAFT_KEY, streamCopilot, type Handlers } from "@/lib/copilot/client";
import type { AgentCardEvent, CopilotAction, HistoryCardEvent, NextStepsEvent, QuestionEvent, SignalCardEvent, StrategyCardEvent } from "@/lib/types";
import { NextSteps } from "./NextSteps";
import { SignalCard } from "./SignalCard";
import { AgentSuggestCard } from "./AgentSuggestCard";
import { HistoryCard } from "./HistoryCard";
import { QuestionCard, type AnswerPayload } from "./QuestionCard";
import { RichText } from "./RichText";
import { StrategyCard } from "./StrategyCard";

type Item =
  | { id: string; kind: "user"; text: string }
  | { id: string; kind: "assistant"; text: string }
  | { id: string; kind: "status"; label: string; done: boolean }
  | { id: string; kind: "question"; q: QuestionEvent; answered?: string }
  | { id: string; kind: "card"; card: StrategyCardEvent }
  | { id: string; kind: "history"; card: HistoryCardEvent }
  | { id: string; kind: "agent"; card: AgentCardEvent }
  | { id: string; kind: "next"; card: NextStepsEvent }
  | { id: string; kind: "signal"; card: SignalCardEvent }
  | { id: string; kind: "disclaimer"; text: string }
  | { id: string; kind: "error"; text: string };

const SUGGESTIONS = [
  "How does Neutral Carry work?",
  "What has SOL funding paid in past years?",
  "Set up a Neutral Carry agent for me",
  "What can the agent do with my funds?",
];

// Random ids: a module counter restarts on hot reload and would collide with items already on screen.
const nextId = () => `i_${crypto.randomUUID()}`;

export function Copilot({ initialQuestion = "", sample = false }: { initialQuestion?: string; sample?: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [input, setInput] = useState(initialQuestion);
  const [busy, setBusy] = useState(false);
  const sessionRef = useRef<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const session = () => (sessionRef.current ??= crypto.randomUUID());

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [items]);

  const handlers = useCallback((): Handlers => {
    return {
      text: (t) => setItems((xs) => [...xs, { id: nextId(), kind: "assistant", text: t }]),
      toolStart: (label) => setItems((xs) => [...xs, { id: nextId(), kind: "status", label, done: false }]),
      toolResult: (label) =>
        setItems((xs) => {
          const i = xs.findLastIndex((x) => x.kind === "status" && x.label === label && !x.done);
          if (i < 0) return xs;
          const copy = xs.slice();
          copy[i] = { ...(copy[i] as Extract<Item, { kind: "status" }>), done: true };
          return copy;
        }),
      question: (q) => setItems((xs) => [...xs, { id: nextId(), kind: "question", q }]),
      card: (card) => setItems((xs) => [...xs, { id: nextId(), kind: "card", card }]),
      history: (card) => setItems((xs) => [...xs, { id: nextId(), kind: "history", card }]),
      agent: (card) => setItems((xs) => [...xs, { id: nextId(), kind: "agent", card }]),
      nextSteps: (card) => setItems((xs) => [...xs, { id: nextId(), kind: "next", card }]),
      signal: (card) => setItems((xs) => [...xs, { id: nextId(), kind: "signal", card }]),
      disclaimer: (text) => setItems((xs) => [...xs, { id: nextId(), kind: "disclaimer", text }]),
      error: (text) => setItems((xs) => [...xs, { id: nextId(), kind: "error", text }]),
    };
  }, []);

  const run = useCallback(
    async (path: string, body: unknown) => {
      setBusy(true);
      try {
        await streamCopilot(path, body, handlers());
      } catch {
        handlers().error("The connection dropped. Try again.");
      } finally {
        setBusy(false);
        inputRef.current?.focus();
      }
    },
    [handlers],
  );

  const send = useCallback(
    (text: string, select?: { strategyId: string; market: string }) => {
      const t = text.trim();
      if (!t || busy) return;
      setInput("");
      // Open questions are closed as skipped by the server when a new message arrives.
      setItems((xs) => [
        ...xs.map((x) => (x.kind === "question" && !x.answered ? { ...x, answered: "Skipped" } : x)),
        { id: nextId(), kind: "user", text: t },
      ]);
      void run("/api/copilot/turn", { sessionId: session(), text: t, select });
    },
    [busy, run],
  );


  const act = (a: CopilotAction) => {
    if (a.href?.startsWith("https://")) window.open(a.href, "_blank", "noopener,noreferrer");
    else if (a.href) router.push(a.href);
    else if (a.send) send(a.send.text, a.send.select);
  };

  const answer = (itemId: string, q: QuestionEvent, a: AnswerPayload) => {
    setItems((xs) => xs.map((x) => (x.id === itemId ? { ...x, answered: a.shown } : x)));
    void run("/api/copilot/answer", {
      sessionId: session(),
      questionId: q.questionId,
      optionIds: a.optionIds,
      otherText: a.otherText,
      skip: a.skip,
    });
  };

  const deploy = (card: StrategyCardEvent) => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ v: 1, normalized: card.normalized, savedAt: Date.now() }));
    } catch {
      // Storage blocked: the deploy page starts empty and the user fills it in.
    }
    router.push(`/deploy/${encodeURIComponent(card.normalized.strategyId)}`);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  };

  const empty = items.length === 0;

  return (
    <section className="cp" aria-label="Copilot">
      {sample && (
        <div className="cp__sample" role="note">
          <Icon name="info" size={13} />
          Demo mode: figures are sample data, not live Phoenix data.
        </div>
      )}
      <div className="cp__list" ref={listRef} aria-live="polite">
        {empty ? (
          <div className="cp__intro">
            <span className="cp__badge">
              <Icon name="spark" size={18} />
            </span>
            <h1 className="cp__title">Ask the 4lpha copilot</h1>
            <p className="cp__lede">
              It explains the agents, shows their history honestly and helps you set one up. You review and sign every step yourself.
            </p>
            <div className="cp__suggest">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="cp__chip" onClick={() => send(s)}>
                  {s}
                  <Icon name="arrow-right" size={14} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          items.map((it) => {
            switch (it.kind) {
              case "user":
                return (
                  <div key={it.id} className="cp__msg cp__msg--user">
                    {it.text}
                  </div>
                );
              case "assistant":
                return (
                  <div key={it.id} className="cp__msg cp__msg--bot">
                    <RichText text={it.text} />
                  </div>
                );
              case "status":
                return (
                  <div key={it.id} className={`cp__status${it.done ? " cp__status--done" : ""}`}>
                    <Icon name={it.done ? "success" : "refresh"} size={13} className={it.done ? undefined : "cp__spin"} />
                    {it.label}
                  </div>
                );
              case "question":
                return <QuestionCard key={it.id} q={it.q} answered={it.answered} disabled={busy} onAnswer={(a) => answer(it.id, it.q, a)} />;
              case "card":
                return <StrategyCard key={it.id} card={it.card} onDeploy={() => deploy(it.card)} />;
              case "history":
                return <HistoryCard key={it.id} card={it.card} />;
              case "agent":
                return (
                  <AgentSuggestCard
                    key={it.id}
                    card={it.card}
                    disabled={busy}
                    onSetUp={(market) => send(`Set up ${it.card.name} on ${market}`, { strategyId: it.card.strategyId, market })}
                  />
                );
              case "next":
                return <NextSteps key={it.id} card={it.card} disabled={busy} onAction={act} />;
              case "signal":
                return <SignalCard key={it.id} card={it.card} disabled={busy} onAction={act} />;
              case "disclaimer":
                return (
                  <p key={it.id} className="cp__disclaimer">
                    {it.text}
                  </p>
                );
              case "error":
                return (
                  <div key={it.id} className="cp__error" role="alert">
                    <Icon name="warning" size={14} />
                    {it.text}
                  </div>
                );
            }
          })
        )}
        {busy && (
          <div className="cp__typing" aria-label="Copilot is thinking">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>

      <form className="cp__composer" onSubmit={onSubmit}>
        <textarea
          ref={inputRef}
          className="cp__input"
          rows={1}
          value={input}
          maxLength={2000}
          placeholder="Ask about an agent, funding or your account"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          aria-label="Message"
        />
        <Button type="submit" variant="secondary" disabled={busy || !input.trim()} aria-label="Send" icon={<Icon name="arrow-right" size={15} />} />
      </form>
      <p className="cp__fine">Not financial advice. Never paste a seed phrase or private key. The copilot cannot sign, deposit or trade.</p>
    </section>
  );
}
