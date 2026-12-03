(function () {
const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
const Icon = (p) => { const C = NS().Icon; return C ? React.createElement(C, p) : null; };
const Button = (p) => { const C = NS().Button; return C ? React.createElement(C, p) : null; };
const StatusBadge = (p) => { const C = NS().StatusBadge; return C ? React.createElement(C, p) : null; };

const HEALTH = "var(--cat-health)";
const mono = { font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", letterSpacing: "0.04em" };
const label = { font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", letterSpacing: "0.06em", textTransform: "uppercase" };
const val = { font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" };
const body = { font: "var(--weight-regular) var(--text-sm)/1.2 var(--font-sans)", color: "var(--text-muted)" };

/** Nothing is invented: every unsourced cell renders a dash and says why. */
function Dash({ reason }) {
  return (
    <span style={{ display: "grid", gap: 4, justifyItems: "end" }}>
      <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--text-subtle)" }}>—</span>
      <span style={{ ...mono, textAlign: "right" }}>{reason}</span>
    </span>
  );
}

const HF = { now: 1.49, trigger: 1.40, target: 1.50, distance: "+49.1%" };

const MARKETS = [
  { symbol: "BNB", vToken: "vBNB", supply: "0.02", borrow: "0", collateral: true, lt: "80%", pinned: false },
  { symbol: "USDT", vToken: "vUSDT", supply: "0", borrow: "8.0004", collateral: true, lt: "80%", pinned: true },
];

const CONDITIONS = [];

const RESCUES = [
  { time: "09:41", kind: "repay", market: "vUSDT", amount: "240.00 USDT", before: 1.18, after: 1.62, effect: "changed", note: "Reached your 1.50 target", tx: "0x11be…7a2" },
  { time: "06:20", kind: "repay", market: "vUSDT", amount: "90.00 USDT", before: 1.19, after: 1.38, effect: "partial", note: "Partial — reserve capacity was 90.00 USDT", tx: "0x84c1…0d5" },
  { time: "12 Jun", kind: "arm", market: null, amount: "0.8000 BNB supplied to Venus", before: null, after: null, effect: "armed", note: "Swapped to USDT and minted vUSDT", tx: "0x36ac…91e" },
];

const RULES = [
  ["Max per repay", "7.99 USDT"], ["Cooldown", "300 s"], ["Gas reserved for", "6 repays"],
  ["Checks every", "30 s"], ["Reserve split", "20% BNB"],
];

function Panel({ title, right, children, fill }) {
  return (
    <section style={{ border: "1px solid var(--border-card)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", overflow: "hidden", display: fill ? "flex" : "block", flexDirection: "column", height: fill ? "100%" : undefined }}>
      {title ? (
        <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--line-1)" }}>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{title}</span>
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14 }}>{right}</span>
        </header>
      ) : null}
      {children}
    </section>
  );
}

/** Current factor placed on its own thresholds — no time series, nothing beyond the snapshot. */
function HealthScale() {
  const lo = 1.0, hi = 2.0;
  const at = (v) => ((v - lo) / (hi - lo)) * 100;
  const zones = [
    { from: 1.0, to: 1.20, color: "var(--loss)", op: 0.5, k: "risk", cap: "DANGER 1.00 – 1.20" },
    { from: 1.20, to: HF.target, color: "var(--warn)", op: 0.5, k: "act", cap: "AGENT REPAYS 1.40" },
    { from: HF.target, to: hi, color: "var(--profit)", op: 0.42, k: "safe", cap: "SAFE 1.50 AND UP" },
  ];
  const ticks = [
    { k: "trigger", v: HF.trigger, color: "var(--warn)", cap: "TRIGGER 1.40" },
    { k: "target", v: HF.target, color: "var(--profit)", cap: "TARGET 1.50" },
    { k: "you", v: HF.now, color: "var(--ink-1)", cap: "YOU 1.49" },
  ];
  return (
    <div style={{ padding: "18px 20px 16px" }}>
      <div style={{ position: "relative", height: 16 }}>
        {[{ v: 1.0, t: "<1", j: "flex-start" }, { v: 1.2, t: "1.2", j: "center" }, { v: 1.5, t: "1.5", j: "center" }, { v: 2.0, t: ">2", j: "flex-end" }].map((m) => (
          <span key={m.t} style={{ position: "absolute", left: at(m.v) + "%", top: 0, transform: m.j === "flex-start" ? "none" : m.j === "flex-end" ? "translateX(-100%)" : "translateX(-50%)", ...mono }}>{m.t}</span>
        ))}
      </div>
      <div style={{ position: "relative", display: "flex", height: 14, borderRadius: 3, overflow: "hidden" }}>
        {zones.map((z) => <i key={z.k} style={{ width: (at(z.to) - at(z.from)) + "%", background: z.color, opacity: z.op }} />)}
        {ticks.map((t) => <i key={t.k} style={{ position: "absolute", left: at(t.v) + "%", top: 0, bottom: 0, width: 2, marginLeft: -1, background: t.color }} />)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 10 }}>
        {ticks.map((t) => (
          <span key={t.k} style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <i style={{ width: 2, height: 12, background: t.color }} />
            <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: t.color, letterSpacing: "0.03em" }}>{t.cap}</span>
          </span>
        ))}
      </div>
      <p style={{ font: "var(--weight-regular) var(--text-md)/1.6 var(--font-sans)", color: "var(--text-muted)", margin: "16px 0 0", textWrap: "pretty" }}>
        Health factor is your collateral, discounted by each asset's liquidation threshold, divided by what you owe.
        At <b style={{ color: "var(--ink-1)" }}>1.00</b> Venus can liquidate you. This guard repays your debt when the factor sits below <b style={{ color: "var(--ink-1)" }}>1.40</b> for two finalized reads one worker interval apart, and stops once it is back at <b style={{ color: "var(--ink-1)" }}>1.50</b>. An account already liquidatable races bots and usually loses.
      </p>
    </div>
  );
}

