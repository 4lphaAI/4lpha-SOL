/* TradFi · Auto DCA agent detail. Round-based: a base order opens each round, DCA orders
   fill one price-drop step below the previous fill, and a take-profit on the average cost
   closes the round. Current round + ongoing-orders ladder, round history, order history, chart. */
(function () {
const { Icon, Button, mono, kicker, card, Panel, Stepper, Field, EditGrid, EditFooter, Hero, RunFeed, MetricRow, SegmentedToggle } = window.TradeKit;

const TOKEN = "SPCXB";
const TOKEN_LOGO = (window.__resources && window.__resources.pBstocks) || ((window.__resources&&window.__resources["sa_assets_protocols_bstocks_png"])||"../../assets/protocols/bstocks.png");
const CFG = { base: 100, dca: 100, max: 8, step: 1, tp: 1.5, sl: null };
const PRICE_NOW = 117.64;
const FILLED = 3; // base + DCA #1, #2
const FIRST = 120.40;

const f2 = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f6 = (n) => n.toFixed(6);
const pct = (a, b) => { const p = ((a - b) / b) * 100; return (p >= 0 ? "+" : "") + p.toFixed(2) + "%"; };

/* Ladder: base at FIRST, each DCA one step below the previous fill. */
const LADDER = Array.from({ length: CFG.max + 1 }, (_, i) => {
  const price = FIRST * Math.pow(1 - CFG.step / 100, i);
  const usdt = i === 0 ? CFG.base : CFG.dca;
  return { i, label: i === 0 ? "Base order" : "DCA order #" + i, price, usdt, qty: usdt / price, filled: i < FILLED };
});
const filled = LADDER.filter((o) => o.filled);
const SPENT = filled.reduce((a, o) => a + o.usdt, 0);
const QTY = filled.reduce((a, o) => a + o.qty, 0);
const AVG = SPENT / QTY;
const TP_PRICE = AVG * (1 + CFG.tp / 100);
const TOTAL = CFG.base + CFG.dca * CFG.max;

const ROUNDS = [
  { n: 6, closed: "2026-09-23 18:42:10", dur: "6h 12m", filled: 4, pnl: 6.12, exit: "TP" },
  { n: 5, closed: "2026-09-22 21:05:33", dur: "1d 2h", filled: 7, pnl: 11.84, exit: "TP" },
  { n: 4, closed: "2026-09-21 15:30:02", dur: "3h 48m", filled: 1, pnl: 1.51, exit: "TP" },
  { n: 3, closed: "2026-09-21 09:12:47", dur: "9h 20m", filled: 5, pnl: 8.94, exit: "TP" },
  { n: 2, closed: "2026-09-20 22:40:18", dur: "2d 4h", filled: 8, pnl: -18.06, exit: "SL" },
  { n: 1, closed: "2026-09-18 16:02:55", dur: "1h 31m", filled: 0, pnl: 1.50, exit: "TP" },
];
const REALISED = ROUNDS.reduce((a, r) => a + r.pnl, 0);
const PER_PAGE = 3;

const ORDERS = [
  { t: "2026-09-24 11:08:41", round: 7, kind: "DCA #2", side: "Buy", price: LADDER[2].price, qty: LADDER[2].qty, usdt: 100, tx: "0x5e1a…c902" },
  { t: "2026-09-24 07:52:19", round: 7, kind: "DCA #1", side: "Buy", price: LADDER[1].price, qty: LADDER[1].qty, usdt: 100, tx: "0x91bd…04e7" },
  { t: "2026-09-24 02:15:06", round: 7, kind: "Base", side: "Buy", price: LADDER[0].price, qty: LADDER[0].qty, usdt: 100, tx: "0x2c74…ab31" },
  { t: "2026-09-23 18:42:10", round: 6, kind: "Take profit", side: "Sell", price: 122.31, qty: 4.139210, usdt: 506.25, tx: "0xd3f0…7c18" },
  { t: "2026-09-23 16:20:44", round: 6, kind: "DCA #4", side: "Buy", price: 116.94, qty: 0.855139, usdt: 100, tx: "0x7a02…e5d9" },
  { t: "2026-09-23 15:02:31", round: 6, kind: "DCA #3", side: "Buy", price: 118.12, qty: 0.846597, usdt: 100, tx: "0x04c9…3fa2" },
];

const PRICE = [120.4,120.9,120.2,119.6,119.2,119.5,119.0,118.4,118.0,118.3,117.9,117.5,117.8,117.64];
const FILL_AT = { 0: 0, 4: 1, 8: 2 };

const RUNS = [
  { id: "d-3120", tone: "ok", label: "DCA order #2 filled", counts: "Round 7 · 3 of 9 orders filled", time: "4 hours ago",
    meta: "24 Sep 2026, 11:08:41 · Run d-3120", raw: "dca-filled;index=2",
    events: [
      { stage: "ladder", t: "0.3", code: "step reached", token: TOKEN, reason: "Price fell 1.00% below DCA #1 fill. Next order due." },
      { stage: "buy", t: "3.1", code: "committed", token: TOKEN, reason: "100 USDT filled for " + f6(LADDER[2].qty) + " " + TOKEN + " at " + f2(LADDER[2].price) + "." },
      { stage: "take profit", t: "3.4", code: "re-quoted", token: TOKEN, reason: "Average cost now " + f2(AVG) + ". Take profit moved to " + f2(TP_PRICE) + " (+1.5%)." },
    ] },
  { id: "d-3102", tone: "ok", label: "Round 6 closed at take profit", counts: "+6.12 USDT · 4 DCA orders filled", time: "17 hours ago",
    meta: "23 Sep 2026, 18:42:10 · Run d-3102", raw: "round-closed;tp",
    events: [
      { stage: "take profit", t: "0.2", code: "tp hit", token: TOKEN, reason: "Price reached 122.31, +1.5% over the round average." },
      { stage: "sell", t: "2.9", code: "committed", token: TOKEN, reason: "4.139210 " + TOKEN + " sold for 506.25 USDT." },
    ] },
];

function TokenMark({ size = 22 }) {
  return <img src={TOKEN_LOGO} alt="" style={{ width: size, height: size, borderRadius: 999, flex: "0 0 auto", background: "var(--raised-3)" }} />;
}

function Stat({ label, value, align, tone }) {
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: align === "end" ? "end" : "start", minWidth: 0 }}>
      <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)", color: "var(--text-subtle)" }}>{label}</span>
      <span style={{ font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-mono)", color: tone === "profit" ? "var(--profit)" : tone === "loss" ? "var(--loss)" : "var(--ink-1)", textAlign: align === "end" ? "right" : "left" }}>{value}</span>
    </div>
  );
}

