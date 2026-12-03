/* Binance Agentic Wallet surfaces, imported from the 4lpha-wt-agentic repo:
   - AgenticTradeDetail   ← web/components/agentic/AgenticPublicScreen.tsx   (route /agentic/<wallet>)
   - AgenticCustody       ← DeployAgentScreen.tsx "Wallet custody" + deploy/HireAgenticTradeDeploy.tsx
   - ObserveAgenticWallet ← MyAgentsScreen.tsx "Observe an Agentic Wallet" (Account) */
(function () {
const { NS, Icon, Button, Num, StatusBadge, mono, kicker, card, Panel, Chip, MetricRow, RunFeed, SegmentedToggle } = window.TradeKit;
const D = (name) => (p) => { const C = NS()[name]; return C ? React.createElement(C, p) : null; };
const Checkbox = D("Checkbox"), AgenticWalletBadge = D("AgenticWalletBadge"), Input = D("Input");

const WALLET = "0xb258f9c10c5df49b13495e2abf6ed3286b5dfd93";
const GOLD = "var(--integration-gold)";
const short = (a) => a.slice(0, 6) + "…" + a.slice(-4);
const body = { font: "var(--weight-regular) var(--text-sm)/1.55 var(--font-sans)", color: "var(--text-muted)", margin: 0, textWrap: "pretty", maxWidth: "78ch" };
const label = { font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" };

/* ───────────────────────── Detail: /agentic/<wallet> ───────────────────────── */

const CLOSED_COLS = "minmax(0,1.3fr) minmax(0,1.1fr) minmax(0,0.7fr) minmax(0,1fr) minmax(0,1.2fr) minmax(0,0.95fr) minmax(0,1fr)";
const OPEN_COLS = "minmax(0,1.35fr) minmax(0,0.7fr) minmax(0,1.25fr) minmax(0,1.15fr) 64px minmax(0,0.95fr) 118px";
const CLOSED = [
  { id: "0x4e1a…9c0", sym: "NVDAx", reason: "take profit", held: "1d 4h", tokens: "0.0281", entry: "5 USDT", exit: "5.41 USDT", pnl: "+0.41 USDT", pct: "+8.20%", tone: "profit" },
  { id: "0x77c2…b14", sym: "TSLAx", reason: "stop loss", held: "6h 12m", tokens: "0.0119", entry: "5 USDT", exit: "4.62 USDT", pnl: "-0.38 USDT", pct: "-7.60%", tone: "loss" },
];
const RUNS = [
  { id: "a-112", tone: "quiet", label: "LLM chose to wait", counts: "5 shortlisted · 0 buy attempts · 0 closed · 5 skipped/refused", time: "3 minutes ago",
    meta: "03 Oct 2026, 19:42:10 · Run a-112", raw: "llm-hold;candidates=5;refusals=5",
    events: [{ stage: "entry llm", t: "2.6", code: "hold", confidence: 41, model: "qwen3.7-flash", reason: "US market closed; no candidate cleared the confidence floor." }] },
  { id: "a-111", tone: "ok", label: "CMC data paid", counts: "x402 · 0.004 USDT settled · session kept active", time: "18 minutes ago",
    meta: "03 Oct 2026, 19:27:04 · Run a-111", raw: "cmc-settled;cost=0.004",
    events: [{ stage: "cmc x402", t: "0.9", code: "settled", reason: "Paid from the fixed data budget; the paid call also keeps the Binance session active." }] },
];
const CMC_LOG = [
  { time: "19:27:04", op: "op_7f21…a0", cost: "0.004 USDT", status: "settled" },
  { time: "19:12:01", op: "op_6c90…1e", cost: "0.004 USDT", status: "settled" },
  { time: "18:57:03", op: "op_5b44…d7", cost: "—", status: "refused" },
];

function Dot({ color, size = 7 }) { return <i style={{ width: size, height: size, borderRadius: 999, flex: "0 0 auto", background: color }} />; }

function ReadOnlyNote() {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <Button variant="secondary" disabled title="No owner actions after hire" icon={<Icon name="eye" size={15} />}>Read-only</Button>
    </div>
  );
}

function OpenEmpty() {
  return (
    <Panel right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}>
      <div className="fl-row__head" style={{ gridTemplateColumns: OPEN_COLS }}>
        <span>Position</span><span>Age</span><span>Size</span><span>Exit plan</span><span style={{ justifySelf: "center" }}>Chart</span><span style={{ justifySelf: "end" }}>Unrealised</span><span style={{ justifySelf: "end" }}>Actions</span>
      </div>
      <div style={{ padding: "26px 16px", font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)", color: "var(--text-muted)" }}>No open positions.</div>
    </Panel>
  );
}

function ClosedTable() {
  return (
    <Panel title="Closed Positions" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}>
      <div className="fl-row__head" style={{ gridTemplateColumns: CLOSED_COLS }}>
        <span>Position</span><span>Exit reason</span><span>Held</span><span>Size</span><span>Entry / exit</span><span style={{ justifySelf: "end" }}>Realised</span><span style={{ justifySelf: "end" }}>Transactions</span>
      </div>
      {CLOSED.map((c) => (
        <div key={c.id} className="fl-row" style={{ gridTemplateColumns: CLOSED_COLS, cursor: "default", alignItems: "center" }}>
          <span style={{ display: "grid", gap: 4 }}><span style={label}>{c.sym} / USDT</span><span style={mono}>{c.id}</span></span>
          <span style={{ display: "flex", alignItems: "center", gap: 7, font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--ink-1)", letterSpacing: "0.04em" }}>
            <Dot color={c.tone === "loss" ? "var(--loss)" : window.TradeKit.YELLOW} />{c.reason.toUpperCase()}
          </span>
          <span style={{ ...mono, letterSpacing: 0 }}>{c.held}</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{c.tokens} <span style={{ color: "var(--text-subtle)" }}>{c.sym}</span></span>
          <span style={{ display: "grid", gap: 5 }}><span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{c.entry}</span><span style={mono}>→ {c.exit}</span></span>
          <span style={{ display: "grid", gap: 4, justifyItems: "end" }}>
            <Num value={c.pnl} tone={c.tone} size="sm" />
            <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: c.tone === "loss" ? "var(--loss)" : "var(--profit)" }}>{c.pct}</span>
          </span>
          <span style={{ display: "flex", gap: 10, justifySelf: "end", ...mono }}>
            <a href="https://bscscan.com" target="_blank" rel="noreferrer" style={{ display: "flex", gap: 4, alignItems: "center" }}>Buy<Icon name="external" size={11} /></a>
            <a href="https://bscscan.com" target="_blank" rel="noreferrer" style={{ display: "flex", gap: 4, alignItems: "center" }}>Sell<Icon name="external" size={11} /></a>
          </span>
        </div>
      ))}
    </Panel>
  );
}

