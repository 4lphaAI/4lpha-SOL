"use client";
// Simulate and Save changes on a strategy card (docs/specs/strategy-builder.md section 19). Ids go out, the card comes back.
import { useEffect, useRef, useState } from "react";
import type { SimSummary } from "@4lpha/strategy-engine";
import { useDemo } from "@/lib/demo/client";
import type { LabCardData } from "@/lib/lab/state";
import { useWallet } from "@/lib/wallet/WalletProvider";
import { PrivateSwitch, whoSees } from "./PrivateSwitch";
import { CHANGED, simRequest } from "./simRequest";
import { WalletGate, type Stop } from "./WalletGate";
import s from "./LabCard.module.css";

export type KeepAction = "save" | "simulate";
/** What is known of the simulation a card points at. `gone`: deleted, or not this wallet's. */
export type RunState = "unknown" | "running" | "ended" | "gone";

/** The card was kept by another wallet than the one that is connected. */
export const isForeign = (saved: LabCardData["saved"] | undefined, wallet: string | null, demo: boolean): boolean => Boolean(saved) && (demo || (wallet !== null && wallet.slice(-6) !== saved!.by));

type LineProps = {
  readonly data: LabCardData; readonly run: RunState; readonly working: KeepAction | null; readonly disabled: boolean; readonly foreign: boolean; readonly onGo: (a: KeepAction) => void;
  /** Where there is a Community list. */
  readonly onHide?: (on: boolean) => void;
  /** The strategy has newer rules than this card. */
  readonly older?: boolean;
  /** Saving this change puts the strategy on the Community list for the first time: until now its rules were not its own. */
  readonly appears?: boolean;
};
/** What the bar says; the buttons follow from it. */
export function KeepLine({ data, run, working, disabled, foreign, onGo, onHide, older = false, appears = false }: LineProps) {
  // One that has ended is over: the same rules begin a new strategy.
  const saved = foreign || run === "gone" || run === "ended" ? null : data.saved, sim = saved?.run ?? null, changed = sim !== null && saved!.version !== data.version, off = disabled || working !== null, href = sim && `/sim/${saved!.strategy ?? sim.id}`;
  if (!sim) return (
    <div className={s.keep}>
      <button type="button" className="fl-btn fl-btn--primary fl-btn--sm" disabled={off} onClick={() => onGo("simulate")}>{working ? "Starting…" : "Simulate"}</button>
      {onHide && <PrivateSwitch on={data.hide === true} disabled={off} onChange={onHide} />}
      <span className={s.quiet}>{run === "ended" && !foreign ? "Its last simulation has ended, so this is a new strategy. " : ""}It runs from now on, at live prices, with 1,000 virtual USDC.{onHide ? ` ${whoSees(data.hide === true, data.same)}` : ""}</span>
    </div>
  );
  if (older) return <div className={s.keep}><a className="fl-btn fl-btn--sm fl-btn--primary" href={href!}>Open simulation</a><span className={s.quiet}>It runs by newer rules than these.</span></div>;
  return (
    <div className={s.keep}>
      {changed && <button type="button" className="fl-btn fl-btn--primary fl-btn--sm" disabled={off} onClick={() => onGo("save")}>{working ? "Saving…" : "Save changes"}</button>}
      <a className={`fl-btn fl-btn--sm ${changed ? "fl-btn--secondary" : "fl-btn--primary"}`} href={href!}>Open simulation</a>
      <span className={s.quiet}>{changed && "Its simulation goes on with the same account. Open positions keep the exit they were opened with."}{changed && appears ? " With this change everyone can see and copy it in 4lphaSim: turn on Private on its page first if nobody should." : ""}{changed || run !== "running" ? "" : "It runs on virtual USDC at live prices, also when this page is closed."}</span>
    </div>
  );
}

type Props = {
  readonly sessionId: string;
  readonly data: LabCardData;
  readonly disabled: boolean;
  /** This chat is in the list of the chat page, so that it can be opened again after Demo Mode. */
  readonly listed: boolean;
  readonly onWorking: (on: boolean) => void;
  readonly onCard: (card: LabCardData) => void;
  /** The button was pressed on the card in the chat; `onStarted` takes that back, so that it happens once. */
  readonly start?: boolean;
  readonly onStarted?: () => void;
} & Pick<LineProps, "onHide" | "older" | "appears">;
export function KeepBar({ sessionId, data, disabled, listed, onWorking, onCard, onHide, older, appears, start = false, onStarted }: Props) {
  const { address } = useWallet(), demo = useDemo().status !== "off", wallet = demo ? null : address;
  const [working, setWorking] = useState<KeepAction | null>(null), [stop, setStop] = useState<{ at: Stop; action: KeepAction } | null>(null), [error, setError] = useState<{ version: number; text: string } | null>(null);
  const [seen, setSeen] = useState<{ id: string; state: RunState } | null>(null);
  const foreign = isForeign(data.saved, wallet, demo), runId = foreign ? undefined : data.saved?.run?.id;
  const state = runId && seen?.id === runId ? seen.state : "unknown", lives = Boolean(runId) && state !== "ended" && state !== "gone";
  // A card may be older than what happened to its simulation.
  useEffect(() => {
    if (!runId || !wallet) return;
    let alive = true;
    void simRequest<SimSummary>(`/api/lab/runs/${runId}`, { wallet }).then((x) => { if (alive && (x.code === undefined || x.code === "not_found")) setSeen({ id: runId, state: x.data ? x.data.status : "gone" }); });
    return () => { alive = false; };
  }, [runId, wallet]);
  const go = async (action: KeepAction) => {
    if (working) return;
    if (!wallet && !demo) { setStop({ at: "sign_in", action }); return; }
    setWorking(action); onWorking(true); setError(null);
    const got = await simRequest<{ card: LabCardData; problem?: string }>(action === "save" ? "/api/lab/strategies" : "/api/lab/runs", { body: { sessionId, card: data.id, version: data.version, ...(data.list ? { list: data.list } : {}), ...(onHide && !lives ? { private: data.hide === true } : {}) }, wallet });
    setWorking(null); onWorking(false);
    if (got.code === undefined) {
      setStop(null);
      if (got.data.problem) setError({ version: got.data.card.version, text: got.data.problem });
      onCard(got.data.card);
    } else if (got.code === "sign_in" || got.code === "demo") setStop({ at: got.code, action });
    else { setError({ version: data.version, text: got.message }); if (got.code === "changed") window.dispatchEvent(new Event(CHANGED)); }
  };
  const begun = useRef(false), now = useRef({ go, onStarted });
  useEffect(() => { now.current = { go, onStarted }; });
  useEffect(() => {
    if (!start) { begun.current = false; return; }
    if (begun.current) return;
    begun.current = true; now.current.onStarted?.(); void now.current.go(lives && data.saved!.version !== data.version ? "save" : "simulate");
  }, [start, lives, data.saved, data.version]);
  if (data.locked) return null;
  return (
    <section className={s.keepBar} aria-label="4lphaSim">
      <KeepLine data={data} run={state} working={working} disabled={disabled} foreign={foreign} onGo={(a) => void go(a)} onHide={onHide} older={older} appears={appears} />
      {stop && <WalletGate stop={stop.at} why={stop.action === "save" ? "to save this strategy" : "to simulate this strategy"} onSignedIn={() => void go(stop.action)} {...(listed ? { next: `/chat?chat=${sessionId}` } : {})} />}
      {error && error.version === data.version && <p className={s.error} role="alert">{error.text}</p>}
    </section>
  );
}
