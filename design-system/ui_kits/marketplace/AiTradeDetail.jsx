/* AI Trade agent detail — imported from the live app (web/components/trade/TradeAgentDetail.tsx),
   USDT-settled (v2) variant: hero, 5 metrics, Open / Closed / Run log / CMC x402 tabs, edit panel. */
(function () {
const { Icon, Button, Num, mono, kicker, card, Panel, Stepper, Field, EditGrid, Select, Amount, EditFooter, Hero, ExpandedChart, RunFeed, MetricRow, SegmentedToggle } = window.TradeKit;

const COLS = "minmax(0,1.35fr) minmax(0,0.7fr) minmax(0,1.25fr) minmax(0,1.15fr) 64px minmax(0,0.95fr) 118px";
const CLOSED_COLS = "minmax(0,1.3fr) minmax(0,1.1fr) minmax(0,0.7fr) minmax(0,1fr) minmax(0,1.2fr) minmax(0,0.95fr) minmax(0,1fr)";

const OPEN = [
  { id: "0x9cb1e…4444", sym: "ASTER", age: "2h 48m", tokens: "1,284.312", total: "21 USDT", price: "0.0164 USDT", plan: ["TP +100% pending", "Stop -50%"],
    pnl: "+6.01 USDT", pct: "+28.62%", tone: "profit", tx: true,
    curve: [0,1.4,-2.1,3.6,2.2,6.4,9.1,7.8,12.4,16,15.1,19,24.4,31.2,40.6,36.4,30.8,27.2,22.1,19.6,17.4,21,19.2,23.4,21.8,25.9,24.2,27.4,25.1,28.6],
    marks: [{ i: 0, kind: "entry" }], stop: -50, foot: ["ENTRY 16:34", "HOLD 168 / 480 MIN"] },
  { id: "0x7a41…c8e2", sym: "LUMI", age: "41m", tokens: "8,912.440", total: "21 USDT", price: "0.0024 USDT", plan: ["LLM decides"],
    pnl: "-1.01 USDT", pct: "-4.81%", tone: "loss", tx: true,
    curve: [0,-1.2,2.4,4.1,2.8,-0.6,-3.4,-1.1,1.8,3.2,1.4,-2.2,-5.1,-3.8,-6.4,-8.1,-6.2,-3.4,-1.8,-4.8],
    marks: [{ i: 0, kind: "entry" }], stop: -50, foot: ["ENTRY 18:41", "HOLD 41 / 480 MIN"] },
];

const CLOSED = [
  { id: "0x11be…7a2", sym: "BLOOM", reason: "take profit", note: "verified fill", held: "3h 41m", tokens: "14,208.10", entry: "21 USDT", exit: "40.19 USDT", pnl: "+19.19 USDT", pct: "+91.38%", tone: "profit" },
  { id: "0xc730…5aa", sym: "LIRA", reason: "stop loss", note: "verified fill", held: "1h 12m", tokens: "2,441.62", entry: "21 USDT", exit: "15.79 USDT", pnl: "-5.21 USDT", pct: "-24.81%", tone: "loss" },
  { id: "0x62d1…f09", sym: "NOVA", reason: "crash stop", note: "two confirmations", held: "2h 05m", tokens: "962.04", entry: "21 USDT", exit: "22.14 USDT", pnl: "+1.14 USDT", pct: "+5.43%", tone: "profit" },
  { id: "0xab84…331", sym: "KITE", reason: "max hold", held: "8h 00m", tokens: "509.88", entry: "21 USDT", exit: "—", pnl: "—", pct: "—", tone: "flat" },
];

const RUNS = [
  { id: "r-4821", tone: "ok", label: "Buy execution committed", counts: "6 shortlisted · 1 buy attempts · 0 closed · 2 skipped/refused", time: "4 minutes ago",
    meta: "21 Sep 2026, 19:18:02 · Run r-4821", raw: "entered;candidates=6;refusals=2",
    events: [
      { stage: "screen", t: "0.8", code: "shortlisted", reason: "6 of 41 candidates passed liquidity, age and holder filters." },
      { stage: "entry llm", t: "3.4", code: "buy", token: "ASTER", confidence: 72, model: "0gm-1.0-35b-a3b", reason: "Volume expansion with a reclaimed range high; risk sized to the min entry." },
      { stage: "route", t: "4.1", code: "route selected", reason: "PancakeSwap V3 · USDT → ASTER · 0.3% pool · 1.4% price impact." },
      { stage: "buy", t: "6.9", code: "committed", token: "ASTER", reason: "21 USDT filled, verified against the recorded position amount." },
    ] },
  { id: "r-4820", tone: "quiet", label: "LLM chose to wait", counts: "4 shortlisted · 0 buy attempts · 0 closed · 4 skipped/refused", time: "19 minutes ago",
    meta: "21 Sep 2026, 19:03:11 · Run r-4820", raw: "llm-hold;candidates=4;refusals=4",
    events: [
      { stage: "entry llm", t: "2.9", code: "hold", confidence: 38, model: "0gm-1.0-35b-a3b", reason: "No candidate cleared the confidence floor; two were inside a post-listing blackout." },
    ] },
  { id: "r-4819", tone: "failed", label: "No usable buy route", counts: "3 shortlisted · 1 buy attempts · 0 closed · 1 skipped/refused", time: "34 minutes ago",
    meta: "21 Sep 2026, 18:48:44 · Run r-4819", raw: "no-route;candidates=3",
    events: [
      { stage: "entry llm", t: "3.1", code: "buy", token: "VELO", confidence: 64, model: "0gm-1.0-35b-a3b" },
      { stage: "route", t: "4.4", code: "no route", token: "VELO", reason: "Quoted impact above the 3% slippage tolerance on every candidate pool." },
    ] },
];

const CMC_LOG = [
  { time: "19:18:04", endpoint: "/v1/news/latest", cost: "0.004 USDT", status: "settled", note: "12 articles · ASTER, LUMI" },
  { time: "19:03:12", endpoint: "/v1/news/latest", cost: "0.004 USDT", status: "settled", note: "9 articles" },
  { time: "18:48:46", endpoint: "/v1/news/latest", cost: "0.004 USDT", status: "settled", note: "11 articles" },
  { time: "18:33:09", endpoint: "/v1/news/latest", cost: "—", status: "refused", note: "quote meter unreadable — cycle continued without news" },
];

function TabBar({ tab, setTab }) {
  return <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
    <SegmentedToggle value={tab} onChange={setTab} options={["Open Positions", "Closed Positions", "Run log", "CMC x402"]} />
  </div>;
}

function OpenTable({ rows }) {
  const [open, setOpen] = React.useState(null);
  return (
    <Panel right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={14} />}>Refresh</Button>} title="Open Positions">
      <div className="fl-row__head" style={{ gridTemplateColumns: COLS, alignItems: "center" }}>
        <span>Position</span><span>Age</span><span>Size</span><span>Exit plan</span><span style={{ justifySelf: "center" }}>Chart</span><span style={{ justifySelf: "end" }}>Unrealised</span><span style={{ justifySelf: "end" }}>Actions</span>
      </div>
      {rows.map((p) => (
        <React.Fragment key={p.id}>
          <div className="fl-row" style={{ gridTemplateColumns: COLS, cursor: "default", alignItems: "start" }}>
            <span style={{ display: "grid", gap: 4, alignContent: "start" }}>
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{p.sym} / USDT</span>
              <span style={mono}>{p.id}</span>
            </span>
            <span style={{ font: "var(--weight-regular) var(--text-xs)/1.1 var(--font-mono)", color: "var(--text-muted)" }}>{p.age}</span>
            <span style={{ display: "grid", gap: 6, alignContent: "start" }}>
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{p.tokens} <span style={{ color: "var(--text-subtle)" }}>{p.sym}</span></span>
              <span style={mono}>{p.total} total</span>
              <span style={mono}>@ {p.price} / {p.sym}</span>
            </span>
            <span style={{ display: "grid", gap: 5, alignContent: "start" }}>
              {p.plan.map((line, i) => (
                <span key={line} style={{ display: "flex", alignItems: "center", gap: 7, font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: i === 0 ? "var(--ink-1)" : "var(--text-subtle)", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
                  <i style={{ width: 7, height: 7, borderRadius: 999, flex: "0 0 auto", background: i === 0 ? window.TradeKit.YELLOW : "var(--line-3)" }} />{line.toUpperCase()}
                </span>
              ))}
            </span>
            <button type="button" onClick={() => setOpen(open === p.id ? null : p.id)} aria-label={"Chart for " + p.sym} aria-pressed={open === p.id}
              style={{ display: "grid", placeItems: "center", justifySelf: "center", width: 32, height: 32, padding: 0, borderRadius: "var(--radius-sm)", cursor: "pointer", background: open === p.id ? "var(--raised-3)" : "transparent", border: "1px solid " + (open === p.id ? "var(--line-3)" : "transparent"), color: open === p.id ? "var(--ink-1)" : "var(--text-muted)" }}>
              <Icon name="yield" size={22} />
            </button>
            <span style={{ display: "grid", gap: 4, justifyItems: "end", alignContent: "start" }}>
              <Num value={p.pnl} tone={p.tone} size="sm" />
              <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: p.tone === "loss" ? "var(--loss)" : "var(--profit)" }}>{p.pct}</span>
            </span>
            <span style={{ display: "flex", gap: 8, justifySelf: "end" }}>
              <Button variant="danger" size="sm">Sell</Button>
              <Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>Tx</Button>
            </span>
          </div>
          {open === p.id ? <ExpandedChart title={`${p.sym} / USDT open position`} pct={p.pct} tone={p.tone} curve={p.curve} marks={p.marks} stop={p.stop} foot={p.foot} /> : null}
        </React.Fragment>
      ))}
    </Panel>
  );
}

