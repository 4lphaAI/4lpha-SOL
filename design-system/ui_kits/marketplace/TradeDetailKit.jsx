/* Shared shell pieces for the two trade agent detail screens (AI Trade, Schedule buy).
   Mirrors the live app: hero + metrics + tabs + fl-trade-table sections. */
(function () {
const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
const D = (name) => (p) => { const C = NS()[name]; return C ? React.createElement(C, p) : null; };
const Icon = D("Icon"), Button = D("Button"), Num = D("Num"), StatusBadge = D("StatusBadge"), MetricTile = D("MetricTile"), SegmentedToggle = D("SegmentedToggle");

const mono = { font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", letterSpacing: "0.04em" };
const kicker = { font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", letterSpacing: "0.08em", textTransform: "uppercase" };
const card = { border: "1px solid var(--border-card)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", overflow: "hidden" };
const inputStyle = { width: "100%", height: 34, padding: "0 10px", borderRadius: "var(--radius-sm)", border: "1px solid var(--line-2, var(--line-1))", background: "var(--surface-sunken)", color: "var(--ink-1)", font: "var(--weight-regular) var(--text-sm)/1 var(--font-mono)" };

function Chip({ children, tone }) {
  const color = tone === "warn" ? "var(--warn)" : "var(--text-subtle)";
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 22, padding: "0 8px", borderRadius: 999, border: "1px solid " + (tone === "warn" ? "var(--warn)" : "var(--line-2, var(--line-1))"), ...mono, color }}>{children}</span>;
}

function Panel({ title, right, children, style }) {
  return (
    <section style={{ ...card, ...style }}>
      {(title || right) && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--line-1)" }}>
          {title ? <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{title}</span> : null}
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>{right}</span>
        </div>
      )}
      {children}
    </section>
  );
}

function Stepper({ value, suffix, onChange, min = 0, max = 1e9, step = 1 }) {
  const apply = (next) => onChange(Math.max(min, Math.min(max, Math.round(next / step) * step)));
  const btn = { width: 30, height: 32, display: "grid", placeItems: "center", border: "1px solid var(--line-2, var(--line-1))", background: "var(--raised-2, var(--surface-sunken))", color: "var(--ink-1)", cursor: "pointer", font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)" };
  return (
    <div style={{ display: "flex", alignItems: "center", borderRadius: "var(--radius-sm)", overflow: "hidden", border: "1px solid var(--line-2, var(--line-1))", background: "var(--surface-sunken)", height: 34 }}>
      <button type="button" onClick={() => apply(value - step)} style={{ ...btn, border: "none", borderRight: "1px solid var(--line-1)" }}>−</button>
      <input aria-label={suffix} type="number" value={value} min={min} max={max} step={step} onChange={(e) => apply(Number(e.target.value))}
        style={{ flex: 1, minWidth: 0, border: "none", background: "transparent", color: "var(--ink-1)", textAlign: "right", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", padding: "0 6px" }} />
      <span style={{ ...mono, padding: "0 8px" }}>{suffix}</span>
      <button type="button" onClick={() => apply(value + step)} style={{ ...btn, border: "none", borderLeft: "1px solid var(--line-1)" }}>+</button>
    </div>
  );
}

/** One labelled control in an edit grid: label row, control, optional small note. */
function Field({ label, note, children, check, checked, onCheck }) {
  return (
    <label style={{ display: "grid", gap: 8, alignContent: "start" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 8, font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>
        {check ? <input type="checkbox" checked={checked} onChange={(e) => onCheck(e.target.checked)} style={{ accentColor: "var(--brand)", width: 14, height: 14 }} /> : null}
        {label}
      </span>
      {children}
      {note ? <small style={{ ...mono, lineHeight: 1.45, letterSpacing: 0 }}>{note}</small> : null}
    </label>
  );
}

function EditGrid({ cols = 3, children, style }) {
  return <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gap: 18, ...style }}>{children}</div>;
}

function Select({ value, onChange, options }) {
  return (
    <span style={{ position: "relative", display: "block" }}>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={{ ...inputStyle, appearance: "none", paddingRight: 30, font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)" }}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <span style={{ position: "absolute", right: 9, top: 9, pointerEvents: "none", color: "var(--text-subtle)" }}><Icon name="chevron-down" size={15} /></span>
    </span>
  );
}

function Amount({ value, onChange, unit, readOnly }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 0, border: "1px solid var(--line-2, var(--line-1))", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", height: 34, overflow: "hidden" }}>
      <input inputMode="decimal" value={value} readOnly={readOnly} onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        style={{ ...inputStyle, border: "none", background: "transparent", opacity: readOnly ? 0.7 : 1 }} />
      <span style={{ ...mono, padding: "0 10px", borderLeft: "1px solid var(--line-1)", lineHeight: "32px" }}>{unit}</span>
    </span>
  );
}

function EditFooter({ onCancel }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 6 }}>
      <Button variant="primary">Save</Button>
      <Button variant="ghost" onClick={onCancel}>Cancel</Button>
      <span style={{ ...mono, marginLeft: 4 }}>CHANGES APPLY TO THE LIVE AGENT IMMEDIATELY.</span>
    </div>
  );
}