function CurrentRound({ onOpen }) {
  return (
    <section style={{ ...card, padding: "18px 22px 20px", display: "grid", gap: 18, marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ font: "var(--weight-semibold) var(--text-md, 15px)/1 var(--font-sans)", color: "var(--ink-1)" }}>Current round</span>
        <span style={{ ...mono, padding: "4px 8px", borderRadius: 999, border: "1px solid var(--line-1)" }}>ROUND 7</span>
        <button type="button" onClick={onOpen} style={{ marginLeft: "auto", cursor: "pointer", background: "none", border: "none", padding: 0, font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--cat-yield)" }}>Ongoing</button>
      </div>
      <button type="button" onClick={onOpen} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", padding: 0, textAlign: "left" }}>
        <TokenMark />
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{TOKEN} / USDT</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{f2(PRICE_NOW)}<Icon name="chevron-right" size={13} /></span>
      </button>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 16 }}>
        <Stat label="Average entry price" value={f2(AVG) + " USDT"} />
        <Stat label="Take profit price" value={f2(TP_PRICE) + " USDT"} />
        <Stat label="Stop loss price" value="-- USDT" />
        <Stat label="Volume" align="end" value={f6(QTY) + " " + TOKEN + " (≈ " + f2(QTY * PRICE_NOW) + " USDT)"} />
      </div>
      <div style={{ display: "grid", gap: 8, paddingTop: 14, borderTop: "1px solid var(--line-1)" }}>
        <div style={{ display: "flex", gap: 3, height: 8 }}>
          {LADDER.map((o) => <i key={o.i} style={{ flex: 1, borderRadius: 2, background: o.filled ? "var(--cat-yield)" : "var(--raised-3)" }} />)}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", ...mono }}>
          <span>BASE + {FILLED - 1} OF {CFG.max} DCA ORDERS FILLED</span>
        </div>
      </div>
    </section>
  );
}