function HealthPanel() {
  const facts = [
    ["Net APY", "+2.41%", null, "Supply interest minus borrow cost, across your account and the agent reserve."],
    ["Daily earning", "<$0.01", null, "Net interest per day at today's rate. Under a cent shows as <$0.01."],
    ["Total supply", "$26.41", null, "All supply on Venus: your collateral plus the agent reserve."],
    ["Total borrowed", "$8.00", null, "All debt on Venus, pinned markets and not."],
  ];
  const apyTone = facts[0][1].trim().startsWith("-") ? "var(--loss)" : "var(--profit)";
  return (
    <Panel fill title="Health factor" right={<>
      <span style={{ font: "var(--weight-medium) var(--text-3xl)/1 var(--font-mono)", color: "var(--profit)" }}>1.49</span>
      <StatusBadge pill status="live" label="Above your trigger" />
    </>}>
      <HealthScale />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", borderTop: "1px solid var(--line-1)", background: "var(--surface-sunken)", marginTop: "auto" }}>
        {facts.map(([k, v, note, help], i) => (
          <span key={k} style={{ display: "grid", gap: 9, alignContent: "start", justifyItems: "center", textAlign: "center", padding: "16px", borderRight: i < facts.length - 1 ? "1px solid var(--line-1)" : "none" }}>
            <span style={{ ...label, display: "flex", alignItems: "center", gap: 6 }}>
              {k}
              {help ? <span title={help} style={{ display: "inline-flex", color: "var(--text-subtle)", cursor: "help" }}><Icon name="info" size={13} /></span> : null}
            </span>
            <span style={{ font: "var(--weight-medium) var(--text-xl)/1.1 var(--font-mono)", color: k === "Net APY" ? apyTone : v === "—" ? "var(--text-subtle)" : "var(--ink-1)" }}>{v}</span>
            {note ? <span style={{ ...mono, letterSpacing: 0, lineHeight: 1.4 }}>{note}</span> : null}
          </span>
        ))}
      </div>
    </Panel>
  );
}