function CmcPanel() {
  const cols = "110px minmax(0,1fr) 130px 110px";
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Panel title="CMC data (x402)" right={<span style={mono}>READY</span>}>
        <div style={{ padding: "16px 20px 20px", display: "grid", gap: 14 }}>
          <p style={body}>Required market data for Agentic Wallet agents, paid from a fixed USDT budget; the paid calls also keep the Binance session active. Never blocks exits.</p>
          <div style={{ display: "flex", gap: 22, flexWrap: "wrap", ...mono, letterSpacing: 0 }}>
            <span>Remaining <b style={{ color: "var(--ink-1)" }}>1.98 USDT</b></span>
            <span>Settled <b style={{ color: "var(--ink-1)" }}>0.02 USDT</b></span>
            <span>Total <b style={{ color: "var(--ink-1)" }}>2 USDT</b></span>
          </div>
        </div>
      </Panel>
      <Panel title="CMC log" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}>
        <div className="fl-row__head" style={{ gridTemplateColumns: cols }}><span>Time</span><span>Operation</span><span>Cost</span><span>Status</span></div>
        {CMC_LOG.map((r) => (
          <div key={r.op} className="fl-row" style={{ gridTemplateColumns: cols, cursor: "default", alignItems: "center" }}>
            <span style={mono}>{r.time}</span>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{r.op}</span>
            <span style={{ font: "var(--weight-regular) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{r.cost}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 7, ...mono, textTransform: "uppercase" }}><Dot color={r.status === "settled" ? "var(--brand)" : "var(--warn)"} />{r.status}</span>
          </div>
        ))}
      </Panel>
    </div>
  );
}

const MESSAGES = {
  none: null,
  hold: ["Settings hold: daily limit lowered.", "1 order is held for review."],
  signedOut: ["Ended: you signed 4lpha out in the Binance App."],
  unreachable: ["The Binance connection is unreachable; the figures below are the last verified ones."],
};