function OngoingOrders() {
  const rows = [{ tp: true, price: TP_PRICE }, { entry: true, price: AVG }].concat(LADDER).sort((p, q) => q.price - p.price);
  const nowIdx = rows.findIndex((r) => !r.tp && !r.entry && r.price < PRICE_NOW);
  const Dot = ({ kind }) => (
    <span style={{ width: 18, height: 18, borderRadius: 999, flex: "0 0 auto", display: "grid", placeItems: "center", background: "var(--surface-card)", border: "1.5px solid " + (kind === "tp" ? "var(--profit)" : kind === "entry" ? "var(--ink-2)" : kind === "done" ? "var(--text-subtle)" : "var(--line-2, var(--line-1))"), color: kind === "tp" ? "var(--profit)" : "var(--text-subtle)", font: "var(--weight-medium) 10px/1 var(--font-sans)" }}>
      {kind === "done" ? "✓" : kind === "tp" ? "▲" : kind === "entry" ? "●" : ""}
    </span>
  );
  const item = (r, k) => {
    if (r.entry) return (
      <div key={k} style={{ display: "grid", gridTemplateColumns: "18px minmax(0,1fr)", gap: 12, alignItems: "center", paddingBottom: 18 }}>
        <span style={{ borderTop: "1px dotted var(--cat-yield)", marginLeft: 9 }} />
        <span style={{ justifySelf: "start", display: "grid", gap: 4, padding: "8px 12px", borderRadius: "var(--radius-sm)", background: "color-mix(in oklab, var(--cat-yield) 14%, var(--surface-card))", border: "1px solid var(--cat-yield)" }}>
          <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)", color: "var(--ink-1)" }}>Entry price</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{f2(r.price)} USDT</span>
        </span>
      </div>
    );
    const kind = r.tp ? "tp" : r.entry ? "entry" : r.filled ? "done" : "pending";
    const title = r.tp ? "Take-profit order" : r.entry ? "Entry price" : r.label;
    const line = r.tp ? `Sell ${f6(QTY)} ${TOKEN} at ${f2(r.price)} USDT (${pct(r.price, PRICE_NOW)})`
      : r.entry ? `Average cost ${f2(r.price)} USDT (${pct(r.price, PRICE_NOW)})`
      : `Buy ${f6(r.qty)} ${TOKEN} at ${f2(r.price)} USDT (${pct(r.price, PRICE_NOW)})`;
    return (
      <div key={k} style={{ display: "grid", gridTemplateColumns: "18px minmax(0,1fr)", gap: 12, paddingBottom: 18 }}>
        <Dot kind={kind} />
        <div style={{ display: "grid", gap: 5 }}>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: r.tp ? "var(--profit)" : kind === "pending" ? "var(--text-muted)" : "var(--ink-1)" }}>
            {title}{kind === "done" ? <span style={{ ...mono, marginLeft: 8 }}>FILLED</span> : null}
          </span>
          <span style={{ font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-mono)", color: r.tp ? "var(--profit)" : "var(--text-subtle)" }}>{line}</span>
        </div>
      </div>
    );
  };
  return (
    <Panel title="Ongoing" right={<span style={mono}>ROUND 7 · STEP {CFG.step}% · TP {CFG.tp}%</span>}>
      <div style={{ position: "relative", padding: "18px 20px 2px" }}>
        <span aria-hidden="true" style={{ position: "absolute", left: 28, top: 28, bottom: 30, borderLeft: "1px dashed var(--line-2, var(--line-1))" }} />
        {rows.map((r, k) => (
          <React.Fragment key={k}>
            {k === nowIdx ? (
              <div style={{ display: "grid", gridTemplateColumns: "18px minmax(0,1fr)", gap: 12, alignItems: "center", paddingBottom: 18 }}>
                <span style={{ borderTop: "1px dotted var(--text-subtle)", marginLeft: 9 }} />
                <span style={{ justifySelf: "start", display: "grid", gap: 4, padding: "8px 12px", borderRadius: "var(--radius-sm)", background: "var(--raised-3, var(--surface-sunken))", border: "1px solid var(--line-1)" }}>
                  <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)", color: "var(--ink-1)" }}>Current price</span>
                  <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{f2(PRICE_NOW)} USDT</span>
                </span>
              </div>
            ) : null}
            {item(r, "r" + k)}
          </React.Fragment>
        ))}
      </div>
    </Panel>
  );
}

