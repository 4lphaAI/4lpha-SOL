(function () {
const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
const Icon = (p) => { const C = NS().Icon; return C ? React.createElement(C, p) : null; };
const Button = (p) => { const C = NS().Button; return C ? React.createElement(C, p) : null; };
const Num = (p) => { const C = NS().Num; return C ? React.createElement(C, p) : null; };
const StatusBadge = (p) => { const C = NS().StatusBadge; return C ? React.createElement(C, p) : null; };

const LP_COLOR = "var(--cat-lp)";
const mono = { font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", letterSpacing: "0.04em" };

const POSITIONS = [
  { pair: "WBNB / USDT", id: "0x36696…1D0E", fee: "V3 · 0.05%", age: "2d 4h 10m",
    deposited: "0.0512 WBNB / 30.84 USDT", split: "50% / 50%", value: "$62.98", feesEarned: "+$4.82", il: "-$0.34",
    apr: "38.2%", min: 598.40, max: 648.10, current: 612.85, inRange: true,
    curve: [601,603,605,604,607,609,608,611,610,613,612,615,614,617,616,613,611,613,612,611,613,612,613],
    events: ["AUTO-COMPOUND 6H AGO", "REBALANCE MODE: BOTH WAYS", "61% THROUGH BAND"] },
  { pair: "SOL / WBNB", id: "0xA2F4…31BD", fee: "V3 · 0.05%", age: "0d 9h 40m",
    deposited: "1.80 SOL / 0.031 WBNB", split: "65% / 35%", value: "$19.40", feesEarned: "+$0.61", il: "-$0.88",
    apr: "22.4%", min: 214.20, max: 236.60, current: 241.10, inRange: false,
    curve: [218,220,222,225,228,231,233,236,238,240,239,241,240,242,241,243,242,244,243,244,243,244,241],
    events: ["OUT OF RANGE · ABOVE BAND", "REBALANCE PENDING NEXT CHECK", "NOT EARNING FEES"] },
];

function RangeChart({ p }) {
  const w = 720, h = 150;
  const pad = (p.max - p.min) * 0.4;
  const min = Math.min(p.min - pad, ...p.curve);
  const max = Math.max(p.max + pad, ...p.curve);
  const x = (i) => (i / (p.curve.length - 1)) * w;
  const y = (v) => h - ((v - min) / (max - min)) * h;
  const d = p.curve.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const live = p.inRange ? "var(--live)" : "var(--warn)";
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: "100%", height: 160, display: "block" }}>
      <rect x="0" y={y(p.max)} width={w} height={y(p.min) - y(p.max)} fill={LP_COLOR} opacity="0.14" />
      <line x1="0" x2={w} y1={y(p.max)} y2={y(p.max)} stroke={LP_COLOR} strokeWidth="1" strokeDasharray="4 4" opacity="0.7" />
      <line x1="0" x2={w} y1={y(p.min)} y2={y(p.min)} stroke={LP_COLOR} strokeWidth="1" strokeDasharray="4 4" opacity="0.7" />
      <path d={d} fill="none" stroke={live} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      <circle cx={x(p.curve.length - 1)} cy={y(p.curve[p.curve.length - 1])} r="4" fill={live} stroke="var(--surface-card)" strokeWidth="1.5" />
    </svg>
  );
}

const fmtPrice = (v) => v >= 100 ? v.toFixed(2) : v >= 1 ? v.toFixed(4) : v.toPrecision(4);