function ClosedTable() {
  return (
    <Panel title="Closed Positions" right={<span style={mono}>38 CLOSED · 64% WIN RATE · NET +126.40 USDT</span>}>
      <div className="fl-row__head" style={{ gridTemplateColumns: CLOSED_COLS }}>
        <span>Position</span><span>Exit reason</span><span>Held</span><span>Size</span><span>Entry / exit</span><span style={{ justifySelf: "end" }}>Realised</span><span style={{ justifySelf: "end" }}>Transactions</span>
      </div>
      {CLOSED.map((c) => (
        <div key={c.id} className="fl-row" style={{ gridTemplateColumns: CLOSED_COLS, cursor: "default", alignItems: "center" }}>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{c.sym} / USDT</span>
            <span style={mono}>{c.id}</span>
          </span>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 7, font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--ink-1)", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
              <i style={{ width: 7, height: 7, borderRadius: 999, flex: "0 0 auto", background: c.tone === "loss" ? "var(--loss)" : c.tone === "flat" ? "var(--line-3)" : window.TradeKit.YELLOW }} />{c.reason.toUpperCase()}
            </span>
            {c.note ? <span style={mono}>{c.note}</span> : null}
          </span>
          <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-muted)" }}>{c.held}</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{c.tokens} <span style={{ color: "var(--text-subtle)" }}>{c.sym}</span></span>
          <span style={{ display: "grid", gap: 5 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{c.entry}</span>
            <span style={mono}>→ {c.exit}</span>
          </span>
          <span style={{ display: "grid", gap: 4, justifyItems: "end" }}>
            <Num value={c.pnl} tone={c.tone} size="sm" />
            <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: c.tone === "loss" ? "var(--loss)" : c.tone === "flat" ? "var(--text-subtle)" : "var(--profit)" }}>{c.pct}</span>
          </span>
          <span style={{ display: "flex", gap: 10, justifySelf: "end", ...mono }}>
            <a href="https://bscscan.com" target="_blank" rel="noreferrer" style={{ display: "flex", gap: 4, alignItems: "center" }}>Buy<Icon name="external" size={11} /></a>
            {c.exit === "—" ? <span>Sell —</span> : <a href="https://bscscan.com" target="_blank" rel="noreferrer" style={{ display: "flex", gap: 4, alignItems: "center" }}>Sell<Icon name="external" size={11} /></a>}
          </span>
        </div>
      ))}
    </Panel>
  );
}

