import React from "react";
import { Num } from "../badges/Num.jsx";
import { StatusBadge } from "../badges/StatusBadge.jsx";
import { Icon } from "../icons/Icon.jsx";
import { category } from "../categories.js";

/** Dense bordered row — the My Agents dashboard list. Not a card. */
export function DenseRow({ name, categoryId, status = "live", statusLine, value, valueTone = "auto", valueSub, actions, warning, onClick, ...rest }) {
  const cat = category(categoryId);
  return (
    <div className={`fl-row${warning ? " fl-row--warning" : ""}`} onClick={onClick} {...rest}>
      <div className="fl-row__main">
        <StatusBadge status={warning ? "warning" : status} label="" aria-label={status} />
        <span style={{ color: cat.color, display: "flex" }}><Icon name={cat.icon} size={30} /></span>
        <div style={{ minWidth: 0 }}>
          <div className="fl-row__name">{name}</div>
          <div className="fl-row__sub">{statusLine}</div>
        </div>
      </div>
      <div>
        <div className="fl-row__num"><Num value={value} tone={valueTone} /></div>
        {valueSub && <div className="fl-row__num-sub">{valueSub}</div>}
      </div>
      <div className="fl-row__actions">{actions}</div>
    </div>
  );
}

/** Column header for a DenseRow list. */
export function DenseRowHeader({ columns = ["Agent", "PnL", ""] }) {
  return (
    <div className="fl-row__head">
      {columns.map((c, i) => (
        <span key={i} style={{ textAlign: i === 1 ? "right" : "left" }}>{c}</span>
      ))}
    </div>
  );
}