function AgenticTradeDetail({ go, wallet = WALLET }) {
  const [tab, setTab] = React.useState("Open Positions");
  const [msg, setMsg] = React.useState("none");
  const [earn, setEarn] = React.useState(false);
  const ended = msg === "signedOut";
  const lines = MESSAGES[msg];
  const W = window;
  if (W.AgenticHero) return (
    <div className="fl-shell">
      <W.AgenticPreviewBar go={go} msg={msg} setMsg={setMsg} earn={earn} setEarn={setEarn} />
      <W.AgenticHero name="TradFi AI Trade Agent" wallet={wallet} msg={msg} session="Session · 6d 17h" />
      <W.AgenticStatusLines msg={msg} />
      <MetricRow items={[
        { label: "Total delegated", value: "10 USDT" },
        { label: "Execution model", value: "Tradfi", note: "LLM model: Qwen3.7 Flash · AI models by 0G" },
        { label: "PnL since hire", value: "0 USDT", tone: "profit", note: "0%" },
        { label: "Win rate", value: "-", note: "0/0 wins · gross" },
        { label: "Open positions", value: "0 / 2" },
      ]} />
      <div style={{ marginBottom: 16 }}>
        <SegmentedToggle value={tab} onChange={setTab} options={earn ? ["Open Positions", "Closed Positions", "Run log", "Earn", "CMC x402"] : ["Open Positions", "Closed Positions", "Run log", "CMC x402"]} />
      </div>
      {tab === "Open Positions" || (tab === "Earn" && !earn) ? <OpenEmpty /> : null}
      {tab === "Closed Positions" ? <ClosedTable /> : null}
      {tab === "Run log" ? <Panel title="Run log" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}><RunFeed runs={RUNS} /></Panel> : null}
      {tab === "Earn" && earn ? <W.AgenticEarnTab venus={6} liquid={4} activity={[{ t: "Oct 06 · 09:14", action: "Supply", p: "venus", amount: 6, apy: "3.45", why: "Best rate (Aave v3 3.05%)", tx: "0x3e19…a8d0" }]} withdrawing={ended} /> : null}
      {tab === "CMC x402" ? <CmcPanel /> : null}
    </div>
  );
  return (
    <div className="fl-shell">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <Button variant="ghost" size="sm" icon={<Icon name="chevron-right" size={14} style={{ transform: "rotate(180deg)" }} />} onClick={() => go("/my")}>Account</Button>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={mono}>PREVIEW STATE</span>
          <SegmentedToggle value={msg} onChange={setMsg} options={[{ value: "none", label: "Running" }, { value: "hold", label: "Held" }, { value: "unreachable", label: "Unreachable" }, { value: "signedOut", label: "Ended" }]} />
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 24, flexWrap: "wrap", margin: "16px 0 10px" }}>
        <div style={{ display: "flex", gap: 16, minWidth: 0 }}>
          <span className="fl-card__glyph" style={{ width: 44, height: 44, color: "var(--cat-lp)", borderColor: "var(--cat-lp)", background: "color-mix(in oklab, var(--cat-lp) 12%, transparent)" }}><Icon name="yield" size={22} /></span>
          <div style={{ display: "flex", flexDirection: "column", gap: 9, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, rowGap: 8, flexWrap: "wrap" }}>
              <h1 style={{ font: "var(--type-page-title)", lineHeight: 1.15, margin: 0 }}>Agentic Trade Agent</h1>
              <StatusBadge status={ended ? "danger" : msg === "hold" ? "paused" : "live"} pill label={ended ? "Ended" : msg === "hold" ? "Held" : undefined} />
              {ended ? null : <Chip>Session · 6d 17h</Chip>}
            </div>
            <span style={{ ...kicker, letterSpacing: "0.08em", overflowWrap: "anywhere" }}><img src={((window.__resources&&window.__resources["a_protocols_agentic_wallet_png"])||((window.__resources&&window.__resources["a_protocols_agentic_wallet_png"])||"../../assets/protocols/agentic-wallet.png"))} alt="Agentic Wallet" style={{ height: 14, width: "auto", verticalAlign: "middle", marginRight: 8 }} /><a href={"https://bscscan.com/address/" + wallet} target="_blank" rel="noreferrer" style={{ color: "inherit", textDecoration: "underline", textTransform: "none", letterSpacing: "normal" }}>{wallet}</a></span>
          </div>
        </div>
        <ReadOnlyNote />
      </div>

      {lines ? (
        <div role="status" style={{ display: "grid", gap: 6, padding: "12px 16px", margin: "6px 0 4px", border: "1px solid var(--line-2)", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)" }}>
          {lines.map((l) => <p key={l} style={{ ...body, color: "var(--ink-1)", display: "flex", gap: 8, alignItems: "center" }}><Icon name="warning" size={14} />{l}</p>)}
        </div>
      ) : null}

      <MetricRow items={[
        { label: "Total delegated", value: "10 USDT" },
        { label: "Execution model", value: "Tradfi", note: "LLM model: Qwen3.7 Flash · AI models by 0G" },
        { label: "PnL since hire", value: "0 USDT", tone: "profit", note: "0%" },
        { label: "Win rate", value: "-", note: "0/0 wins · gross" },
        { label: "Open positions", value: "0 / 2" },
      ]} />

      <div style={{ marginBottom: 16 }}>
        <SegmentedToggle value={tab} onChange={setTab} options={["Open Positions", "Closed Positions", "Run log", "CMC x402"]} />
      </div>
      {tab === "Open Positions" ? <OpenEmpty /> : null}
      {tab === "Closed Positions" ? <ClosedTable /> : null}
      {tab === "Run log" ? <Panel title="Run log" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}><RunFeed runs={RUNS} /></Panel> : null}
      {tab === "CMC x402" ? <CmcPanel /> : null}
    </div>
  );
}