/** Agent detail hero: glyph, name, status, session + gas chips, owner actions. */
function Hero({ name, glyph, color, tint, status, statusLabel, session, gas, editing, onEdit, extraAction, sub }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 24, flexWrap: "wrap", margin: "16px 0 10px" }}>
      <div style={{ display: "flex", gap: 16 }}>
        <span className="fl-card__glyph" style={{ width: 44, height: 44, color, borderColor: color, background: tint }}><Icon name={glyph} size={22} /></span>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, rowGap: 8, flexWrap: "wrap", lineHeight: 1.1 }}>
            <h1 style={{ font: "var(--type-page-title)", lineHeight: 1.15, margin: 0 }}>{name}</h1>
            <StatusBadge status={status} pill label={statusLabel} />
            {session ? <Chip>{session}</Chip> : null}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, rowGap: 8, flexWrap: "wrap" }}>
            {gas ? <Chip tone="warn"><i style={{ width: 6, height: 6, borderRadius: 999, background: "var(--warn)" }} />{gas}</Chip> : null}
            {sub ? <span style={mono}>{sub}</span> : null}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {extraAction}
        <Button variant={editing ? "primary" : "secondary"} icon={<Icon name="settings" size={15} />} onClick={onEdit}>{editing ? "Editing" : "Edit"}</Button>
        <Button variant="secondary" icon={<Icon name="pause" size={15} />}>Pause</Button>
        <Button variant="danger" icon={<Icon name="revoke" size={15} />}>Remove</Button>
      </div>
    </div>
  );
}

const YELLOW = "var(--cat-yield)";

/** Expandable position chart: P&L curve with TP / stop guides and entry marks. */
function PositionChart({ curve, marks = [], stop = 0, max = 100, min = -32 }) {
  const w = 720, h = 170;
  const x = (i) => (i / (curve.length - 1)) * w;
  const y = (v) => h - ((v - min) / (max - min)) * h;
  const d = curve.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: "100%", height: 180, display: "block" }}>
      <line x1="0" x2={w} y1={y(stop)} y2={y(stop)} stroke={stop === 0 ? "var(--line-3)" : "var(--loss)"} strokeWidth="1" strokeDasharray={stop === 0 ? undefined : "4 4"} opacity={stop === 0 ? 1 : 0.4} />
      <path d={d} fill="none" stroke="var(--brand)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      {marks.map((m) => <circle key={m.i} cx={x(m.i)} cy={y(curve[m.i])} r="4" fill={m.kind === "entry" ? "var(--ink-2)" : YELLOW} stroke="var(--surface-card)" strokeWidth="1.5" />)}
    </svg>
  );
}

function ExpandedChart({ title, pct, tone, curve, marks, stop, foot, showTp, min = -32, max = 100 }) {
  return (
    <div style={{ padding: "16px 20px 18px", borderBottom: "1px solid var(--line-1)", background: "var(--surface-sunken)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10, flexWrap: "wrap" }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{title}</span>
        <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 999, background: "var(--ink-2)" }} />ENTRY</span>
        {showTp ? <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 999, background: YELLOW }} />TP FILL</span> : null}
        <span style={{ marginLeft: "auto", font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)", color: tone === "loss" ? "var(--loss)" : "var(--profit)" }}>{pct}</span>
      </div>
      <PositionChart curve={curve} marks={marks} stop={stop} min={min} max={max} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, ...mono }}>
        {foot.map((f, i) => <span key={i}>{f}</span>)}
      </div>
    </div>
  );
}

