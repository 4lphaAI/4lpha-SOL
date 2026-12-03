(function () {
const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
const Icon = (p) => { const C = NS().Icon; return C ? React.createElement(C, p) : null; };
const Button = (p) => { const C = NS().Button; return C ? React.createElement(C, p) : null; };
const Num = (p) => { const C = NS().Num; return C ? React.createElement(C, p) : null; };

const YELLOW = "var(--cat-yield)";
const mono = { font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", letterSpacing: "0.04em" };

const POSITIONS = [
  { pair: "ASTER / BNB", id: "0x9cb1e…4444", age: "0d 2h 48m", amount: "0.0025", token: "BNB", price: "0.0000412", left: "half left after TP1",
    plan: ["TP1 +40% filled", "TP2 +90% pending", "STOP break-even"], progress: 32, pnl: "+$1.94", pnlTone: "profit", pct: "+28.6%",
    curve: [0,1.4,-2.1,3.6,2.2,6.4,9.1,7.8,12.4,16,15.1,19,24.4,31.2,40.6,36.4,30.8,27.2,22.1,19.6,17.4,21,19.2,23.4,21.8,25.9,24.2,27.4,25.1,28.6],
    marks: [{ i: 0, kind: "entry" }, { i: 14, kind: "tp" }], stop: 0,
    axis: ["ENTRY 16:34", "TP1 18:46", "NOW 19:22"], facts: ["TP2 +90%", "TP1 +40% FILLED", "STOP AT BREAK-EVEN", "HOLD 168 / 480 MIN"] },
  { pair: "LUMI / BNB", id: "0x7a41…c8e2", age: "0d 0h 41m", amount: "0.0050", token: "BNB", price: "0.0000238", left: "full size",
    plan: ["TP1 +40% pending", "TP2 +90% pending", "STOP -25%"], progress: 12, pnl: "-$0.42", pnlTone: "loss", pct: "-4.8%",
    curve: [0,-1.2,2.4,4.1,2.8,-0.6,-3.4,-1.1,1.8,3.2,1.4,-2.2,-5.1,-3.8,-6.4,-8.1,-6.2,-3.4,-1.8,-4.8],
    marks: [{ i: 0, kind: "entry" }], stop: -25,
    axis: ["ENTRY 18:41", "", "NOW 19:22"], facts: ["TP2 +90%", "TP1 +40% PENDING", "STOP -25%", "HOLD 41 / 480 MIN"] },
];

function PositionChart({ p }) {
  const w = 720, h = 170, min = -32, max = 100;
  const x = (i) => (i / (p.curve.length - 1)) * w;
  const y = (v) => h - ((v - min) / (max - min)) * h;
  const d = p.curve.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: "100%", height: 180, display: "block" }}>
      <line x1="0" x2={w} y1={y(90)} y2={y(90)} stroke={YELLOW} strokeWidth="1" strokeDasharray="4 4" opacity="0.8" />
      <line x1="0" x2={w} y1={y(40)} y2={y(40)} stroke={YELLOW} strokeWidth="1" strokeDasharray="3 6" opacity="0.5" />
      <line x1="0" x2={w} y1={y(p.stop)} y2={y(p.stop)} stroke={p.stop === 0 ? "var(--line-3)" : "var(--loss)"} strokeWidth="1" strokeDasharray={p.stop === 0 ? undefined : "4 4"} opacity={p.stop === 0 ? 1 : 0.4} />
      <path d={d} fill="none" stroke="var(--brand)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      {p.marks.map((m) => (
        <circle key={m.i} cx={x(m.i)} cy={y(p.curve[m.i])} r="4" fill={m.kind === "entry" ? "var(--ink-2)" : YELLOW} stroke="var(--surface-card)" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function ChartRow({ p }) {
  return (
    <div style={{ padding: "16px 20px 18px", borderBottom: "1px solid var(--line-1)", background: "var(--surface-sunken)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{p.pair} open position</span>
        <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 999, background: "var(--ink-2)" }} />ENTRY</span>
        <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 999, background: YELLOW }} />TP FILL</span>
        <span style={{ marginLeft: "auto", font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)", color: p.pnlTone === "loss" ? "var(--loss)" : "var(--profit)" }}>{p.pct}</span>
      </div>
      <PositionChart p={p} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, ...mono }}>
        {p.axis.map((a, i) => <span key={i}>{a}</span>)}
      </div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--line-1)", ...mono }}>
        {p.facts.map((f) => <span key={f}>{f}</span>)}
      </div>
    </div>
  );
}

const COLS = "minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.2fr) minmax(0,1.2fr) 64px minmax(0,0.9fr) 110px";