function CmcPanel() {
  const [amount, setAmount] = React.useState("2");
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Panel title="CMC Agent Hub x402" right={<span style={mono}>READY</span>}>
        <div style={{ padding: "16px 20px 20px", display: "grid", gap: 16 }}>
          <div style={{ display: "flex", gap: 22, flexWrap: "wrap", ...mono, letterSpacing: 0 }}>
            <span>Remaining <b style={{ color: "var(--ink-1)" }}>1.42 USDT</b></span>
            <span>Authorized <b style={{ color: "var(--ink-1)" }}>2 USDT</b></span>
            <span>Spent this session <b style={{ color: "var(--ink-1)" }}>0.58 USDT</b></span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "220px max-content", gap: 12, alignItems: "end" }}>
            <Field label="Renew data budget"><Amount value={amount} onChange={setAmount} unit="USDT" /></Field>
            <Button variant="secondary">Renew data budget</Button>
          </div>
          <p style={{ font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)", color: "var(--text-muted)", margin: 0, maxWidth: 640, textWrap: "pretty" }}>
            A separate finite USDT data allowance in the agent wallet. It does not give the trading session authority over that allowance. A compromised trading key could clear (not spend) this allowance; top it up again if that happens.
          </p>
        </div>
      </Panel>
      <Panel title="CMC log" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}>
        <div className="fl-row__head" style={{ gridTemplateColumns: "110px minmax(0,1fr) 130px 110px minmax(0,1.4fr)" }}>
          <span>Time</span><span>Endpoint</span><span>Cost</span><span>Status</span><span>Result</span>
        </div>
        {CMC_LOG.map((r, i) => (
          <div key={i} className="fl-row" style={{ gridTemplateColumns: "110px minmax(0,1fr) 130px 110px minmax(0,1.4fr)", cursor: "default", alignItems: "center" }}>
            <span style={mono}>{r.time}</span>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{r.endpoint}</span>
            <span style={{ font: "var(--weight-regular) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{r.cost}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 7, ...mono, textTransform: "uppercase" }}><i style={{ width: 7, height: 7, borderRadius: 999, background: r.status === "settled" ? "var(--brand)" : "var(--warn)" }} />{r.status}</span>
            <span style={{ font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)", color: "var(--text-muted)" }}>{r.note}</span>
          </div>
        ))}
      </Panel>
    </div>
  );
}

function EditPanel({ onCancel }) {
  const [tp, setTp] = React.useState(100);
  const [sl, setSl] = React.useState(-50);
  const [hold, setHold] = React.useState(480);
  const [holdOn, setHoldOn] = React.useState(true);
  const [slip, setSlip] = React.useState(3);
  const [news, setNews] = React.useState(true);
  return (
    <section style={{ ...card, padding: "20px 22px 22px", display: "grid", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 20, flexWrap: "wrap" }}>
        <div style={{ display: "grid", gap: 6 }}>
          <span style={kicker}>Execution model</span>
          <p style={{ font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)", color: "var(--text-muted)", margin: 0 }}>Live deployment settings. Only the controls enabled below can change.</p>
        </div>
        <button type="button" onClick={onCancel} style={{ marginLeft: "auto", background: "transparent", border: "none", cursor: "pointer", ...mono, textDecoration: "underline", textUnderlineOffset: 3 }}>Reset parameters to defaults</button>
      </div>

      <span style={kicker}>Settlement</span>
      <EditGrid cols={4}>
        <Field label="Settlement asset"><Amount value="USDT" readOnly unit="v2" /></Field>
        <Field label="Min entry"><Amount value="10" unit="USDT" onChange={() => {}} /></Field>
        <Field label="Max entry"><Amount value="21" unit="USDT" onChange={() => {}} /></Field>
        <Field label="Principal capital" note="Signed principal ceiling; change requires the hire authority path."><Amount value="500" readOnly unit="USDT" /></Field>
      </EditGrid>

      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", padding: "14px 16px", border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)" }}>
        <label style={{ display: "flex", alignItems: "center", gap: 9, font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>
          <input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} style={{ accentColor: "var(--brand)", width: 14, height: 14 }} />CMC Agent Hub x402
        </label>
        {news ? <span style={{ width: 170 }}><Amount value="2" readOnly unit="USDT" /></span> : null}
        <small style={{ ...mono, letterSpacing: 0, maxWidth: 420, lineHeight: 1.45 }}>{news ? "Budget top-ups use the owner action on the CMC x402 tab; the signed total stays 2 USDT." : "Off — no paid data request."}</small>
      </div>

      <label style={{ display: "flex", alignItems: "center", gap: 9, font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>
        <input type="checkbox" defaultChecked style={{ accentColor: "var(--brand)", width: 14, height: 14 }} />No re-entry
      </label>

      <span style={kicker}>Exit</span>
      <EditGrid cols={3}>
        <Field label="Take profit" check checked onCheck={() => {}}><Stepper value={tp} suffix="%" min={1} max={100} onChange={setTp} /></Field>
        <Field label="Stop loss" check checked onCheck={() => {}}><Stepper value={sl} suffix="%" min={-100} max={-1} onChange={setSl} /></Field>
        <Field label="Max holding time" check checked={holdOn} onCheck={setHoldOn}
          note={holdOn ? undefined : "No time limit — the model decides when to exit; take profit or stop loss still apply."}>
          {holdOn ? <Stepper value={hold} suffix="min" min={1} max={10080} onChange={setHold} /> : null}
        </Field>
        <Field label="Crash protection" check checked onCheck={() => {}} note="Two comparable price observations confirm a protective exit." />
      </EditGrid>

      <span style={kicker}>Risk and execution</span>
      <EditGrid cols={3}>
        <Field label="Slippage tolerance" note="Between 0.5% and 5%."><Stepper value={slip} suffix="%" min={0.5} max={5} step={0.5} onChange={setSlip} /></Field>
        <Field label="Primary model"><Select value="0gm" onChange={() => {}} options={[{ value: "0gm", label: "0gm-1.0-35b-a3b" }, { value: "glm", label: "glm-5.3-flash" }]} /></Field>
        <Field label="Fallback model"><Select value="glm" onChange={() => {}} options={[{ value: "glm", label: "glm-5.3-flash" }, { value: "0gm", label: "0gm-1.0-35b-a3b" }]} /></Field>
      </EditGrid>

      <EditFooter onCancel={onCancel} />
    </section>
  );
}

function AiTradeDetail({ go }) {
  const [tab, setTab] = React.useState("Open Positions");
  const [editing, setEditing] = React.useState(false);
  return (
    <div className="fl-shell">
      <Button variant="ghost" size="sm" icon={<Icon name="chevron-right" size={14} style={{ transform: "rotate(180deg)" }} />} onClick={go}>My agents</Button>
      <Hero name="AI Stocks Trader" glyph="yield" color="var(--cat-yield)" tint="color-mix(in oklab, var(--cat-yield) 12%, transparent)"
        status="live" session="SESSION 6D 4H LEFT" editing={editing} onEdit={() => setEditing((v) => !v)}
        sub="trade-agent-04-7 · ERC-8004 #340612 · session key 0x7a41…c8e2"
        extraAction={<Button variant="secondary" icon={<Icon name="key" size={15} />}>Renew session</Button>} />
      <div style={{ ...mono, letterSpacing: 0, marginBottom: 4 }}>New entries stop 12 hours before the session ends; open positions still exit.</div>
      <MetricRow items={[
        { label: "Delegated", value: "500 USDT" },
        { label: "Execution model", value: "Runner hunter", note: "LLM model: 0gm-1.0-35b-a3b · 0G Compute" },
        { label: "PnL since hire", value: "+12.84 USDT", tone: "profit", note: "+2.57%" },
        { label: "Win rate", value: "64%", note: "24/38 wins · gross" },
        { label: "Open positions", value: "2 / 3", note: "1 slot free" },
      ]} />
      {editing ? <EditPanel onCancel={() => setEditing(false)} /> : (<>
        <TabBar tab={tab} setTab={setTab} />
        {tab === "Open Positions" ? <OpenTable rows={OPEN} /> : null}
        {tab === "Closed Positions" ? <ClosedTable /> : null}
        {tab === "Run log" ? <Panel title="Run log" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}><RunFeed runs={RUNS} /></Panel> : null}
        {tab === "CMC x402" ? <CmcPanel /> : null}
      </>)}
    </div>
  );
}

Object.assign(window, { AiTradeDetail });
})();