/** Run log: filter row, scrollable cycle cards that open into stage events. */
function RunFeed({ runs, filters = ["All cycles", "Succeeded", "Failed", "Trades", "LLM decisions"] }) {
  const [filter, setFilter] = React.useState(filters[0]);
  const [open, setOpen] = React.useState(runs[0] ? runs[0].id : null);
  return (
    <div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", padding: "12px 16px", borderBottom: "1px solid var(--line-1)" }}>
        {filters.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
            style={{ height: 26, padding: "0 10px", borderRadius: 999, cursor: "pointer", ...mono, letterSpacing: "0.05em", textTransform: "uppercase",
              border: "1px solid " + (filter === f ? "var(--brand)" : "var(--line-2, var(--line-1))"), background: filter === f ? "var(--brand-tint, transparent)" : "transparent", color: filter === f ? "var(--ink-1)" : "var(--text-subtle)" }}>{f}</button>
        ))}
      </div>
      <div>
        {runs.map((r) => (
          <div key={r.id} style={{ borderBottom: "1px solid var(--line-1)" }}>
            <button type="button" onClick={() => setOpen(open === r.id ? null : r.id)}
              style={{ width: "100%", display: "grid", gridTemplateColumns: "auto minmax(0,1fr) auto auto", alignItems: "center", gap: 12, padding: "13px 16px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}>
              <i style={{ width: 8, height: 8, borderRadius: 999, background: r.tone === "failed" ? "var(--loss)" : r.tone === "ok" ? "var(--brand)" : "var(--line-3)" }} />
              <span style={{ display: "grid", gap: 5 }}>
                <strong style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{r.label}</strong>
                <span style={{ ...mono, letterSpacing: 0 }}>{r.counts}</span>
              </span>
              <time style={mono}>{r.time}</time>
              <span style={{ ...mono, transform: open === r.id ? "rotate(180deg)" : "none" }}>⌄</span>
            </button>
            {open === r.id ? (
              <div style={{ padding: "0 16px 16px 36px", display: "grid", gap: 12, background: "var(--surface-sunken)" }}>
                <div style={{ ...mono, paddingTop: 12 }}>{r.meta}</div>
                <ol style={{ display: "grid", gap: 10, margin: 0, padding: 0, listStyle: "none" }}>
                  {(r.events || []).map((e, i) => (
                    <li key={i} style={{ display: "grid", gridTemplateColumns: "150px minmax(0,1fr)", gap: 14, alignItems: "start" }}>
                      <span style={{ ...mono, letterSpacing: "0.05em", textTransform: "uppercase" }}>{e.stage} <small style={{ opacity: 0.7 }}>+{e.t}s</small></span>
                      <span style={{ display: "grid", gap: 4 }}>
                        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{e.code}{e.token ? <span style={{ color: "var(--text-subtle)" }}> · {e.token}</span> : null}{e.confidence ? <span style={{ ...mono, marginLeft: 8 }}>{e.confidence}% CONFIDENCE</span> : null}</span>
                        {e.model ? <small style={mono}>LLM MODEL: {e.model}</small> : null}
                        {e.reason ? <p style={{ font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)", color: "var(--text-muted)", margin: 0, textWrap: "pretty" }}>{e.reason}</p> : null}
                      </span>
                    </li>
                  ))}
                </ol>
                <code style={{ ...mono, padding: "8px 10px", border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)", background: "var(--surface-card)", letterSpacing: 0 }}>{r.raw}</code>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function MetricRow({ items }) {
  return <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(190px, 1fr))`, gap: 16, margin: "18px 0 20px" }}>
    {items.map((m) => <MetricTile key={m.label} label={m.label} value={m.value} tone={m.tone || "flat"} note={m.note} />)}
  </div>;
}

Object.assign(window, { TradeKit: { NS, Icon, Button, Num, StatusBadge, MetricTile, SegmentedToggle, mono, kicker, card, inputStyle, Chip, Panel, Stepper, Field, EditGrid, Select, Amount, EditFooter, Hero, PositionChart, ExpandedChart, RunFeed, MetricRow, YELLOW } });
})();