/* ───────────────────────── Deploy: wallet custody + Agentic hire ───────────────────────── */

function OptionCard({ on, onClick, title, note, badge, color }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      style={{ textAlign: "left", cursor: "pointer", display: "grid", gridTemplateColumns: "auto minmax(0,1fr)", gap: "6px 10px", alignItems: "center", padding: "12px 14px", borderRadius: "var(--radius-sm)", background: on ? "var(--raised-3)" : "var(--surface-sunken)", border: "1px solid " + (on ? color || "var(--line-3)" : "var(--line-1)") }}>
      <span style={{ width: 14, height: 14, borderRadius: 999, border: "1px solid " + (on ? color || "var(--ink-1)" : "var(--line-3)"), display: "grid", placeItems: "center" }}>{on ? <Dot color={color || "var(--ink-1)"} /> : null}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>{typeof title === "string" ? <span style={label}>{title}</span> : title}{badge}</span>
      {note ? <span style={{ gridColumn: 2, font: "var(--weight-regular) var(--text-xs)/1.45 var(--font-sans)", color: "var(--text-subtle)" }}>{note}</span> : null}
    </button>
  );
}

const GATE_FAIL = [
  { code: "status", state: "PASS", label: "Connected", fix: "Connect in the Binance App." },
  { code: "trade-all-tokens", state: "PASS", label: "Trade all tokens", fix: "Enable Trade all tokens in the Binance App." },
  { code: "abnormal-handling", state: "PASS", label: "Abnormal transactions: AutoReject", fix: "Choose AutoReject in the Binance App." },
  { code: "sign-in-time", state: "PASS", label: "Max sign-in duration covers the term", fix: "Raise Max sign-in duration in the Binance App, or choose 7 days." },
  { code: "daily-limit", state: "FAIL", label: "Daily limit", fix: "Raise Daily limit to 100 USDT." },
  { code: "x402-limit", state: "PASS", label: "x402 daily limit", fix: "Raise x402 Daily limit to 0.50 USDT." },
  { code: "usdt", state: "FAIL", label: "USDT balance", fix: "Have 4 USDT, need 12 USDT: add 8 USDT to " + short(WALLET) + "." },
  { code: "bnb", state: "PASS", label: "BNB for gas", fix: "Have 0.004 BNB, need 0.0016 BNB." },
  { code: "quota-today", state: "WARN", label: "Binance quota today", fix: "Wait for the Binance daily quota to reset." },
  { code: "sizing", state: "PASS", label: "Capital covers position sizes", fix: "Capital 10 USDT is below 2 positions x 5 USDT; raise capital or lower the entry size." },
];
const GATE_OK = GATE_FAIL.map((r) => ({ ...r, state: r.code === "quota-today" ? "WARN" : "PASS" }));
const STATE_COLOR = { PASS: "var(--profit)", FAIL: "var(--loss)", WARN: "var(--warn)" };

