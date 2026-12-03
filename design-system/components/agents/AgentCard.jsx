import React from "react";
import { Icon } from "../icons/Icon.jsx";
import { Num } from "../badges/Num.jsx";
import { TierBadge } from "../badges/TierBadge.jsx";
import { Button } from "../primitives/Button.jsx";
import { category } from "../categories.js";
import { PROTOCOL_LOGOS } from "../protocolLogos.js";

const PROTOCOL_NAMES = { "PancakeSwap v3": "PancakeSwap", bstocks: "bStocks", ondo: "Ondo", uniswap: "Uniswap", fourmeme: "Four.meme", flapsh: "Flap.sh" };

/**
 * The marketplace hero component. Answers three questions in one glance:
 * what is this agent, is it good, what does it cost.
 */
export function AgentCard({
  name, categoryId, tagline, protocol, venues, relatedProtocols, status = "live", tier = "verified",
  metricLabel, metricValue, metricTone = "auto", hiredCount, price, priceUnit = "per month",
  onHire, onOpen, disabled, custody,
  id, pair, dailyCap, statusLine, series, metrics, activity, value, valueSub, valueTone, warning,
  ...rest
}) {
  const cat = category(categoryId);
  return (
    <article className="fl-card" {...rest}>
      <div className="fl-card__head">
        <div style={{ display: "flex", gap: "var(--space-5)", minWidth: 0 }}>
          <span className="fl-card__glyph" style={{ color: cat.color, borderColor: cat.color, background: cat.tint, width: 37, height: 37 }}>
            <Icon name={cat.icon} size={22} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div className="fl-card__name">{name}</div>
            <div className="fl-cat" style={{ marginTop: 3 }}>{cat.label}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "var(--space-3)" }}>
          <TierBadge tier="verified" />
        </div>
      </div>

      <p className="fl-card__tagline">{tagline}</p>

      <div className="fl-card__spec">
        <span className="fl-card__spec-group">
          {[protocol, ...(venues || []), ...(relatedProtocols || [])].filter(Boolean).map((v) => (
            PROTOCOL_LOGOS[v]
              ? <img key={v} src={PROTOCOL_LOGOS[v]} alt={PROTOCOL_NAMES[v] || v} title={PROTOCOL_NAMES[v] || v} className="fl-card__spec-logo" />
              : <span key={v} className="fl-card__spec-item">{v}</span>
          ))}
        </span>
        <span className="fl-card__spec-divider" aria-hidden="true"></span>
        <span className="fl-card__spec-group">
          {(custody ? [].concat(custody) : ["altana"]).map((c) => c === "agentic-wallet"
            ? <img key={c} src="../../assets/protocols/binance-agentic-wallet.png" alt="Agentic Wallet" title="Agentic Wallet" className="fl-card__spec-wordmark" />
            : <span key={c} className="fl-card__spec-item"><img src="../../assets/protocols/altana.png" alt="" className="fl-card__spec-logo fl-card__spec-logo--square" />Altana</span>)}
        </span>
      </div>

      <div className="fl-card__foot">
        <div className="fl-card__price">
          <span className="fl-card__price-value fl-card__price-value--zero"><span className="fl-zerofee"><span className="fl-zerofee__ring"></span><span className="fl-zerofee__text">0 Fees</span></span></span>
          <span className="fl-card__price-unit">this month</span>
        </div>
        <Button variant="primary" size="sm" onClick={onHire} disabled={disabled}>Hire Now</Button>
      </div>
    </article>
  );
}
