"use client";

import { Button } from "@/components/ds/Button";
import { Icon } from "@/components/ds/Icon";
import type { CopilotAction, SignalCardEvent } from "@/lib/types";

const STATUS: Record<SignalCardEvent["state"], { cls: string; text: string }> = {
  met: { cls: "fl-status--live", text: "Signal on" },
  not_met: { cls: "fl-status--paused", text: "Signal off" },
  unknown: { cls: "fl-status--paused", text: "Unknown" },
  up: { cls: "fl-status--live", text: "Uptrend" },
  down: { cls: "fl-status--danger", text: "Downtrend" },
  range: { cls: "fl-status--paused", text: "Sideways" },
  unclear: { cls: "fl-status--paused", text: "Unclear" },
};

/** A strategy's entry rule checked by code. Not a price call; buttons continue the setup in the copilot. */
export function SignalCard({ card, disabled, onAction }: { card: SignalCardEvent; disabled?: boolean; onAction: (a: CopilotAction) => void }) {
  const st = STATUS[card.state];
  return (
    <div className={`sg sg--${card.state}`}>
      <div className="ac__head">
        <span className="sc__glyph">
          <Icon name="yield" size={16} />
        </span>
        <div className="ac__id">
          <span className="fl-eyebrow">{card.eyebrow ?? `${card.strategyName} signal`}</span>
          <div className="sc__name">{card.headline}</div>
        </div>
        <span className={`fl-status ${st.cls} ac__venue`}>
          <span className="fl-status__dot" />
          {st.text}
        </span>
      </div>
      <p className="sg__rule">{card.rule}</p>
      <dl className="ac__facts">
        {card.rows.map((r) => (
          <div key={r.label} className="ac__fact">
            <dt>{r.label}</dt>
            <dd className="fl-num">{r.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="hc__notes">
        {card.notes.map((n) => (
          <li key={n}>
            <Icon name="info" size={13} />
            <span>{n}</span>
          </li>
        ))}
      </ul>
      <div className="ns__actions sg__actions">
        {card.actions.map((a) => (
          <Button
            key={a.id}
            title={a.href ? "Opens Phoenix in a new tab" : undefined} variant={a.primary ? "primary" : "secondary"} disabled={disabled} onClick={() => onAction(a)} iconRight={<Icon name={a.href ? "external" : "arrow-right"} size={14} />}>
            {a.label}
          </Button>
        ))}
      </div>
      <p className="sc__note">Nothing moves until you sign, here or on Phoenix.</p>
    </div>
  );
}