function TradingDetail() {
  const [open, setOpen] = React.useState(null);
  return (
    <section style={{ border: "1px solid var(--border-card)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--line-1)", height: 28 }}>
        <Button variant="ghost" size="sm" style={{ marginLeft: "auto" }} icon={<Icon name="refresh" size={14} />}>Refresh</Button>
      </div>
      <div className="fl-row__head" style={{ gridTemplateColumns: COLS, alignItems: "center" }}>
        <span>Position</span><span>Age</span><span>Size</span><span>Exit plan</span><span style={{ justifySelf: "center", textAlign: "center" }}>Chart</span><span style={{ justifySelf: "end", textAlign: "right" }}>Unrealised</span><span style={{ justifySelf: "end", textAlign: "right" }}>Actions</span>
      </div>
      {POSITIONS.map((p) => (
        <React.Fragment key={p.id}>
          <div className="fl-row" style={{ gridTemplateColumns: COLS, cursor: "default", alignItems: "start" }}>
            <span style={{ display: "grid", gap: 4, alignContent: "start" }}>
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{p.pair}</span>
              <span style={{ ...mono, width: 90 }}>{p.id}</span>
            </span>
            <span style={{ font: "var(--weight-regular) var(--text-xs)/1.1 var(--font-mono)", color: "var(--text-muted)" }}>{p.age}</span>
            <span style={{ display: "grid", gap: 6, alignContent: "start" }}>
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{p.amount} <span style={{ color: "var(--text-subtle)" }}>{p.token}</span></span>
              <span style={mono}>@ {p.price} BNB</span>
              <span style={mono}>{p.left}</span>
            </span>
            <span style={{ display: "grid", gap: 5, alignContent: "start" }}>
              {p.plan.map((line, i) => (
                <span key={line} style={{ display: "flex", alignItems: "center", gap: 7, font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: i === 2 ? "var(--text-subtle)" : "var(--ink-1)", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
                  <i style={{ width: 7, height: 7, borderRadius: 999, flex: "0 0 auto", background: i === 2 ? "var(--line-3)" : YELLOW, opacity: line.indexOf("pending") > -1 ? 0.4 : 1 }} />{line.toUpperCase()}
                </span>
              ))}
            </span>
            <button type="button" onClick={() => setOpen(open === p.id ? null : p.id)} aria-label={"Chart for " + p.pair} aria-pressed={open === p.id}
              style={{ display: "grid", placeItems: "center", justifySelf: "center", width: 32, height: 32, padding: 0, borderRadius: "var(--radius-sm)", cursor: "pointer", background: open === p.id ? "var(--raised-3)" : "transparent", border: "1px solid " + (open === p.id ? "var(--line-3)" : "transparent"), color: open === p.id ? "var(--ink-1)" : "var(--text-muted)" }}>
              <Icon name="yield" size={25} />
            </button>
            <span style={{ display: "grid", gap: 4, justifyItems: "end", alignContent: "start" }}>
              <Num value={p.pnl} tone={p.pnlTone} size="sm" />
              <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: p.pnlTone === "loss" ? "var(--loss)" : "var(--profit)" }}>{p.pct}</span>
            </span>
            <span style={{ display: "flex", gap: 8, justifySelf: "end" }}>
              <Button variant="ghost" size="sm">Sell</Button>
              <Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>Tx</Button>
            </span>
          </div>
          {open === p.id ? <ChartRow p={p} /> : null}
        </React.Fragment>
      ))}
    </section>
  );
}

const CLOSED = [
  { pair: "BLOOM / BNB", id: "0x11be…7a2", exit: "TP2 +90%", held: "3h 41m", size: "0.0050 BNB", entry: "0.0000191", exitPx: "0.0000366", fees: "$0.44", pnl: "+$8.94", pnlTone: "profit", pct: "+91.4%" },
  { pair: "LIRA / BNB", id: "0xc730…5aa", exit: "Stop -25%", held: "1h 12m", size: "0.0050 BNB", entry: "0.0000804", exitPx: "0.0000605", fees: "$0.29", pnl: "-$1.08", pnlTone: "loss", pct: "-24.8%" },
  { pair: "NOVA / BNB", id: "0x62d1…f09", exit: "TP1 +40%", held: "2h 05m", size: "0.0025 BNB", entry: "0.0001120", exitPx: "0.0001570", fees: "$0.21", pnl: "+$1.86", pnlTone: "profit", pct: "+40.2%" },
  { pair: "KITE / BNB", id: "0xab84…331", exit: "Max hold 480m", held: "8h 00m", size: "0.0050 BNB", entry: "0.0000442", exitPx: "0.0000469", fees: "$0.33", pnl: "+$0.28", pnlTone: "profit", pct: "+6.1%" },
];

function TradingClosed() {
  const cols = "minmax(0,1.3fr) minmax(0,1.1fr) minmax(0,0.9fr) minmax(0,1.2fr) minmax(0,1.2fr) minmax(0,0.8fr) minmax(0,0.9fr)";
  return (
    <section style={{ border: "1px solid var(--border-card)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", overflow: "hidden" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--line-1)" }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>Closed positions</span>
        <span style={{ ...mono, marginLeft: "auto" }}>38 CLOSED · 64% WIN RATE · NET +$126.40</span>
      </header>
      <div className="fl-row__head" style={{ gridTemplateColumns: cols }}>
        <span>Position</span><span>Exit reason</span><span>Held</span><span>Size</span><span>Entry / exit</span><span>Fees</span><span>Realised</span>
      </div>
      {CLOSED.map((c) => (
        <div key={c.id} className="fl-row" style={{ gridTemplateColumns: cols, cursor: "default", alignItems: "center" }}>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{c.pair}</span>
            <a href="https://bscscan.com" target="_blank" rel="noreferrer" style={{ ...mono, display: "flex", gap: 4, alignItems: "center" }}>{c.id}<Icon name="external" size={11} /></a>
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 7, font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--ink-1)", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
            <i style={{ width: 7, height: 7, borderRadius: 999, flex: "0 0 auto", background: c.pnlTone === "loss" ? "var(--loss)" : YELLOW }} />{c.exit.toUpperCase()}
          </span>
          <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-muted)" }}>{c.held}</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{c.size}</span>
          <span style={{ display: "grid", gap: 5 }}>
            <span style={mono}>{c.entry} BNB</span>
            <span style={mono}>→ {c.exitPx} BNB</span>
          </span>
          <Num value={c.fees} tone="flat" size="sm" />
          <span style={{ display: "grid", gap: 4, justifyItems: "start" }}>
            <Num value={c.pnl} tone={c.pnlTone} size="sm" />
            <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: c.pnlTone === "loss" ? "var(--loss)" : "var(--profit)" }}>{c.pct}</span>
          </span>
        </div>
      ))}
    </section>
  );
}

Object.assign(window, { TradingDetail, TradingClosed });
})();