const f4 = (n) => n.toFixed(4);
const OR_COLS = "minmax(0,1.1fr) minmax(0,1fr) minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.2fr) 72px";
function OrdersTable() {
  const rows = [{ name: "Take profit", state: "resting", price: f4(TP_PRICE) + " – " + f4(TP_PRICE * 1.005) + " USDT", usdt: 0, qty: QTY, tx: true }]
    .concat(LADDER.map((o) => ({ name: o.i === 0 ? "Base order" : "DCA #" + o.i, state: o.filled ? "filled" : "pending", price: f4(o.price) + " USDT", usdt: o.filled ? o.usdt : 0, qty: o.filled ? o.qty : 0, tx: o.filled })));
  const cell = { font: "var(--weight-medium) var(--text-sm)/1.4 var(--font-sans)", color: "var(--ink-1)" };
  return (
    <Panel title="Orders" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={14} />}>Refresh</Button>}>
      <div className="fl-row__head" style={{ gridTemplateColumns: OR_COLS, alignItems: "center" }}>
        <span>Order</span><span>State</span><span>Price</span><span>USDT</span><span>{TOKEN}</span><span style={{ justifySelf: "end" }}>Actions</span>
      </div>
      {rows.map((r) => (
        <div key={r.name} className="fl-row" style={{ gridTemplateColumns: OR_COLS, cursor: "default", alignItems: "center" }}>
          <span style={{ ...cell, fontWeight: "var(--weight-semibold)" }}>{r.name}</span>
          <span style={{ ...cell, fontWeight: "var(--weight-regular)", color: r.state === "filled" ? "var(--text-muted)" : "var(--ink-1)" }}>{r.state}</span>
          <span style={cell}>{r.price}</span>
          <span style={cell}>{r.usdt ? f2(r.usdt) : 0} USDT</span>
          <span style={cell}>{r.qty ? f6(r.qty) : 0} {TOKEN}</span>
          <span style={{ justifySelf: "end" }}>{r.tx ? <Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>Tx</Button> : <span style={{ color: "var(--text-subtle)" }}>—</span>}</span>
        </div>
      ))}
    </Panel>
  );
}