function ReservePanel() {
  const rows = [
    ["Supplied on Venus", "11.82 USDT", "vUSDT · earns while it waits"],
    ["Idle in the agent wallet", "0.12 USDT", "swap surplus, still reserve"],
    ["BNB tier", "0.003555 BNB", "relay gas, and BNB repays"],
  ];
  return (
    <Panel fill title="Rescue reserve" right={<span style={mono}>0x3aef…ebdc · YOURS&nbsp;&nbsp; SESSION 6d 23h</span>}>
      <div style={{ padding: "16px", display: "grid", gap: 14, alignContent: "start", height: "100%" }}>
        <div style={{ display: "grid", gap: 6 }}>
          <span style={label}><strong>Reserve value</strong></span>
          <span style={{ font: "var(--weight-medium) var(--text-3xl)/1 var(--font-mono)", color: "var(--ink-1)" }}>$14.59</span>
          <span style={{ ...mono, letterSpacing: 0 }}></span>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          <span style={label}>Coverage of the pinned debt</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>182.4%</span>
          <div style={{ height: 6, borderRadius: 3, background: "var(--raised-3)", overflow: "hidden" }}>
            <i style={{ display: "block", height: "100%", width: "100%", background: HEALTH }} />
          </div>
          <span style={{ ...mono, letterSpacing: 0 }}>$14.59 reserve against $8.00 of pinned debt</span>
        </div>
        <div style={{ display: "grid", gap: 11, paddingTop: 12, borderTop: "1px solid var(--line-1)" }}>
          {rows.map(([k, v, note]) => (
            <span key={k} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 3 }}>
              <span style={body}>{k}</span><span style={val}>{v}</span>
              <span style={{ ...mono, gridColumn: "1 / -1" }}>{note}</span>
            </span>
          ))}
          <span style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 3, paddingTop: 11, borderTop: "1px solid var(--line-1)" }}>
            <span style={body}>Daily USDT spend cap</span><span style={val}>30.54 USDT</span>
          </span>
        </div>
      </div>
    </Panel>
  );
}

const COLS = "minmax(140px,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,0.7fr) minmax(0,0.8fr) 140px";

function PositionPanel() {
  return (
    <Panel title="Guarded account position" right={<>
      <span style={mono}>0xD7E0…a966</span>
      <Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>BscScan</Button>
    </>}>
      <div className="fl-row__head" style={{ gridTemplateColumns: COLS }}>
        <span>Market</span><span>Supplied</span><span>Borrowed</span><span>Collateral</span><span>Liq. threshold</span><span style={{ justifySelf: "end" }}>Guard can repay</span>
      </div>
      {MARKETS.map((m) => (
        <div key={m.vToken} className="fl-row" style={{ gridTemplateColumns: COLS, cursor: "default", alignItems: "center" }}>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{m.symbol}</span>
            <span style={mono}>{m.vToken}</span>
          </span>
          <span style={val}>{m.supply}</span>
          <span style={val}>{m.borrow}</span>
          <span style={mono}>{m.collateral ? "YES" : "NO"}</span>
          <span style={mono}>{m.lt}</span>
          <span style={{ justifySelf: "end" }}>
            <StatusBadge pill status={m.pinned ? "live" : "warning"} label={m.pinned ? "Pinned" : "Not pinned"} />
          </span>
        </div>
      ))}
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", padding: "12px 16px", borderTop: "1px solid var(--line-1)", background: "var(--surface-sunken)", ...mono }}>
        <span>1 PINNED MARKET</span><span>DEBT IN AN UNPINNED MARKET IS OUTSIDE THIS GUARD BUT STILL COUNTS AGAINST YOUR HEALTH FACTOR</span><span>USDT DECIMALS 18</span>
      </div>
    </Panel>
  );
}

const RCOLS = "88px minmax(0,1.5fr) minmax(0,0.9fr) minmax(0,1.6fr) 110px";

