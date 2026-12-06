"use client";

import { useState } from "react";
import { Copilot } from "./Copilot";

/**
 * Chat mode in the trade screen's AI Copilot tab: the copilot itself, ready to type in, no extra step.
 * Orders typed here become drafts with code-computed numbers (ruling 11); nothing is placed from chat
 * text unless the user turned full access on (and then within the paper or live caps).
 */
export default function TradeChat({ market }: { market: string }) {
  const [sessionId] = useState(() => crypto.randomUUID());
  const mk = /^[A-Z0-9]{1,12}$/.test(market) ? market : "SOL";
  return (
    <div className="sw--compact trade-chat">
      <Copilot
        sessionId={sessionId}
        minimalHome
        suggestions={[`Analyze ${mk} now`, `Is ${mk} funding paying shorts?`, "How do I type an order here?"]}
        placeholder={`Ask about ${mk}, or type an order: long $100 ${mk} with 10% stop loss`}
      />
    </div>
  );
}