function GateList({ rows }) {
  return (
    <div style={{ ...card, background: "var(--surface-sunken)" }}>
      {rows.map((r, i) => (
        <div key={r.code} style={{ display: "grid", gridTemplateColumns: "56px minmax(0,1fr)", gap: 12, padding: "10px 14px", borderTop: i ? "1px solid var(--line-1)" : "none", alignItems: "start" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6, font: "var(--weight-medium) var(--text-xs)/18px var(--font-mono)", color: STATE_COLOR[r.state] }}><Dot color={STATE_COLOR[r.state]} />{r.state}</span>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ display: "flex", gap: 10, alignItems: "baseline", flexWrap: "wrap" }}><span style={label}>{r.label}</span><span style={mono}>{r.code}</span></span>
            {r.state === "PASS" ? null : <span style={{ ...body, fontSize: "var(--text-xs)" }}>{r.fix}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}

function QrSlot() {
  return (
    <div style={{ width: 168, height: 168, borderRadius: "var(--radius-sm)", border: "1px solid var(--line-2)", display: "grid", placeItems: "center", flex: "0 0 auto",
      background: "repeating-linear-gradient(45deg, var(--surface-sunken) 0 6px, var(--raised) 6px 12px)" }}>
      <span style={{ ...mono, background: "var(--surface-card)", padding: "4px 8px", borderRadius: 4 }}>PAIRING QR</span>
    </div>
  );
}

const outlineBtn = (color) => ({ cursor: "pointer", flex: 1, padding: "12px 16px", borderRadius: "var(--radius-sm)", background: "transparent", border: "1px solid " + color, color, font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)" });
const solidBtn = (color, disabled) => ({ ...outlineBtn(color), background: color, color: "var(--surface-card)", opacity: disabled ? 0.4 : 1, cursor: disabled ? "not-allowed" : "pointer" });
const STEP_TITLES = ["Choose a wallet", "Agentic Wallet term", "Pair in the Binance App", "Fund the Agentic Wallet", "Binance checks"];

/** Side-by-side choice tile: radio, mark, one line of context. */
function ChoiceTile({ on, onClick, color, children, note }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      style={{ textAlign: "left", cursor: "pointer", display: "grid", alignContent: "start", gap: 12, padding: 14, minHeight: 112, borderRadius: "var(--radius-sm)", background: on ? "var(--raised-3)" : "var(--surface-sunken)", border: "1px solid " + (on ? color || "var(--line-3)" : "var(--line-1)") }}>
      <span style={{ width: 14, height: 14, borderRadius: 999, border: "1px solid " + (on ? color || "var(--ink-1)" : "var(--line-3)"), display: "grid", placeItems: "center" }}>{on ? <Dot color={color || "var(--ink-1)"} /> : null}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 26 }}>{children}</span>
      {note ? <span style={{ font: "var(--weight-regular) var(--text-xs)/1.45 var(--font-sans)", color: "var(--text-subtle)", fontWeight: 500 }}>{note}</span> : null}
    </button>
  );
}

function gateRows(funded, refreshed) {
  return GATE_FAIL.map((r) => {
    if (r.code === "usdt") return funded ? { ...r, state: "PASS", fix: "Have 12 USDT, need 12 USDT." } : r;
    if (r.code === "daily-limit") return refreshed ? { ...r, state: "PASS" } : r;
    return r;
  });
}

if (!document.getElementById("fl-aw-kf")) { const s = document.createElement("style"); s.id = "fl-aw-kf"; s.textContent = "@keyframes flAwSpin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.fl-aw-spin{animation:none!important}}"; document.head.appendChild(s); }

function Spinner({ size = 13, color = "var(--warn)" }) {
  return <span className="fl-aw-spin" aria-hidden="true" style={{ width: size, height: size, borderRadius: 999, border: "1.5px solid var(--line-2)", borderTopColor: color, display: "inline-block", flex: "0 0 auto", animation: "flAwSpin 0.9s linear infinite" }} />;
}

/** 6-character pairing code: one hidden input drives six cells. */
function CodeCells({ value, onChange, disabled }) {
  const [focus, setFocus] = React.useState(false);
  const chars = value.replace(/\s/g, "").slice(0, 6).split("");
  const active = Math.min(chars.length, 5);
  return (
    <label style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 6, maxWidth: 264, cursor: disabled ? "default" : "text" }}>
      {Array.from({ length: 6 }, (_, i) => {
        const on = focus && !disabled && i === active;
        return (
          <span key={i} style={{ height: 42, display: "grid", placeItems: "center", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)",
            border: "1px solid " + (on ? "var(--ink-2, var(--line-3))" : chars[i] ? "var(--line-3)" : "var(--line-2)"),
            font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)", color: disabled ? "var(--text-muted)" : "var(--ink-1)", textTransform: "lowercase" }}>
            {chars[i] || ""}
          </span>
        );
      })}
      <input aria-label="App code" value={value} maxLength={6} autoComplete="off" spellCheck={false} disabled={disabled}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9a-f]/gi, "").slice(0, 6))} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, border: "none", background: "transparent", color: "transparent", caretColor: "transparent" }} />
    </label>
  );
}

