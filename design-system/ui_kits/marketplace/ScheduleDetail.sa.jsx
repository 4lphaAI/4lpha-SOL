/* Schedule buy agent detail — imported from the live app (web/components/trade/TradeAgentDetail.tsx,
   `schedule` branch). One progress card carries the cycle state; charts toggle above the buys table. */
(function () {
const { Icon, Button, Num, mono, kicker, card, Panel, Stepper, Field, EditGrid, Select, EditFooter, Hero, PositionChart, RunFeed, MetricRow, SegmentedToggle } = window.TradeKit;

const TOKEN = "SPCXB";
const TOKEN_LOGO = (window.__resources && window.__resources.pBstocks) || ((window.__resources&&window.__resources["sa_assets_protocols_bstocks_png"])||"../../assets/protocols/bstocks.png");
const COLS = "68px minmax(0,1.15fr) minmax(0,1.15fr) minmax(0,1.05fr) minmax(0,1fr) 92px";

const BUYS = [
  { cycle: 7, id: "0x3d90…11a4", when: "21 Sep · 05:20", age: "14h 02m", tokens: "0.211704", spent: "25 USDT", price: "118.09", value: "25.62 USDT" },
  { cycle: 6, id: "0x8c12…7fe1", when: "20 Sep · 05:20", age: "1d 14h", tokens: "0.209886", spent: "25 USDT", price: "119.11", value: "25.41 USDT" },
];

/* Venue price across the last seven cycles, with the buys that filled on it. */
const PRICE = [121.4,120.8,119.9,120.6,119.4,118.2,118.9,119.11,119.6,120.2,119.4,118.6,117.9,118.09,118.4,119.1,118.7,119.3,120.1,121.0];
const PRICE_MARKS = [{ i: 7, kind: "entry" }, { i: 13, kind: "entry" }];

const RUNS = [
  { id: "s-2214", tone: "ok", label: "Buy execution committed", counts: "Cycle 7 of 20 · 1 buy committed", time: "14 hours ago",
    meta: "21 Sep 2026, 05:20:04 · Run s-2214", raw: "entered;cycle=7",
    events: [
      { stage: "schedule gate", t: "0.4", code: "cycle due", reason: "Cycle 7 of 20 · market open · NAV premium +0.42% inside the 1.5% limit." },
      { stage: "route", t: "1.2", code: "route selected", token: TOKEN, reason: "PancakeSwap V3 · USDT → " + TOKEN + " · 0.05% pool · 0.21% price impact." },
      { stage: "buy", t: "3.8", code: "committed", token: TOKEN, reason: "25 USDT filled for 0.211704 " + TOKEN + ", verified on chain." },
    ] },
  { id: "s-2213", tone: "quiet", label: "Postponed: NAV premium too high", counts: "Cycle skipped · resumes next cycle", time: "1 day ago",
    meta: "20 Sep 2026, 05:20:02 · Run s-2213", raw: "schedule-premium-too-high;premiumBps=189",
    events: [
      { stage: "schedule gate", t: "0.5", code: "premium too high", token: TOKEN, reason: "Venue quote sat +1.89% over NAV. The buy is skipped for this period; the schedule resumes at the next cycle." },
    ] },
  { id: "s-2212", tone: "quiet", label: "Postponed: US market closed", counts: "Cycle skipped · resumes next cycle", time: "2 days ago",
    meta: "19 Sep 2026, 05:20:03 · Run s-2212", raw: "schedule-market-closed",
    events: [
      { stage: "schedule gate", t: "0.3", code: "market closed", reason: "Market hours only is on and the US session was closed. Exchange holidays are not modelled." },
    ] },
];

function TokenCell({ small }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <img src={TOKEN_LOGO} alt="" style={{ width: 26, height: 26, borderRadius: 999, flex: "0 0 auto", background: "var(--raised-3)" }} />
      <span style={{ display: "grid", gap: 4 }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{TOKEN} / USDT</span>
        <span style={mono}>{small}</span>
      </span>
    </span>
  );
}

/** Budget + cycle state in one card: spend bar, cycle ticks, next buy. */
function ProgressCard() {
  const done = 7, planned = 20, postponed = 3;
  return (
    <section style={{ ...card, display: "grid", gridTemplateColumns: "minmax(0,1.9fr) minmax(240px,0.9fr)", gridTemplateRows: "auto auto", marginBottom: 18 }}>
      <div style={{ gridColumn: 1, gridRow: 1, padding: "20px 24px 16px", display: "grid", gap: 16, alignContent: "start", height: 70 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <span style={{ font: "var(--weight-semibold) var(--text-3xl)/1 var(--font-mono)", color: "var(--ink-1)" }}>175</span>
          <span style={{ font: "var(--weight-regular) var(--text-lg)/1 var(--font-mono)", color: "var(--text-subtle)" }}>/ 500 USDT spent</span>
          <span style={{ ...mono, marginLeft: "auto", fontWeight: 600, fontSize: 14, color: "var(--ink-1)" }}>25 USDT PER BUY · DAILY · UNTIL BUDGET IS SPENT</span>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "flex", gap: 3, height: 10 }}>
            {Array.from({ length: planned }, (_, i) => (
              <i key={i} style={{ flex: 1, borderRadius: 2, background: i < done ? "var(--brand)" : "var(--raised-3)" }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", ...mono }}>
            <span>{done} OF {planned} BUYS DONE</span>
          </div>
        </div>
      </div>
      <div style={{ gridColumn: 1, gridRow: 2, padding: "14px 24px 18px", borderTop: "1px solid var(--line-1)", display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
        <span style={{ ...mono, fontWeight: 600, fontSize: 14, color: "var(--ink-1)" }}>REMAINING 325 USDT</span>
      </div>
      <div style={{ gridColumn: 2, gridRow: 1, borderLeft: "1px solid var(--line-1)", background: "var(--surface-sunken)", padding: "20px 24px 16px", display: "grid", gap: 8, alignContent: "start", height: 70 }}>
        <span style={kicker}>Next buy</span>
        <strong style={{ font: "var(--weight-semibold) var(--text-2xl, var(--text-xl))/1 var(--font-mono)", color: "var(--ink-1)" }}>in 14h 22m</strong>
      </div>
      <div style={{ gridColumn: 2, gridRow: 2, borderLeft: "1px solid var(--line-1)", background: "var(--surface-sunken)", borderTop: "1px solid var(--line-1)", padding: "14px 24px 18px", display: "grid", gap: 7, alignContent: "start" }}>
        <span style={kicker}>Execution model</span>
        <strong style={{ font: "var(--weight-medium) var(--text-lg)/1.2 var(--font-mono)", color: "var(--ink-1)" }}>TradFi · Schedule Buy</strong>
      </div>
    </section>
  );
}

function PriceChart() {
  return (
    <Panel title={TOKEN + " / USDT venue price"} right={<>
      <span style={{ ...mono, display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 8, height: 8, borderRadius: 999, background: "var(--ink-2)" }} />SCHEDULED BUY</span>
      <span style={{ font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)", color: "var(--ink-1)" }}>121.00 USDT</span>
    </>} style={{ marginBottom: 16 }}>
      <div style={{ padding: "14px 16px 12px" }}>
        <PositionChart curve={PRICE} marks={PRICE_MARKS} stop={0} min={116} max={123} />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, ...mono }}>
          <span>15 SEP</span><span>18 SEP</span><span>20 SEP · BUY</span><span>21 SEP · BUY</span><span>NOW</span>
        </div>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--line-1)", ...mono }}>
          <span>AVERAGE PRICE PAID 118.06 USDT</span><span>NAV PREMIUM +0.42%</span><span>PREMIUM LIMIT 1.5%</span><span>MARKET HOURS ONLY</span>
        </div>
      </div>
    </Panel>
  );
}

function BuysTable() {
  return (
    <Panel right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={14} />}>Refresh</Button>}>
      <div className="fl-row__head" style={{ gridTemplateColumns: COLS, alignItems: "center" }}>
        <span>Cycle</span><span>Token</span><span>TIME</span><span>Size</span><span>FILL PRICE</span><span style={{ justifySelf: "end" }}>Tx</span>
      </div>
      {BUYS.map((p) => (
        <div key={p.id} className="fl-row" style={{ gridTemplateColumns: COLS, cursor: "default", alignItems: "center" }}>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{p.cycle} <span style={{ color: "var(--text-subtle)" }}>/ 20</span></span>
          <TokenCell small={p.id} />
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{p.when}</span>
            <span style={mono}>{p.age} AGO</span>
          </span>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{p.tokens} <span style={{ color: "var(--text-subtle)" }}>{TOKEN}</span></span>
            <span style={mono}>{p.spent}</span>
          </span>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{p.price} USDT</span>
          </span>
          <span style={{ justifySelf: "end" }}><Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>Tx</Button></span>
        </div>
      ))}
    </Panel>
  );
}

function EditPanel({ onCancel }) {
  const [freq, setFreq] = React.useState("86400");
  const [slip, setSlip] = React.useState(1);
  const [premium, setPremium] = React.useState(1.5);
  const [hours, setHours] = React.useState(true);
  const [endKind, setEndKind] = React.useState("budget");
  const [runs, setRuns] = React.useState(20);
  return (
    <section style={{ ...card, padding: "20px 22px 22px", display: "grid", gap: 20 }}>
      <div style={{ display: "grid", gap: 6 }}>
        <span style={kicker}>Schedule buy</span>
        <p style={{ font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)", color: "var(--text-muted)", margin: 0 }}>Live deployment settings. Only the controls enabled below can change.</p>
      </div>
      <EditGrid cols={3}>
        <Field label="Frequency" note="Cycles keep counting from the hire time under the new frequency; the signed BNB cap does not change.">
          <Select value={freq} onChange={setFreq} options={[{ value: "3600", label: "1 hour" }, { value: "14400", label: "4 hours" }, { value: "28800", label: "8 hours" }, { value: "43200", label: "12 hours" }, { value: "86400", label: "Daily" }]} />
        </Field>
        <Field label="Slippage tolerance" note="Between 0.5% and 5%."><Stepper value={slip} suffix="%" min={0.5} max={5} step={0.5} onChange={setSlip} /></Field>
        <Field label="Max premium to NAV" note="Between 0.5% and 1.5%; the platform never buys above +1.5% regardless."><Stepper value={premium} suffix="%" min={0.5} max={1.5} step={0.1} onChange={setPremium} /></Field>
        <Field label="Market hours only" check checked={hours} onCheck={setHours} note="Exchange holidays are not modelled." />
      </EditGrid>
      <span style={kicker}>Finish</span>
      <EditGrid cols={3}>
        <Field label="End rule">
          <Select value={endKind} onChange={setEndKind} options={[{ value: "budget", label: "Run until the budget is spent" }, { value: "date", label: "Run until a date" }, { value: "runs", label: "Run a set number of times" }]} />
        </Field>
        {endKind === "date" ? <Field label="End date"><input type="date" defaultValue="2026-12-31" style={window.TradeKit.inputStyle} /></Field> : null}
        {endKind === "runs" ? <Field label="Number of runs"><Stepper value={runs} suffix="runs" min={1} max={1000} onChange={setRuns} /></Field> : null}
      </EditGrid>
      <EditFooter onCancel={onCancel} />
    </section>
  );
}

function ScheduleDetail({ go }) {
  const [tab, setTab] = React.useState("Buys");
  const [editing, setEditing] = React.useState(false);
  const [showChart, setShowChart] = React.useState(false);
  return (
    <div className="fl-shell">
      <Button variant="ghost" size="sm" icon={<Icon name="chevron-right" size={14} style={{ transform: "rotate(180deg)" }} />} onClick={go}>My agents</Button>
      <Hero name={"Schedule buy · " + TOKEN} glyph="clock" color="var(--cat-yield)" tint="color-mix(in oklab, var(--cat-yield) 12%, transparent)"
        status="live" session="SESSION 5D 11H LEFT" editing={editing} onEdit={() => setEditing((v) => !v)}
        sub="sched-agent-02-1 · ERC-8004 #340655"
        extraAction={<Button variant="secondary" icon={<Icon name="key" size={15} />}>Renew session</Button>} />
      <div style={{ height: 8 }} />
      <ProgressCard />
      <MetricRow items={[
        { label: "Delegated", value: "500 USDT" },
        { label: "Holdings", value: "1.482041 " + TOKEN, note: "≈ 178.94 USDT" },
        { label: "PnL since hire", value: "+3.94 USDT", tone: "profit", note: <span style={{ color: "var(--profit)" }}>+0.79%</span> },
        { label: "Average price", value: "118.06 USDT" },
        { label: "Market price", value: "121.00 USDT", note: <span style={{ color: "var(--text-subtle)" }}></span> },
      ]} />
      {editing ? <EditPanel onCancel={() => setEditing(false)} /> : (<>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
          <SegmentedToggle value={tab} onChange={setTab} options={["Buys", "Run log"]} />
        </div>
        {tab === "Buys" ? <div style={{ display: "flex", marginBottom: 12 }}><Button variant={showChart ? "secondary" : "ghost"} size="sm" icon={<Icon name="yield" size={14} />} onClick={() => setShowChart(!showChart)}>{showChart ? "Hide chart" : "Show chart"}</Button></div> : null}
        {tab === "Buys" ? <>{showChart ? <PriceChart /> : null}<BuysTable /></> : null}
        {tab === "Run log" ? <Panel title="Run log" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}><RunFeed runs={RUNS} filters={["All cycles", "Succeeded", "Postponed", "Buys"]} /></Panel> : null}
      </>)}
    </div>
  );
}

Object.assign(window, { ScheduleDetail });
})();