function RoundHistory() {
  const [page, setPage] = React.useState(0);
  const [open, setOpen] = React.useState(null);
  const pages = Math.ceil(ROUNDS.length / PER_PAGE);
  const list = ROUNDS.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const pageBtn = (on) => ({ cursor: "pointer", minWidth: 28, height: 28, borderRadius: 6, border: "none", background: on ? "var(--raised-3, var(--surface-sunken))" : "transparent", color: on ? "var(--ink-1)" : "var(--text-subtle)", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)" });
  return (
    <Panel title="Round history" right={<span style={mono}>{ROUNDS.length} COMPLETED · REALISED <span style={{ color: REALISED >= 0 ? "var(--profit)" : "var(--loss)" }}>{REALISED >= 0 ? "+" : ""}{f2(REALISED)} USDT</span></span>}>
      <div style={{ padding: "0 20px" }}>
        {list.map((r) => {
          const isOpen = open === r.n;
          return (
            <div key={r.n} style={{ borderBottom: "1px solid var(--line-1)", padding: "16px 0" }}>
              <button type="button" onClick={() => setOpen(isOpen ? null : r.n)} style={{ cursor: "pointer", width: "100%", display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", padding: 0, marginBottom: 14 }}>
                <span style={{ font: "var(--weight-semibold) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>Round {r.n}</span>
                <span style={{ ...mono, padding: "3px 7px", borderRadius: 999, border: "1px solid " + (r.exit === "TP" ? "var(--profit)" : "var(--loss)"), color: r.exit === "TP" ? "var(--profit)" : "var(--loss)" }}>{r.exit === "TP" ? "TAKE PROFIT" : "STOP LOSS"}</span>
                <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, ...mono }}>{r.closed}<span style={{ display: "grid", placeItems: "center", transform: isOpen ? "rotate(90deg)" : "none", transition: "transform 120ms" }}><Icon name="chevron-right" size={12} /></span></span>
              </button>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 16 }}>
                <Stat label="Duration" value={r.dur} />
                <Stat label="Filled DCA orders" value={String(r.filled)} />
                <Stat label="Max DCA orders" value={String(CFG.max)} />
                <Stat label="Round PnL" align="end" tone={r.pnl >= 0 ? "profit" : "loss"} value={(r.pnl >= 0 ? "+" : "") + f2(r.pnl) + " USDT"} />
              </div>
              {isOpen ? (
                <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)", display: "grid", gap: 8 }}>
                  {Array.from({ length: r.filled + 1 }, (_, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 12, font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)", color: "var(--text-muted)" }}>
                      <span>{i === 0 ? "Base order" : "DCA order #" + i}</span><span>Buy {CFG.dca} USDT · filled</span>
                    </div>
                  ))}
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingTop: 8, borderTop: "1px solid var(--line-1)", font: "var(--weight-medium) var(--text-xs)/1.3 var(--font-mono)", color: r.pnl >= 0 ? "var(--profit)" : "var(--loss)" }}>
                    <span>{r.exit === "TP" ? "Take-profit sell" : "Stop-loss sell"}</span><span>{(CFG.base + r.filled * CFG.dca + r.pnl).toFixed(2)} USDT</span>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 4, padding: "12px 16px" }}>
        <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} style={{ ...pageBtn(false), opacity: page === 0 ? 0.35 : 1 }}>‹</button>
        {Array.from({ length: pages }, (_, i) => <button key={i} type="button" onClick={() => setPage(i)} style={pageBtn(i === page)}>{i + 1}</button>)}
        <button type="button" disabled={page === pages - 1} onClick={() => setPage(page + 1)} style={{ ...pageBtn(false), opacity: page === pages - 1 ? 0.35 : 1 }}>›</button>
      </div>
    </Panel>
  );
}

