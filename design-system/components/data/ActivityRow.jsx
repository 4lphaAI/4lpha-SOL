import React from "react";
import { Icon } from "../icons/Icon.jsx";

/** One on-chain event. Feed variant for agent detail, timeline variant for a hired agent's run log. */
export function ActivityRow({ title, detail, time, icon = "activity", tone = "default", txHash, href, timeline, ...rest }) {
  return (
    <div className={`fl-activity${timeline ? " fl-activity--timeline" : ""}`} {...rest}>
      {timeline ? (
        <div className="fl-activity__rail"><span className={`fl-activity__node${tone !== "default" ? ` fl-activity__node--${tone}` : ""}`} /></div>
      ) : (
        <span className="fl-activity__icon" style={tone !== "default" ? { color: `var(--${tone})`, borderColor: "currentColor" } : undefined}>
          <Icon name={icon} size={14} />
        </span>
      )}
      <div style={{ minWidth: 0 }}>
        <div className="fl-activity__title">{title}</div>
        {detail && <div className="fl-activity__detail">{detail}</div>}
      </div>
      <div className="fl-activity__aside">
        <span>{time}</span>
        {txHash && (
          <a className="fl-activity__link" href={href || "#"} target="_blank" rel="noreferrer" title="View on BscScan">
            {txHash}<Icon name="external" size={12} />
          </a>
        )}
      </div>
    </div>
  );
}