function RescuePanel() {
  const tone = (e) => e === "partial" ? "var(--warn)" : e === "armed" ? "var(--text-subtle)" : "var(--profit)";
  return (
    <Panel title="Repay history" right={<span style={mono}>2 REPAYS · LAST 09:41 · EFFECT RE-READ ON-CHAIN</span>}>
      <div className="fl-row__head" style={{ gridTemplateColumns: RCOLS }}>
        <span>Time</span><span>Action</span><span>Health factor</span><span>Result</span><span style={{ justifySelf: "end" }}>Proof</span>
      </div>
      {RESCUES.map((r) => (
        <div key={r.tx} className="fl-row" style={{ gridTemplateColumns: RCOLS, cursor: "default", alignItems: "center" }}>
          <span style={mono}>{r.time}</span>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{r.kind === "arm" ? "Reserve armed" : "Repaid " + r.amount}</span>
            <span style={mono}>{r.kind === "arm" ? r.amount : r.market + " · repayBorrowBehalf"}</span>
          </span>
          {r.before
            ? <span style={{ display: "flex", alignItems: "center", gap: 8, ...val }}>{r.before.toFixed(2)}<Icon name="arrow-right" size={13} style={{ color: "var(--text-subtle)" }} />{r.after.toFixed(2)}</span>
            : <span style={{ display: "grid", gap: 4 }}><span style={{ ...val, color: "var(--text-subtle)" }}>—</span><span style={mono}>no repay in this row</span></span>}
          <span style={{ display: "flex", alignItems: "center", gap: 8, font: "var(--weight-regular) var(--text-sm)/1.35 var(--font-sans)", color: "var(--text-muted)" }}>
            <i style={{ width: 7, height: 7, borderRadius: 999, flex: "0 0 auto", background: tone(r.effect) }} />{r.note}
          </span>
          <a href="https://bscscan.com" target="_blank" rel="noreferrer" style={{ ...mono, justifySelf: "end", display: "flex", gap: 5, alignItems: "center" }}>{r.tx}<Icon name="external" size={11} /></a>
        </div>
      ))}
    </Panel>
  );
}

function RulesStrip() {
  return (
    <Panel title="Guard rules">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))" }}>
        {RULES.map(([k, v], i) => (
          <span key={k} style={{ display: "grid", gap: 7, padding: "14px 16px", borderRight: i < RULES.length - 1 ? "1px solid var(--line-1)" : "none" }}>
            <span style={label}>{k}</span>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-mono)", color: "var(--ink-1)" }}>{v}</span>
          </span>
        ))}
      </div>
    </Panel>
  );
}

/** Rendered only when the view reports conditions; this fixture reports none. */
function Conditions({ items = [] }) {
  if (!items.length) return null;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 12 }}>
      {items.map((c) => (
        <div key={c.code} style={{ gridColumn: "1 / -1", display: "flex", gap: 10, padding: "12px 14px", borderRadius: "var(--radius-md)", border: "1px solid var(--line-1)", background: "var(--surface-card)" }}>
          <span style={{ color: c.tone === "warn" ? "var(--warn)" : "var(--text-subtle)", flex: "0 0 auto", marginTop: 1 }}><Icon name={c.tone === "warn" ? "warning" : "info"} size={16} /></span>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-sans)", color: "var(--ink-1)" }}>{c.code}</span>
            <span style={{ font: "var(--weight-regular) var(--text-sm)/1.45 var(--font-sans)", color: "var(--text-muted)", textWrap: "pretty" }}>{c.body}</span>
            {c.detail ? <span style={{ ...mono, letterSpacing: 0, lineHeight: 1.4 }}>{c.detail}</span> : null}
          </span>
        </div>
      ))}
    </div>
  );
}

function LendingDetail({ conditions = CONDITIONS }) {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Conditions items={conditions} />
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.9fr) minmax(300px,1fr)", gap: 16, alignItems: "stretch" }}>
        <HealthPanel />
        <ReservePanel />
      </div>
      <PositionPanel />
      <RulesStrip />
    </div>
  );
}

Object.assign(window, { LendingDetail, LendingRescueLog: RescuePanel });
})();
