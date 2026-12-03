"use client";

import { useState } from "react";
import { Button } from "@/components/ds/Button";
import { Icon } from "@/components/ds/Icon";
import { PermissionItem } from "@/components/ds/PermissionItem";
import type { AgentCardEvent } from "@/lib/types";

/**
 * An agent the copilot suggests. "Set up" continues the conversation (market, preset, amount) and ends in a
 * validated deposit ticket; nothing is signed from this card.
 */
export function AgentSuggestCard({ card, disabled, onSetUp }: { card: AgentCardEvent; disabled?: boolean; onSetUp: (market: string) => void }) {
  const [market, setMarket] = useState(card.market);
  return (
    <div className="ac">
      <div className="ac__head">
        <span className="sc__glyph">
          <Icon name="yield" size={16} />
        </span>
        <div className="ac__id">
          <div className="sc__name">{card.name}</div>
          <div className="ac__tag">{card.tagline}</div>
        </div>
        <span className="fl-status fl-status--live ac__venue">
          <span className="fl-status__dot" />
          Phoenix
        </span>
      </div>

      <div className="ac__section">
        <span className="fl-eyebrow">Market</span>
        <div className="fl-seg ac__seg" role="radiogroup" aria-label="Market">
          {card.markets.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={m === market} className={`ac__segbtn${m === market ? " ac__segbtn--on" : ""}`} onClick={() => setMarket(m)}>
              {m}
            </button>
          ))}
        </div>
      </div>

      <dl className="ac__facts">
        {card.facts.map((f) => (
          <div key={f.label} className="ac__fact">
            <dt>{f.label}</dt>
            <dd className="fl-num">{f.value}</dd>
          </div>
        ))}
      </dl>

      {card.permissions.length > 0 && (
        <div className="ac__section">
          <span className="fl-eyebrow">What it may do</span>
          <div>
            {card.permissions.map((p) => (
              <PermissionItem key={p.text} kind={p.kind}>
                {p.text}
              </PermissionItem>
            ))}
          </div>
        </div>
      )}

      <div className="sc__foot">
        <Button variant="secondary" block disabled={disabled} onClick={() => onSetUp(market)} iconRight={<Icon name="arrow-right" size={15} />}>
          Set up on {market}
        </Button>
        <p className="sc__note">Next: choose a preset and an amount. You review and sign before anything moves.</p>
      </div>
    </div>
  );
}