const OCOLS = "minmax(0,1.3fr) 70px minmax(0,1fr) 64px minmax(0,1fr) minmax(0,1.2fr) minmax(0,1fr) 72px";
function OrderHistory() {
  return (
    <Panel title="Order history" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={14} />}>Refresh</Button>}>
      <div className="fl-row__head" style={{ gridTemplateColumns: OCOLS, alignItems: "center" }}>
        <span>Time</span><span>Round</span><span>Order</span><span>Side</span><span>Price</span><span>Amount</span><span>Value</span><span style={{ justifySelf: "end" }}>Tx</span>
      </div>
      {ORDERS.map((o) => (
        <div key={o.tx} className="fl-row" style={{ gridTemplateColumns: OCOLS, cursor: "default", alignItems: "center" }}>
          <span style={{ font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)", color: "var(--text-muted)" }}>{o.t}</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{o.round}</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{o.kind}</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: o.side === "Buy" ? "var(--profit)" : "var(--loss)" }}>{o.side}</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{f2(o.price)}</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{f6(o.qty)} <span style={{ color: "var(--text-subtle)" }}>{TOKEN}</span></span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{f2(o.usdt)} USDT</span>
          <span style={{ justifySelf: "end" }}><Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>Tx</Button></span>
        </div>
      ))}
    </Panel>
  );
}

/* Round price with the ladder drawn in: TP and average cost lines, pending DCA levels, fills. */
function LadderChart() {
  const w = 720, h = 200;
  const pending = LADDER.filter((o) => !o.filled).slice(0, 3);
  const lo = Math.min(...PRICE, ...pending.map((o) => o.price)) - 0.4, hi = Math.max(...PRICE, TP_PRICE) + 0.4;
  const x = (i) => (i / (PRICE.length - 1)) * w;
  const y = (v) => h - ((v - lo) / (hi - lo)) * h;
  const d = PRICE.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const key = (c, t, dash) => <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 14, borderTop: `1.5px ${dash ? "dashed" : "solid"} ${c}` }} />{t}</span>;
  return (
    <Panel title={TOKEN + " / USDT · round 7"} right={<span style={{ font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)", color: "var(--ink-1)" }}>{f2(PRICE_NOW)} USDT</span>} style={{ marginBottom: 16 }}>
      <div style={{ padding: "14px 16px 12px" }}>
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: "100%", height: 210, display: "block" }}>
          <line x1="0" x2={w} y1={y(TP_PRICE)} y2={y(TP_PRICE)} stroke="var(--profit)" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
          <line x1="0" x2={w} y1={y(AVG)} y2={y(AVG)} stroke="var(--ink-2)" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
          {pending.map((o) => <line key={o.i} x1="0" x2={w} y1={y(o.price)} y2={y(o.price)} stroke="var(--cat-yield)" strokeDasharray="2 4" opacity="0.7" vectorEffect="non-scaling-stroke" />)}
          <path d={d} fill="none" stroke="var(--brand)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          {Object.keys(FILL_AT).map((k) => <circle key={k} cx={x(+k)} cy={y(PRICE[+k])} r="4" fill="var(--cat-yield)" stroke="var(--surface-card)" strokeWidth="1.5" />)}
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, ...mono }}>
          <span>02:15 · BASE</span><span>07:52 · DCA #1</span><span>11:08 · DCA #2</span><span>NOW</span>
        </div>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--line-1)" }}>
          {key("var(--profit)", "TAKE PROFIT " + f2(TP_PRICE), true)}
          {key("var(--ink-2)", "AVERAGE COST " + f2(AVG), true)}
          {key("var(--cat-yield)", "NEXT DCA " + f2(pending[0].price), true)}
          <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 999, background: "var(--cat-yield)" }} />FILL</span>
        </div>
      </div>
    </Panel>
  );
}