function FundRow({ asset, have, need, ok }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 12, alignItems: "center", padding: "12px 14px", borderTop: asset === "BNB" ? "1px solid var(--line-1)" : "none" }}>
      <span style={{ display: "grid", gap: 5 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}><Dot color={ok ? "var(--profit)" : "var(--loss)"} /><span style={label}>{asset}</span></span>
        <span style={{ ...mono, letterSpacing: 0 }}>Balance: <b style={{ color: "var(--ink-1)" }}>{have} {asset}</b> · need <b style={{ color: "var(--ink-1)" }}>{need} {asset}</b></span>
      </span>
      {ok ? <span style={{ display: "flex", alignItems: "center", gap: 6, ...mono, color: "var(--profit)" }}><Icon name="success" size={13} />FUNDED</span>
        : <span role="status" style={{ display: "flex", alignItems: "center", gap: 7, ...mono, color: "var(--warn)" }}><Spinner />WAITING</span>}
    </div>
  );
}

/** Deploy pop-up for TradFi AI Trade:
    1 wallet custody → 2 term + term end + dedicated wallet → 3 QR pairing → 4 fund USDT/BNB → 5 Binance checks + deploy. */
function AgenticDeployModal({ label: agentLabel = "Trading Agent", color = "var(--cat-yield)", go, onClose, onAltana }) {
  const [step, setStep] = React.useState(0);
  const [custody, setCustody] = React.useState(null);
  const [term, setTerm] = React.useState(7);
  const [action, setAction] = React.useState(null);
  const [dedicated, setDedicated] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [matched, setMatched] = React.useState(false);
  const [funded, setFunded] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [refreshed, setRefreshed] = React.useState(false);
  const [started, setStarted] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const agentic = custody === "agentic";
  const gate = gateRows(funded, refreshed);
  const blocked = gate.some((r) => r.state === "FAIL");
  const codeOk = /^[0-9a-f]{6}$/i.test(code.replace(/ /g, ""));
  const LP = window.LinearProgress;

  const NEXT = [
    { text: "Next", disabled: custody === null, run: () => (custody === "altana" ? onAltana() : setStep(1)) },
    { text: "Next", disabled: !action, run: () => setStep(2) },
    { text: "Finalize pairing", disabled: !matched, run: () => setStep(3) },
    { text: "Next", disabled: !funded, run: () => setStep(4) },
    { text: "Deploy Agentic AI Trade", disabled: blocked, run: () => setStarted(true) },
  ];
  const next = started ? { text: "Observe your Agentic Wallet", disabled: false, run: () => go("/agentic/" + WALLET) } : NEXT[step];

  const copyBtn = <Button variant="ghost" size="sm" icon={<Icon name="copy" size={13} />} onClick={() => { if (navigator.clipboard) navigator.clipboard.writeText(WALLET).catch(() => {}); setCopied(true); }}>{copied ? "Address copied" : "Copy"}</Button>;

  return (
    <div onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: "fixed", inset: 0, zIndex: 1000, display: "grid", placeItems: "center", padding: 16, background: "rgba(6,8,10,0.62)", backdropFilter: "blur(3px)", fontWeight: 500 }}>
      <div role="dialog" aria-modal="true" aria-label={"Deploy " + agentLabel}
        style={{ width: "100%", maxWidth: 520, display: "grid", gap: 16, padding: 20, borderRadius: "var(--radius-md)", background: "var(--surface-card)", border: "1px solid var(--border-card)", boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }}>
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
            <span style={{ font: "var(--weight-semibold) var(--text-md)/1.2 var(--font-sans)", color: "var(--ink-1)" }}>{started ? "Agent deployed" : "Deploy " + agentLabel}</span>
            <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{started ? 5 : step + 1}/5</span>
          </div>
          {LP ? <LP base={started ? 1 : (step + 0.5) / 5} span={0} color={color} running={false} failed={false} /> : null}
          <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{started ? "Started" : STEP_TITLES[step]}</span>
        </div>

        <div style={{ display: "grid", gap: 14, alignContent: "start", gridAutoRows: "max-content", maxHeight: "min(600px, 68vh)", overflowY: "auto", paddingRight: 2, paddingBottom: 1 }}>
          {step === 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 10 }}>
              <ChoiceTile on={custody === "altana"} onClick={() => setCustody("altana")} note="Session key signed with your passkey.">
                <img src={((window.__resources&&window.__resources["a_protocols_altana_png"])||((window.__resources&&window.__resources["a_protocols_altana_png"])||"../../assets/protocols/altana.png"))} alt="" style={{ height: 22, width: "auto", display: "block" }} />
                <span style={{ font: "var(--weight-semibold) var(--text-base)/1 var(--font-sans)", color: "var(--ink-1)", letterSpacing: "-0.01em" }}>Altana</span>
              </ChoiceTile>
              <ChoiceTile on={agentic} onClick={() => setCustody("agentic")} color={GOLD} note="Pair once in the Binance Web 3 Wallet.">
                <AgenticWalletBadge />
              </ChoiceTile>
            </div>
          ) : null}

          {step === 1 ? (<>
            <div style={{ display: "grid", gap: 10 }}>
              <span className="fl-field__label">Term</span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 10 }}>
                <OptionCard on={term === 7} onClick={() => setTerm(7)} title="7 days" />
                <OptionCard on={term === 30} onClick={() => setTerm(30)} title="30 days" />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "9px 12px", border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)" }}>
              <Icon name="key" size={14} />
              <span style={{ ...body, color: "var(--ink-1)" }}>CMC Agent Hub x402 is required and locked on.</span>
              <span style={{ ...mono, marginLeft: "auto", letterSpacing: 0 }}>Total budget <b style={{ color: "var(--ink-1)" }}>{term === 7 ? "2" : "8"} USDT</b></span>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              <span className="fl-field__label">At term end</span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 10 }}>
                <OptionCard on={action === "sell-all"} onClick={() => setAction("sell-all")} title="Sell all to USDT at term end" />
                <OptionCard on={action === "keep"} onClick={() => setAction("keep")} title="Keep holdings at term end" />
              </div>
              <p style={{ ...body, fontSize: "var(--text-xs)", color: "var(--text-subtle)" }}></p>
            </div>
          </>) : null}

          {step === 2 ? (
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "flex-start" }}>
              <QrSlot />
              <div style={{ display: "grid", gap: 12, flex: "1 1 220px", minWidth: 0 }}>
                <p style={{ ...body, color: "var(--ink-1)" }}>Scan the QR with the Binance App and tap Confirm, then type the 6-character code the App shows.</p>
                <span style={{ ...mono, letterSpacing: 0 }}>QR expires 19:52:10 · Attempts left: 5</span>
                <div style={{ display: "grid", gap: 8 }}>
                  <span className="fl-field__label">App code</span>
                  <CodeCells value={matched ? "a3f9c1" : code} onChange={setCode} disabled={matched} />
                </div>
                <div><Button variant="secondary" disabled={matched || !codeOk} onClick={() => setMatched(true)}>Check code</Button></div>
                {matched ? <span role="status" style={{ display: "flex", alignItems: "center", gap: 7, ...body, color: "var(--profit)" }}><Icon name="success" size={14} />Code matched. Finalize pairing to continue.</span> : null}
              </div>
            </div>
          ) : null}

          {step === 3 ? (<>
            <div style={{ display: "grid", gap: 8 }}>
              <span style={label}>Agentic Wallet Address</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <code style={{ ...mono, letterSpacing: 0, color: "var(--ink-1)", padding: "5px 8px", border: "1px solid var(--line-1)", borderRadius: 4, overflowWrap: "anywhere" }}>{WALLET}</code>
                {copyBtn}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Button variant="secondary" size="sm" icon={<Icon name="wallet" size={13} />} disabled={funded} onClick={() => setSent(true)}>{sent && !funded ? "Sent — check funds" : "Send from extension wallet"}</Button>
              <Button variant="secondary" size="sm" icon={<Icon name="refresh" size={13} />} disabled={funded} onClick={() => { if (sent) setFunded(true); }}>Check Funds</Button>
            </div>
            <div style={{ ...card, background: "var(--surface-sunken)" }}>
              <FundRow asset="USDT" have={funded ? "12" : "4"} need="12" ok={funded} onSend={() => setFunded(true)} />
              <FundRow asset="BNB" have="0.004" need="0.0016" ok />
            </div>
            <span style={{ ...mono, letterSpacing: 0 }}>Send funds from any wallet, exchanges or extension wallet.</span>
          </>) : null}

          {step === 4 && !started ? (<>
            <GateList rows={gate} />
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span style={{ ...mono, letterSpacing: 0 }}>Checks read 19:44:02; checks can refresh once a minute.</span>
              <Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />} onClick={() => setRefreshed(true)}>Refresh checks</Button>
            </div>
            <p style={{ ...body, fontSize: "var(--text-xs)", color: "var(--text-subtle)" }}>Preview end if you deploy now: <span style={{ fontFamily: "var(--font-mono)", color: "var(--ink-1)" }}>2026-10-10T19:44:02Z</span>. The stored end uses the acceptance time and may differ by a few seconds.</p>
          </>) : null}

          {started ? (
            <div style={{ display: "grid", gap: 10 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, ...label, color: "var(--profit)" }}><Icon name="success" size={16} />Started</span>
              <p style={body}>Hire ends <span style={{ fontFamily: "var(--font-mono)", color: "var(--ink-1)" }}>2026-10-10T19:44:02Z</span>.</p>
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" style={outlineBtn("var(--line-1)")} onClick={() => (started || step === 0 ? onClose() : setStep(step - 1))}>
            <span style={{ color: "var(--ink-1)" }}>{started ? "Close" : step === 0 ? "Cancel" : "Back"}</span>
          </button>
          <button type="button" disabled={next.disabled} style={solidBtn(color, next.disabled)} onClick={next.disabled ? undefined : next.run}>{next.text}</button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Account: observe an Agentic Wallet ───────────────────────── */

function ObserveAgenticWallet({ go }) {
  const [addr, setAddr] = React.useState("");
  const valid = /^0x[0-9a-f]{40}$/i.test(addr);
  const remembered = window.AGENTIC_WALLETS || [{ wallet: WALLET, name: "Agentic Trade Agent" }];
  return (
    <section aria-label="Observe an Agentic Wallet" style={{ border: "1px solid var(--line-1)", borderRadius: "var(--radius-lg)", background: "var(--raised)", padding: "16px 20px", marginBottom: 20, display: "grid", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <AgenticWalletBadge />
        <span style={{ ...mono, letterSpacing: 0, marginLeft: "auto" }}><span style={{ fontWeight: 500, fontSize: 12, color: "#F6F8F9" }}>Read-only</span></span>
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
        <span style={{ flex: "1 1 360px", minWidth: 0 }}><Input mono placeholder="0x..." value={addr} onChange={(e) => setAddr(e.target.value)} /></span>
        <Button variant="secondary" disabled={!valid} onClick={() => go("/agentic/" + addr.toLowerCase())}>Observe Agentic Wallet</Button>
      </div>
      {remembered.length ? (
        <div style={{ display: "grid", gap: 8 }}>
          <span style={kicker}><span style={{ fontSize: 12, color: "#F6F8F9" }}>Your Agentic Wallets</span></span>
          {remembered.map(({ wallet: w, name }) => (
            <button key={w} type="button" onClick={() => go("/agentic/" + w)}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", cursor: "pointer", textAlign: "left" }}>
              <StatusBadge status="live" pill />
              <span style={label}>{name}</span>
              <span style={{ ...mono, letterSpacing: 0 }}>{short(w)}</span>
              <span style={{ marginLeft: "auto", color: "var(--text-subtle)", display: "grid" }}><Icon name="chevron-right" size={14} /></span>
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

Object.assign(window, { AgenticTradeDetail, AgenticDeployModal, ObserveAgenticWallet });
})();