function ChartRow({ p }) {
  const [inv, setInv] = React.useState(false);
  const [base, quote] = p.pair.split(" / ");
  const d = inv
    ? { ...p, min: 1 / p.max, max: 1 / p.min, current: 1 / p.current, curve: p.curve.map((v) => 1 / v) }
    : p;
  const unit = inv ? `${base} per ${quote}` : `${quote} per ${base}`;
  return (
    <div style={{ padding: "16px 20px 18px", borderBottom: "1px solid var(--line-1)", background: "var(--surface-sunken)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{inv ? `${quote} / ${base}` : p.pair} position range</span>
        <Button variant="ghost" size="sm" onClick={() => setInv(!inv)} icon={<Icon name="refresh" size={13} />}>{unit}</Button>
        <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 2, background: LP_COLOR, opacity: 0.5 }} />RANGE BAND</span>
        <span style={{ marginLeft: "auto", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: p.inRange ? "var(--profit)" : "var(--warn)" }}>{p.inRange ? "IN RANGE" : "OUT OF RANGE"}</span>
      </div>
      <RangeChart p={d} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, ...mono }}>
        <span>MIN {fmtPrice(d.min)}</span><span>CURRENT {fmtPrice(d.current)}</span><span>MAX {fmtPrice(d.max)}</span>
      </div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--line-1)", ...mono }}>
        {p.events.map((f) => <span key={f}>{f}</span>)}
      </div>
    </div>
  );
}

const COLS = "minmax(215px,1.15fr) minmax(0,0.95fr) minmax(220px,1.7fr) minmax(0,0.6fr) minmax(0,0.8fr) 64px 130px";

function LpDetail() {
  const [open, setOpen] = React.useState(null);
  return (
    <section style={{ border: "1px solid var(--border-card)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--line-1)", height: 28 }}>
        <Button variant="ghost" size="sm" style={{ marginLeft: "auto" }} icon={<Icon name="refresh" size={14} />}>Refresh</Button>
      </div>
      <div className="fl-row__head" style={{ gridTemplateColumns: COLS, alignItems: "center" }}>
        <span>Position</span><span style={{ justifySelf: "center", textAlign: "center" }}>Value</span><span>Deposited</span><span>APR</span><span>Fees earned</span><span style={{ justifySelf: "center", textAlign: "center" }}>Range</span><span style={{ justifySelf: "end", textAlign: "right" }}>Actions</span>
      </div>
      {POSITIONS.map((p) => (
        <React.Fragment key={p.id}>
          <div className="fl-row" style={{ gridTemplateColumns: COLS, cursor: "default", alignItems: "start" }}>
            <span style={{ display: "grid", gap: 4, alignContent: "start" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)", whiteSpace: "nowrap" }}>{p.pair}</span>
                <StatusBadge pill status={p.inRange ? "live" : "warning"} label={p.inRange ? "In range" : "Out of range"} style={p.inRange ? undefined : { color: "#EC0E0E", "--warn": "#FD1212" }} />
              </span>
              <span style={{ ...mono, whiteSpace: "nowrap" }}>{p.id} · {p.fee}</span>
            </span>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)", fontSize: 14, textAlign: "center", justifySelf: "center" }}>{p.value}</span>
            <span style={{ display: "grid", gap: 4, alignContent: "start" }}>
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)", whiteSpace: "nowrap" }}>{p.deposited}</span>
              <span style={mono}>{p.split}</span>
            </span>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)", fontSize: 14 }}>{p.apr}</span>
            <Num value={p.feesEarned} tone="profit" size="sm" />
            <button type="button" onClick={() => setOpen(open === p.id ? null : p.id)} aria-label={"Range for " + p.pair} aria-pressed={open === p.id}
              style={{ display: "grid", placeItems: "center", justifySelf: "center", width: 32, height: 32, padding: 0, borderRadius: "var(--radius-sm)", cursor: "pointer", background: open === p.id ? "var(--raised-3)" : "transparent", border: "1px solid " + (open === p.id ? "var(--line-3)" : "transparent"), color: open === p.id ? "var(--ink-1)" : "var(--text-muted)" }}>
              <Icon name="lp-rebalance" size={20} />
            </button>
            <span style={{ display: "flex", gap: 8, justifySelf: "end" }}>
              <Button variant="ghost" size="sm">Withdraw</Button>
              <Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>Tx</Button>
            </span>
          </div>
          {open === p.id ? <ChartRow p={p} /> : null}
        </React.Fragment>
      ))}
    </section>
  );
}

Object.assign(window, { LpDetail });
})();
