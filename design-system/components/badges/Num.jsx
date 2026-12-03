import React from "react";

/** Every number a user might compare. Mono, tabular, signed, coloured by tone. */
export function Num({ value, tone = "auto", sign, size, style, className = "", ...rest }) {
  let resolved = tone;
  if (tone === "auto") {
    const s = String(value);
    resolved = s.trim().startsWith("-") ? "loss" : s.trim().startsWith("+") ? "profit" : "flat";
  }
  const showSign = sign && typeof value === "number" && value > 0;
  return (
    <span className={`fl-num fl-num--${resolved} ${className}`} style={{ fontSize: size, ...style }} {...rest}>
      {showSign ? "+" : ""}{value}
    </span>
  );
}