function EditPanel({ onCancel }) {
  const [step, setStep] = React.useState(CFG.step);
  const [tp, setTp] = React.useState(CFG.tp);
  const [slOn, setSlOn] = React.useState(false);
  const [sl, setSl] = React.useState(15);
  const [slip, setSlip] = React.useState(1);
  return (
    <section style={{ ...card, padding: "20px 22px 22px", display: "grid", gap: 20 }}>
      <div style={{ display: "grid", gap: 6 }}>
        <span style={kicker}>Auto DCA</span>
        <p style={{ font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)", color: "var(--text-muted)", margin: 0 }}>Changes apply from the next order. Order sizes and max DCA orders are locked while a round is open.</p>
      </div>
      <EditGrid cols={4}>
        <Field label="Price drop steps"><Stepper value={step} suffix="%" min={0.5} max={20} step={0.5} onChange={setStep} /></Field>
        <Field label="Take profit"><Stepper value={tp} suffix="%" min={0.5} max={50} step={0.5} onChange={setTp} /></Field>
        <Field label="Stop loss" check checked={slOn} onCheck={setSlOn}>{slOn ? <Stepper value={sl} suffix="%" min={1} max={90} onChange={setSl} /> : null}</Field>
        <Field label="Slippage tolerance"><Stepper value={slip} suffix="%" min={0.5} max={5} step={0.5} onChange={setSlip} /></Field>
      </EditGrid>
      <EditFooter onCancel={onCancel} />
    </section>
  );
}

function DcaDetail({ go }) {
  const [tab, setTab] = React.useState("Orders");
  const [editing, setEditing] = React.useState(false);
  const [showChart, setShowChart] = React.useState(false);
  const unreal = QTY * PRICE_NOW - SPENT;
  return (
    <div className="fl-shell">
      <Button variant="ghost" size="sm" icon={<Icon name="chevron-right" size={14} style={{ transform: "rotate(180deg)" }} />} onClick={go}>My agents</Button>
      <Hero name={"Auto DCA · " + TOKEN} glyph="yield" color="var(--cat-yield)" tint="color-mix(in oklab, var(--cat-yield) 12%, transparent)"
        status="live" session="SESSION 6D 02H LEFT" editing={editing} onEdit={() => setEditing((v) => !v)}
        sub="dca-agent-01-4 · ERC-8004 #340712"
        extraAction={<Button variant="secondary" icon={<Icon name="key" size={15} />}>Renew session</Button>} />
      <MetricRow items={[
        { label: "Total capital", value: f2(TOTAL) + " USDT" },
        { label: "Execution model", value: "TradFi - Auto DCA" },
        { label: "PnL since hire", value: "+11.85 USDT", tone: "profit", note: <span style={{ color: "var(--profit)" }}>+10.5%</span> },
        { label: "Average price", value: <span style={{ color: "#A1A1A1" }}>116.5 USDT</span>, tone: "loss", note: "10 " + TOKEN },
        { label: "Market price", value: <span style={{ color: "#A1A1A1" }}>{f2(PRICE_NOW)} USDT</span> },
      ]} />
      {editing ? <EditPanel onCancel={() => setEditing(false)} /> : (<>
        <CurrentRound onOpen={() => setTab("Ongoing")} />
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
          <SegmentedToggle value={tab} onChange={setTab} options={["Orders", "Ongoing", "Rounds", "Order history", "Run log"]} />
          {tab !== "Run log" ? <span style={{ marginLeft: "auto" }}><Button variant={showChart ? "secondary" : "ghost"} size="sm" icon={<Icon name="yield" size={14} />} onClick={() => setShowChart(!showChart)}>{showChart ? "Hide chart" : "Show chart"}</Button></span> : null}
        </div>
        {tab !== "Run log" && showChart ? <LadderChart /> : null}
        {tab === "Orders" ? <OrdersTable /> : null}
        {tab === "Ongoing" ? <OngoingOrders /> : null}
        {tab === "Rounds" ? <RoundHistory /> : null}
        {tab === "Order history" ? <OrderHistory /> : null}
        {tab === "Run log" ? <Panel title="Run log" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}><RunFeed runs={RUNS} filters={["All cycles", "Succeeded", "Buys", "Sells"]} /></Panel> : null}
      </>)}
    </div>
  );
}

Object.assign(window, { DcaDetail, DcaParts: { CurrentRound, OngoingOrders, OrdersTable, RoundHistory, OrderHistory, LadderChart, RUNS, TOKEN, TOKEN_LOGO, QTY, SPENT, PRICE_NOW, f2, f6 } });
})();
