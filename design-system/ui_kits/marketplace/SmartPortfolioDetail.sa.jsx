/* TradFi · Smart Portfolio agent detail. A weighted bStocks basket: live weights vs target
   inside a drift band, scheduled checks that hold or rebalance, legs under the minimum trade
   skipped, new deposits auto-invested by target weight. */
(function () {
const { Icon, Button, mono, kicker, card, Panel, Stepper, Field, EditGrid, EditFooter, Hero, RunFeed, MetricRow, SegmentedToggle } = window.TradeKit;

const CFG = { band: 5, every: 1, minTrade: 25, slip: 1, autoInvest: true, marketHours: true, template: "Custom" };
const HOLD = [
  { sym: "NVDAB", name: "NVIDIA", target: 25, price: 184.12, qty: 2.3141, color: "var(--cat-grid)" },
  { sym: "TSLAB", name: "Tesla", target: 20, price: 412.80, qty: 0.7059, color: "var(--cat-lp)" },
  { sym: "AAPLB", name: "Apple", target: 20, price: 231.46, qty: 1.3402, color: "var(--cat-yield)" },
  { sym: "SPYB", name: "S&P 500", target: 15, price: 664.20, qty: 0.3512, color: "var(--cat-health)" },
  { sym: "MSFTB", name: "Microsoft", target: 20, price: 512.40, qty: 0.6617, color: "oklch(0.70 0.10 150)" },
];
const VALUE = HOLD.reduce((a, h) => a + h.qty * h.price, 0);
const INIT_QTY = { NVDAB: 2.0412, TSLAB: 0.7215, AAPLB: 1.3160, SPYB: 0.3805, MSFTB: 0.6420 };
const INIT = { NVDAB: 352.40, TSLAB: 301.20, AAPLB: 298.60, SPYB: 247.80, MSFTB: 320.00 };
HOLD.forEach((h) => { h.init = INIT[h.sym]; h.initQty = INIT_QTY[h.sym]; h.value = h.qty * h.price; h.weight = (h.value / VALUE) * 100; h.drift = h.weight - h.target; h.gap = (h.target / 100) * VALUE - h.value; });
const MAX = HOLD.reduce((m, h) => (Math.abs(h.drift) > Math.abs(m.drift) ? h : m), HOLD[0]);
const DEPOSITED = 1520;
const f2 = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const DUST = 3.42;
const TOTAL_VAL = VALUE + DUST;
const ALLOC = HOLD.map((h) => ({ sym: h.sym, color: h.color, qty: h.qty.toFixed(4), pct: (h.value / TOTAL_VAL) * 100 }))
  .concat([{ sym: "USDT", color: "var(--ink-3)", qty: f2(DUST), pct: (DUST / TOTAL_VAL) * 100, dust: true }]);
const PNL = VALUE + DUST - DEPOSITED;

const sg = (n, d = 1) => (n < 0 ? "−" : "+") + Math.abs(n).toFixed(d);

const ORDERS = [
  { t: "2026-09-24 14:30:41", side: "Sell", sym: "NVDAB", price: 179.30, qty: 0.4138, usdt: 74.20, reason: "Rebalance", tx: "0x7c1e…a40b" },
  { t: "2026-09-24 14:30:52", side: "Buy", sym: "TSLAB", price: 405.12, qty: 0.0940, usdt: 38.10, reason: "Rebalance", tx: "0x19ad…3e27" },
  { t: "2026-09-24 14:31:03", side: "Buy", sym: "SPYB", price: 660.84, qty: 0.0546, usdt: 36.10, reason: "Rebalance", tx: "0xe402…9b1c" },
  { t: "2026-09-23 14:30:18", side: "Buy", sym: "NVDAB", price: 176.02, qty: 0.3409, usdt: 60.00, reason: "Deposit", tx: "0x5b3f…d812" },
  { t: "2026-09-23 14:30:29", side: "Buy", sym: "TSLAB", price: 401.66, qty: 0.1245, usdt: 50.00, reason: "Deposit", tx: "0x0ac9…71fe" },
  { t: "2026-09-23 14:30:40", side: "Buy", sym: "AAPLB", price: 228.90, qty: 0.2184, usdt: 50.00, reason: "Deposit", tx: "0xa6d0…c355" },
].reverse().sort((a, b) => (a.t < b.t ? 1 : -1));

const RUNS = [
  { id: "s-0914", tone: "ok", label: "Check 14 · hold", counts: "Max drift NVDAB +3.8% · inside ±5% band", time: "2 hours ago",
    meta: "26 Sep 2026, 14:30:00 · Run s-0914", raw: "check;hold",
    events: [
      { stage: "market", t: "0.1", code: "open", token: "NYSE", reason: "Underlying market is open. Check can proceed." },
      { stage: "weights", t: "0.8", code: "quoted", token: "BASKET", reason: "Priced 4 holdings on PancakeSwap v3. Portfolio " + f2(VALUE) + " USDT." },
      { stage: "decide", t: "0.9", code: "hold", token: "NVDAB", reason: "Largest drift +3.8% is inside the ±5% band. No trade." },
    ] },
  { id: "s-0912", tone: "ok", label: "Check 12 · rebalanced", counts: "3 legs filled · 1 skipped", time: "2 days ago",
    meta: "24 Sep 2026, 14:30:00 · Run s-0912", raw: "check;rebalance",
    events: [
      { stage: "decide", t: "0.9", code: "rebalance", token: "NVDAB", reason: "NVDAB at 36.4%, +6.4% over target. Band exceeded." },
      { stage: "sell", t: "3.2", code: "committed", token: "NVDAB", reason: "Sold 0.4138 NVDAB for 74.20 USDT." },
      { stage: "buy", t: "6.1", code: "committed", token: "TSLAB", reason: "Bought 0.0940 TSLAB for 38.10 USDT." },
      { stage: "buy", t: "8.8", code: "committed", token: "SPYB", reason: "Bought 0.0546 SPYB for 36.10 USDT." },
      { stage: "skip", t: "8.9", code: "below min", token: "AAPLB", reason: "6.80 USDT leg is under your $25 minimum trade. Left alone." },
    ] },
];

function Sym({ h, size = 26 }) {
  return <span style={{ width: size, height: size, flex: "0 0 auto", borderRadius: 6, display: "grid", placeItems: "center", border: "1px solid " + h.color, color: h.color, background: "color-mix(in oklab, " + h.color + " 12%, transparent)", font: "var(--weight-semibold) 10px/1 var(--font-mono)" }}>{h.sym.slice(0, 2)}</span>;
}

function Donut({ size = 104, stroke = 10 }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "0 0 auto" }}>
      <svg width={size} height={size} viewBox={"0 0 " + size + " " + size} style={{ display: "block", transform: "rotate(-90deg)" }}>
        {ALLOC.map((a) => {
          const len = (a.pct / 100) * c, off = acc; acc += len;
          return <circle key={a.sym} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={a.color} strokeWidth={stroke} strokeDasharray={Math.max(3, len - 1.5) + " " + c} strokeDashoffset={-off} />;
        })}
      </svg>
    </div>
  );
}

