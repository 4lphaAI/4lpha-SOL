import React from "react";
import { Num } from "../badges/Num.jsx";

/** Summary number with an uppercase mono label. Used in rows of 3–4. */
export function MetricTile({ label, value, tone = "flat", delta, deltaTone = "auto", note, icon, size = "md", plain, ...rest }) {
  const cls = ["fl-metric", plain ? "fl-metric--plain" : "", size === "sm" ? "fl-metric--sm" : ""].filter(Boolean).join(" ");
  return (
    <div className={cls} {...rest}>
      <span className="fl-metric__label">{icon}{label}</span>
      <span className="fl-metric__value"><Num value={value} tone={tone} /></span>
      {(delta || note) && (
        <span className="fl-metric__foot">
          {delta && <Num value={delta} tone={deltaTone} />}
          {note}
        </span>
      )}
    </div>
  );
}
