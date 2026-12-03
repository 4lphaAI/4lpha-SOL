import React from "react";

function path(values, w, h, pad) {
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const step = (w - pad * 2) / (values.length - 1 || 1);
  return values.map((v, i) => `${i ? "L" : "M"}${(pad + i * step).toFixed(1)} ${(pad + (1 - (v - min) / span) * (h - pad * 2)).toFixed(1)}`).join(" ");
}

/** Bordered chart container with an optional area sparkline and a degraded-data footer. */
export function ChartFrame({ title, value, valueTone = "flat", right, series, height = 160, axis, stale, color = "var(--chart-line)", children, ...rest }) {
  const w = 600, pad = 6;
  const line = series && series.length ? path(series, w, height, pad) : null;
  const tone = valueTone === "profit" ? "var(--profit)" : valueTone === "loss" ? "var(--loss)" : "var(--ink-1)";
  return (
    <div className="fl-chart" {...rest}>
      {(title || right) && (
        <div className="fl-chart__head">
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {title && <span className="fl-chart__title">{title}</span>}
            {value != null && <span className="fl-chart__value" style={{ color: tone }}>{value}</span>}
          </div>
          {right}
        </div>
      )}
      <div className="fl-chart__body">
        {children}
        {line && (
          <svg viewBox={`0 0 ${w} ${height}`} width="100%" height={height} preserveAspectRatio="none" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
            {[0.25, 0.5, 0.75].map((f) => (
              <line key={f} x1="0" x2={w} y1={height * f} y2={height * f} stroke="var(--chart-grid)" strokeWidth="1" />
            ))}
            <path d={`${line} L${w - pad} ${height - pad} L${pad} ${height - pad} Z`} fill="var(--chart-area)" stroke="none" />
            <path d={line} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        {axis && <div className="fl-chart__axis">{axis.map((a) => <span key={a}>{a}</span>)}</div>}
      </div>
      {stale && <div className="fl-chart__stale">{stale}</div>}
    </div>
  );
}