function Allocation() {
  return (
    <section style={{ ...card, padding: "18px 22px", display: "flex", alignItems: "center", gap: 32, marginBottom: 18 }}>
      <Donut />
      <div style={{ flex: "1 1 auto", minWidth: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", columnGap: 32, rowGap: 0 }}>
        {ALLOC.map((a) => (
          <div key={a.sym} style={{ display: "grid", gridTemplateColumns: "24px minmax(0,1fr) auto", gap: 10, alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--line-1)" }}>
            <Sym h={a} size={24} />
            <span style={{ display: "grid", gap: 4, minWidth: 0 }}>
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{a.sym}{a.dust ? <span style={{ ...mono, marginLeft: 6 }}>DUST</span> : null}</span>
              <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{a.qty}</span>
            </span>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: a.dust ? "var(--text-muted)" : "var(--ink-1)" }}>{a.pct.toFixed(2)}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}

const HCOLS = "minmax(0,1.2fr) minmax(0,1fr) minmax(0,0.55fr) minmax(0,1.7fr) minmax(0,0.6fr) minmax(0,0.75fr) minmax(0,0.75fr)";
function Holdings() {
  const lo = 0, hi = 45;
  const px = (v) => ((v - lo) / (hi - lo)) * 100 + "%";
  return (
    <Panel title="Holdings">
      <div className="fl-row__head" style={{ gridTemplateColumns: HCOLS, columnGap: 28, alignItems: "center" }}>
        <span>Asset</span><span>Current</span><span>Target</span><span>Weight vs band</span><span>Drift</span><span style={{ justifySelf: "end" }}>Initial</span><span style={{ justifySelf: "end" }}>Current</span>
      </div>
      {HOLD.map((h) => {
        const out = Math.abs(h.drift) > CFG.band;
        return (
          <div key={h.sym} className="fl-row" style={{ gridTemplateColumns: HCOLS, columnGap: 28, cursor: "default", alignItems: "center" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
              <Sym h={h} />
              <span style={{ display: "grid", gap: 4, minWidth: 0 }}>
                <span style={{ font: "var(--weight-semibold) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{h.sym}</span>
                <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)", color: "var(--text-subtle)" }}>{h.name}</span>
              </span>
            </span>
            <span style={{ display: "grid", gap: 4, justifyItems: "start" }}>
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{f2(h.value)} USDT</span>
              <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: h.value >= h.init ? "var(--profit)" : "var(--loss)" }}>{sg(((h.value - h.init) / h.init) * 100, 2)}%</span>
            </span>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--text-muted)" }}>{h.target}%</span>
            <span style={{ position: "relative", height: 20, borderRadius: 3, background: "var(--surface-sunken)" }}>
              <i style={{ position: "absolute", top: 0, bottom: 0, left: px(h.target - CFG.band), width: "calc(" + px(h.target + CFG.band) + " - " + px(h.target - CFG.band) + ")", background: "var(--line-1)" }} />
              <i style={{ position: "absolute", top: 5, height: 10, left: 0, width: px(h.weight), borderRadius: 2, background: out ? "var(--cat-yield)" : "var(--brand)" }} />
              <i style={{ position: "absolute", top: -2, bottom: -2, left: px(h.target), borderLeft: "1.5px solid var(--ink-1)" }} />
            </span>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: out ? "var(--cat-yield)" : "var(--ink-1)" }}>{sg(h.drift)}%</span>
            <span style={{ justifySelf: "end", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--text-muted)" }}>{h.initQty.toFixed(4)}</span>
            <span style={{ justifySelf: "end", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{h.qty.toFixed(4)}</span>
          </div>
        );
      })}
      <div className="fl-row" style={{ gridTemplateColumns: HCOLS, columnGap: 28, cursor: "default", alignItems: "center" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <Sym h={{ sym: "USDT", color: "var(--ink-3)" }} />
          <span style={{ display: "grid", gap: 4, minWidth: 0 }}>
            <span style={{ font: "var(--weight-semibold) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>USDT</span>
            <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)", color: "var(--text-subtle)" }}>USDT</span>
          </span>
        </span>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{f2(DUST)} USDT</span>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--text-subtle)" }}>–</span>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--text-subtle)" }}>–</span>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--text-subtle)" }}>–</span>
        <span style={{ justifySelf: "end", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--text-subtle)" }}>–</span>
        <span style={{ justifySelf: "end", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{f2(DUST)}</span>
      </div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", padding: "12px 20px", borderTop: "1px solid var(--line-1)" }}>
        <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 14, height: 8, background: "var(--line-1)" }} />±{CFG.band}% BAND</span>
        <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ height: 10, borderLeft: "1.5px solid var(--ink-1)" }} />TARGET</span>
        <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 14, height: 6, borderRadius: 2, background: "var(--cat-yield)" }} />OUTSIDE BAND</span>
      </div>
    </Panel>
  );
}

const OCOLS = "minmax(0,1.3fr) 60px minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) 72px";
function OrderHistory() {
  const cell = { font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" };
  return (
    <Panel title="Order history" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={14} />}>Refresh</Button>}>
      <div className="fl-row__head" style={{ gridTemplateColumns: OCOLS, alignItems: "center" }}>
        <span>Time</span><span>Side</span><span>Asset</span><span>Reason</span><span>Price</span><span>Amount</span><span>Value</span><span style={{ justifySelf: "end" }}>Tx</span>
      </div>
      {ORDERS.map((o) => (
        <div key={o.tx} className="fl-row" style={{ gridTemplateColumns: OCOLS, cursor: "default", alignItems: "center" }}>
          <span style={{ font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)", color: "var(--text-muted)" }}>{o.t}</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: o.side === "Buy" ? "var(--profit)" : "var(--loss)" }}>{o.side}</span>
          <span style={{ font: "var(--weight-semibold) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{o.sym}</span>
          <span style={{ font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)", color: "var(--text-muted)" }}>{o.reason}</span>
          <span style={cell}>{f2(o.price)}</span>
          <span style={cell}>{o.qty.toFixed(4)}</span>
          <span style={cell}>{f2(o.usdt)} USDT</span>
          <span style={{ justifySelf: "end" }}><Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>Tx</Button></span>
        </div>
      ))}
    </Panel>
  );
}

const TEMPLATES = {
  "Equal": [20, 20, 20, 20, 20],
  "Market-cap": [30, 15, 22, 10, 23],
  "Custom": HOLD.map((h) => h.target),
};
function EditPanel({ onCancel }) {
  const [tpl, setTpl] = React.useState(CFG.template);
  const [w, setW] = React.useState(TEMPLATES[CFG.template]);
  const [band, setBand] = React.useState(CFG.band);
  const [every, setEvery] = React.useState(CFG.every);
  const [minTrade, setMinTrade] = React.useState(CFG.minTrade);
  const [slip, setSlip] = React.useState(CFG.slip);
  const [auto, setAuto] = React.useState(CFG.autoInvest);
  const [hours, setHours] = React.useState(CFG.marketHours);
  const sum = w.reduce((a, b) => a + b, 0);
  const pick = (t) => { setTpl(t); setW(TEMPLATES[t]); };
  const setOne = (i, v) => { setTpl("Custom"); setW(w.map((x, j) => (j === i ? v : x))); };
  return (
    <section style={{ ...card, padding: "20px 22px 22px", display: "grid", gap: 22 }}>
      <div style={{ display: "grid", gap: 6 }}>
        <span style={kicker}>Smart Portfolio</span>
        <p style={{ font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)", color: "var(--text-muted)", margin: 0 }}>New weights apply at the next check. If any holding is then outside the band, the agent rebalances to the new targets.</p>
      </div>
      <div style={{ display: "grid", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>Target weights</span>
          <SegmentedToggle value={tpl} onChange={pick} options={["Equal", "Market-cap", "Custom"]} />
          <span style={{ ...mono, marginLeft: "auto", color: sum === 100 ? "var(--text-subtle)" : "var(--loss)" }}>TOTAL {sum}%{sum === 100 ? "" : " · MUST BE 100%"}</span>
        </div>
        <EditGrid cols={5}>
          {HOLD.map((h, i) => (
            <Field key={h.sym} label={h.sym} note={"Now " + h.weight.toFixed(1) + "%"}><Stepper value={w[i]} suffix="%" min={0} max={100} onChange={(v) => setOne(i, v)} /></Field>
          ))}
        </EditGrid>
      </div>
      <EditGrid cols={4} style={{ paddingTop: 18, borderTop: "1px solid var(--line-1)" }}>
        <Field label="Rebalance when drift exceeds"><Stepper value={band} suffix="%" min={1} max={50} onChange={setBand} /></Field>
        <Field label="Check every"><Stepper value={every} suffix=" d" min={1} max={30} onChange={setEvery} /></Field>
        <Field label="Min rebalance trade"><Stepper value={minTrade} suffix=" $" min={5} max={1000} step={5} onChange={setMinTrade} /></Field>
        <Field label="Slippage tolerance"><Stepper value={slip} suffix="%" min={0.5} max={5} step={0.5} onChange={setSlip} /></Field>
      </EditGrid>
      <EditGrid cols={2}>
        <Field label="Auto-invest new deposits" check checked={auto} onCheck={setAuto} note="Splits new USDT across the basket by target weight." />
        <Field label="Trade only while markets are open" check checked={hours} onCheck={setHours} note="Checks that land outside US market hours move to the next open." />
      </EditGrid>
      <EditFooter onCancel={onCancel} />
    </section>
  );
}

function SmartPortfolioDetail({ go }) {
  const [tab, setTab] = React.useState("Holdings");
  const [editing, setEditing] = React.useState(false);
  return (
    <div className="fl-shell">
      <Button variant="ghost" size="sm" icon={<Icon name="chevron-right" size={14} style={{ transform: "rotate(180deg)" }} />} onClick={go}>My agents</Button>
      <Hero name="Smart Portfolio · 5 bStocks" glyph="yield" color="var(--cat-yield)" tint="color-mix(in oklab, var(--cat-yield) 12%, transparent)"
        status="live" session="SESSION 5D 18H LEFT" editing={editing} onEdit={() => setEditing((v) => !v)}
        sub="smart-portfolio-01 · ERC-8004 #341058" />
      <MetricRow items={[
        { label: "Total Delegated", value: f2(TOTAL_VAL) + " USDT" },
        { label: "Execution model", value: "TradFi - Smart Portfolio" },
        { label: "PnL since hire", value: sg(PNL, 2) + " USDT", tone: PNL >= 0 ? "profit" : "loss", note: <span style={{ color: PNL >= 0 ? "var(--profit)" : "var(--loss)" }}>{sg((PNL / DEPOSITED) * 100)}%</span> },
        { label: "Scheduled check", value: "Daily", note: "Next in 22h" },
        { label: "REBALANCE WEN DRIFT EXCEEDS", value: CFG.band + "%" },
      ]} />
      {editing ? <EditPanel onCancel={() => setEditing(false)} /> : (<>
        <Allocation />
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
          <SegmentedToggle value={tab} onChange={setTab} options={["Holdings", "Order history", "Run log"]} />
        </div>
        {tab === "Holdings" ? <Holdings /> : null}
                {tab === "Order history" ? <OrderHistory /> : null}
        {tab === "Run log" ? <Panel title="Run log" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}><RunFeed runs={RUNS} filters={["All checks", "Holds", "Rebalances", "Deposits"]} /></Panel> : null}
      </>)}
    </div>
  );
}

Object.assign(window, { SmartPortfolioDetail });
})();
