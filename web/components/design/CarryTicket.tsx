"use client";
// The Arbitrage screen's Manual form, in the Trade ticket's layout and classes, as the Grid screen's (GridTicket):
// the available line with the deposit popup, the investment and its slider, the safety level (each with the rise its
// buffer covers, from the plane), and information lines. Validation, the Phoenix sign-in, the review, signing and the
// estimate table come from CarryDeployPanel. No entry spread: the agent enters on the funding rule, not on the spread.
import "../manual/manual.css";
import "../manual/ticket-design.css";
import "./grid-ticket.css";
import { TicketInput, TicketRange } from "../manual/TicketControls";
import { CarryDeployPanel } from "../../lib/agent/CarryAgent";
import type { CarryDraftInput } from "../../lib/agent/types";
import { GridFunding, gridFundingAction, openDeposit } from "./GridTicket";

export interface CarryLevelView {
  readonly id: string;
  readonly label: string;
  /** "20%" */
  readonly buffer: string;
  /** "+25%", from the plane's bufferCoversRise; "--" until it answers. */
  readonly cover: string;
}

export interface CarryTicketView {
  readonly available: string;
  readonly depositHref: string;
  readonly amount: string;
  readonly pct: number;
  readonly sliderDisabled: boolean;
  readonly amtHint: string;
  readonly minText: string;
  readonly maxText: string;
  readonly levels: readonly CarryLevelView[];
  readonly level: string;
  readonly spreadNow: string;
  readonly fundingNow: string | null;
  readonly rows: readonly (readonly [string, string])[];
  readonly draft: CarryDraftInput | null;
  readonly deployHint: string | null;
  setAmount(v: string): void;
  setPct(v: number): void;
  setLevel(id: string): void;
  onStatus(s: { phoenixMicro: string | null; minimumMicro: string | null }): void;
}

export default function CarryTicket({ t }: { t: CarryTicketView }) {
  const fields = (
    <fieldset className="ticket-fields" aria-label="Arbitrage settings">
      <div className="ticket-controls grid-controls">
        <div className="design-available">
          <span>Available</span>
          <strong>{t.available} <small>USDC</small></strong>
          <button type="button" aria-label="Deposit USDC" title="Deposit USDC" onClick={() => openDeposit(t.depositHref)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" />
            </svg>
          </button>
        </div>
        <div className="design-margin">
          <TicketInput label="Investment" accessibleLabel="Investment (USDC)" value={t.amount} onChange={t.setAmount}><small>USDC</small></TicketInput>
          <div className="design-hint"><span>{t.minText}</span><span>{t.maxText}</span></div>
        </div>
        <TicketRange label="Share of available USDC" value={t.pct} min={0} max={100} ticks={[0, 25, 50, 75, 100]} suffix="%"
          disabled={t.sliderDisabled} onChange={t.setPct} />
        {t.amtHint ? <small className="grid-error" role="alert">{t.amtHint}</small> : null}
        <div className="design-options">
          <span className="ticket-option">Safety level</span>
          <div role="radiogroup" aria-label="Safety level" className="carry-levels" style={{ gridTemplateColumns: "repeat(" + t.levels.length + ", 1fr)" }}>
            {t.levels.map((l) => (
              <button key={l.id} type="button" role="radio" aria-checked={l.id === t.level} className="carry-level" onClick={() => t.setLevel(l.id)}
                title={l.buffer + " of the amount stays in USDC. It covers a price rise of about " + l.cover + " before the agent must act."}>
                <span>{l.label}</span>
                <small>{l.buffer} · covers {l.cover}</small>
              </button>
            ))}
          </div>
          <small className="carry-note">Locked while the agent runs. To change it, stop and hire again.</small>
        </div>
        <div className="carry-info"><span>Spread now, perp vs spot</span><strong>{t.spreadNow}</strong></div>
        <small className="carry-note">For information only: the agent enters on the funding rule, not on the spread. The swap and the short land one after the other, so the spread you get differs.</small>
        <div className="carry-info"><span>Leverage</span><strong>None, the short matches the spot</strong></div>
      </div>
    </fieldset>
  );
  return (
    <GridFunding>
      <CarryDeployPanel draft={t.draft} formHint={t.deployHint} formHintShown={!!t.deployHint && t.deployHint === t.amtHint}
        rows={t.rows} fields={fields} onStatus={t.onStatus} depositHref={t.depositHref} accountAction={gridFundingAction} fundingNow={t.fundingNow} />
    </GridFunding>
  );
}
