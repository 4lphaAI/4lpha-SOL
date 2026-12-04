"use client";

import { Button } from "@/components/ds/Button";
import { Icon } from "@/components/ds/Icon";
import type { CopilotAction, NextStepsEvent } from "@/lib/types";

/** Follow-up buttons after an answer. Labels and messages come from code, never from the model. */
export function NextSteps({ card, disabled, onAction }: { card: NextStepsEvent; disabled?: boolean; onAction: (a: CopilotAction) => void }) {
  return (
    <div className="ns">
      <span className="fl-eyebrow">{card.title}</span>
      <div className="ns__actions">
        {card.actions.map((a) => (
          <Button
            key={a.id}
            variant={a.primary ? "primary" : "secondary"}
            disabled={disabled}
            onClick={() => onAction(a)}
            iconRight={<Icon name="arrow-right" size={14} />}
          >
            {a.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
