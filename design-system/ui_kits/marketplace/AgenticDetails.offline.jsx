/* Agentic Wallet public detail pages, imported from the live app
   (web/components/agentic/AgenticPublicScreen.tsx, route /agentic/<wallet>):
   - shared: AgenticPreviewBar, AgenticHero, AgenticStatusLines, AgenticEarningTile, AgenticKeepAlive
   - AgenticScheduleDetail ← ScheduleSummary + ScheduleTabs (readOnly)
   - AgenticDcaDetail      ← DcaTiles + DcaDetail (readOnly) + CMC keep-alive panel under Holdings
   AI Trade lives in AgenticWallet.jsx (AgenticTradeDetail) and uses the shared pieces here. */
(function () {
const { Icon, Button, StatusBadge, mono, kicker, card, Panel, Chip, MetricRow, RunFeed, SegmentedToggle } = window.TradeKit;

const AGENTIC_WALLETS = [
  { wallet: "0xb258f9c10c5df49b13495e2abf6ed3286b5dfd93", kind: "ai", name: "TradFi AI Trade Agent", component: "AgenticTradeDetail" },
  { wallet: "0xebebc695eabcf856ac8d86c1e54e9171212be148", kind: "schedule", name: "TradFi Schedule Agent", component: "AgenticScheduleDetail" },
  { wallet: "0x7c3e51a0d94b2f86e1c0a7d35b9e24f61a8c0d72", kind: "dca", name: "TradFi Auto DCA Agent", component: "AgenticDcaDetail" },
];
const walletOf = (kind) => AGENTIC_WALLETS.find((w) => w.kind === kind).wallet;
const body = { font: "var(--weight-regular) var(--text-sm)/1.55 var(--font-sans)", color: "var(--text-muted)", margin: 0, textWrap: "pretty", maxWidth: "78ch" };
const label = { font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" };
const budgetCard = { margin: "2px 0 24px", padding: "20px 24px", border: "1px solid var(--border-card)", borderTop: "2px solid var(--cat-yield)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", display: "grid", gap: 14 };
const facts = { display: "flex", flexWrap: "wrap", gap: 16, font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-sans)", color: "var(--text-subtle)" };
const b = { color: "var(--ink-1)", fontFamily: "var(--font-mono)", fontWeight: 600 };

/* ───────────── shared ───────────── */

const STATE_OPTIONS = [{ value: "none", label: "Running" }, { value: "hold", label: "Held" }, { value: "unreachable", label: "Unreachable" }, { value: "signedOut", label: "Ended" }];
const MESSAGES = {
  none: null,
  hold: ["Settings hold: daily limit lowered.", "1 order is held for review."],
  signedOut: ["Ended: you signed 4lpha out in the Binance App."],
  unreachable: ["The Binance connection is unreachable; the figures below are the last verified ones."],
};

/** Back to Account + preview-only controls (agent state, earn add-on). Not part of the live page. */
function AgenticPreviewBar({ go, msg, setMsg, earn, setEarn }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <Button variant="ghost" size="sm" icon={<Icon name="chevron-right" size={14} style={{ transform: "rotate(180deg)" }} />} onClick={() => go && go("/my")}>Account</Button>
      <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span style={mono}>PREVIEW STATE</span>
        <SegmentedToggle value={msg} onChange={setMsg} options={STATE_OPTIONS} />
        {setEarn ? <SegmentedToggle value={earn ? "on" : "off"} onChange={(v) => setEarn(v === "on")} options={[{ value: "on", label: "Earn on" }, { value: "off", label: "Earn off" }]} /> : null}
      </span>
    </div>
  );
}

function AgenticHero({ name, wallet, msg = "none", session = "Session · 6d 19h", identity = "ERC-8004 registration pending", extra }) {
  const ended = msg === "signedOut";
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 24, flexWrap: "wrap", margin: "16px 0 22px" }}>
      <div style={{ display: "flex", gap: 16, minWidth: 0 }}>
        <span className="fl-card__glyph" style={{ width: 44, height: 44, color: "var(--cat-yield)", borderColor: "var(--cat-yield)", background: "color-mix(in oklab, var(--cat-yield) 12%, transparent)" }}><Icon name="yield" size={22} /></span>
        <div style={{ display: "flex", flexDirection: "column", gap: 9, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, rowGap: 8, flexWrap: "wrap" }}>
            <h1 style={{ font: "var(--type-page-title)", lineHeight: 1.15, margin: 0 }}>{name}</h1>
            <StatusBadge status={ended ? "danger" : msg === "hold" ? "paused" : "live"} pill label={ended ? "Ended" : msg === "hold" ? "Held" : undefined} />
            {ended ? null : <Chip>{session}</Chip>}
          </div>
          <span style={{ ...kicker, letterSpacing: "0.08em", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", overflowWrap: "anywhere" }}>
            <img src={((window.__resources&&window.__resources["a_protocols_agentic_wallet_png"])||((window.__resources&&window.__resources["a_protocols_agentic_wallet_png"])||"../../assets/protocols/agentic-wallet.png"))} alt="Agentic Wallet" style={{ height: 14, width: "auto" }} />
            <a href={"https://bscscan.com/address/" + wallet} target="_blank" rel="noreferrer" style={{ color: "inherit", textDecoration: "underline", textTransform: "none", letterSpacing: "normal" }}>{wallet}</a>
            {extra ? <span style={{ textTransform: "none", letterSpacing: "normal" }}>{extra}</span> : null}
            {identity ? <span role="status" style={{ textTransform: "none", letterSpacing: "normal" }}>{identity}</span> : null}
          </span>
        </div>
      </div>
      <span role="note" title="No owner actions after hire" aria-label="Read-only: no owner actions after hire" className="fl-btn fl-btn--secondary" style={{ opacity: 0.4, cursor: "default", display: "inline-flex", alignItems: "center", gap: 8 }}>
        <Icon name="eye" size={15} />Read-only
      </span>
    </div>
  );
}

function AgenticStatusLines({ msg, extra = [] }) {
  const lines = (MESSAGES[msg] || []).concat(extra);
  if (!lines.length) return null;
  return (
    <div role="status" style={{ display: "grid", gap: 6, padding: "10px 12px", margin: "-10px 0 16px", border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)" }}>
      {lines.map((l) => <p key={l} style={{ margin: 0, font: "var(--weight-regular) var(--text-xs)/1.5 var(--font-mono)", color: "var(--text-muted)" }}>{l}</p>)}
    </div>
  );
}

/** AGENTIC-EARN 3.15: idle USDT supplied to Venus / Aave v3 while the strategy waits. */
function AgenticEarningTile({ venus = 60, aave = 0, last = { amount: 60, to: "Venus", apy: "3.45", other: "Aave v3", otherApy: "3.05" }, held = false, withdrawing = false }) {
  const total = venus + aave;
  return (
    <section aria-label="Earning" style={budgetCard}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 20 }}>
        <div>
          <span style={kicker}>Earning on idle USDT</span>
          <p style={{ ...body, margin: "8px 0 0", color: "var(--text-subtle)", maxWidth: "68ch" }}>USDT this agent has supplied to Venus or Aave v3 while it waits; it withdraws it when the strategy needs cash and before 4lpha signs out.</p>
        </div>
        <strong style={{ color: "var(--cat-yield)", font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>{total} USDT</strong>
      </div>
      <div style={{ ...facts, fontSize: "var(--text-sm)" }}>
        <span>Venus <b style={b}>{venus} USDT</b></span>
        <span>Aave v3 <b style={b}>{aave} USDT</b></span>
        {last ? <span>Last supply <b style={b}>{last.amount} USDT to {last.to}</b> at {last.apy} % (other: {last.other} {last.otherApy} %)</span> : <span>Last supply <b style={b}>none yet</b></span>}
      </div>
      {held ? <p role="status" style={{ ...body, color: "var(--ink-1)" }}>Held for review: a withdrawal did not confirm. The agent does nothing else with this wallet until it is resolved.</p> : null}
      {withdrawing ? <p role="status" style={{ ...body, color: "var(--ink-1)" }}>Withdrawing everything before 4lpha signs out.</p> : null}
      <details>
        <summary style={{ cursor: "pointer", ...label }}>If you sign 4lpha out while USDT is supplied</summary>
        <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
          <p style={body}>4lpha can no longer withdraw it. Withdraw it yourself with the Binance Agentic Wallet CLI (signing in ends this agent):</p>
          <code style={{ ...mono, letterSpacing: 0, color: "var(--ink-1)", padding: "6px 8px", border: "1px solid var(--line-1)", borderRadius: 4, overflowWrap: "anywhere", justifySelf: "start" }}>agentic-wallet earn withdraw --protocol venus --asset USDT --all</code>
        </div>
      </details>
    </section>
  );
}

/* ───────────── Earn tab (AGENTIC-EARN 3.15) ───────────── */

const LOGO = { usdt: ((window.__resources&&window.__resources["a_protocols_usdt_png"])||"../../assets/protocols/usdt.png"), venus: ((window.__resources&&window.__resources["a_protocols_venus_png"])||"../../assets/protocols/venus.png"), aave: ((window.__resources&&window.__resources["a_protocols_aave_png"])||"../../assets/protocols/aave.png") };
const EARN_COLOR = { venus: "oklch(0.80 0.14 85)", aave: "oklch(0.72 0.12 300)", liquid: "var(--raised-3)" };
const EARN_ACTIVITY = [
  { t: "Oct 06 · 19:19", action: "Withdraw", p: "venus", amount: 5, apy: "3.45", why: "Cash for cycle 2 buy", tx: "0x8a31…e0c4" },
  { t: "Oct 06 · 15:31", action: "Withdraw", p: "venus", amount: 5, apy: "3.45", why: "Cash for cycle 1 buy", tx: "0x1f07…b2a9" },
  { t: "Oct 06 · 15:30", action: "Supply", p: "venus", amount: 70, apy: "3.45", why: "Best rate (Aave v3 3.05%)", tx: "0xc4d2…9f13" },
];
const f2e = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Logo({ src, size = 24 }) {
  return <img src={src} alt="" style={{ width: size, height: size, borderRadius: 999, flex: "0 0 auto", background: "var(--raised-3)", display: "block" }} />;
}

function EarnStat({ label: l, value, note, tone }) {
  return (
    <div style={{ display: "grid", gap: 8, alignContent: "start", minWidth: 0 }}>
      <span style={kicker}>{l}</span>
      <span style={{ font: "var(--weight-semibold) var(--text-xl)/1 var(--font-mono)", color: tone === "profit" ? "var(--profit)" : "var(--ink-1)" }}>{value}</span>
      {note ? <span style={{ font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-sans)", color: "var(--text-subtle)" }}>{note}</span> : null}
    </div>
  );
}

function AgenticEarnTab({ venus = 60, aave = 0, liquid = 30, apy = { venus: 3.45, aave: 3.05 }, activity = EARN_ACTIVITY, held = false, withdrawing = false }) {
  const supplied = venus + aave, wallet = supplied + liquid;
  const active = venus >= aave ? "venus" : "aave";
  const daily = (venus * apy.venus + aave * apy.aave) / 100 / 365;
  const best = apy.venus >= apy.aave ? "venus" : "aave";
  const products = [
    { key: "venus", name: "Venus", supplied: venus, apy: apy.venus },
    { key: "aave", name: "Aave v3", supplied: aave, apy: apy.aave },
  ];
  const segs = [
    { key: "venus", name: "Venus", v: venus, logo: LOGO.venus },
    { key: "aave", name: "Aave v3", v: aave, logo: LOGO.aave },
    { key: "liquid", name: "Kept in wallet", v: liquid, logo: LOGO.usdt },
  ];
  const pct = (v) => (wallet ? (v / wallet) * 100 : 0);
  const AC = "104px minmax(0,1fr) minmax(0,1fr) minmax(0,0.8fr) minmax(0,0.7fr) minmax(0,1.3fr) 72px";
  return (
    <div style={{ display: "grid", gap: 16 }}>
      {held || withdrawing ? <div role="status" style={{ padding: "10px 12px", border: "1px solid var(--warn)", borderRadius: "var(--radius-sm)", font: "var(--weight-regular) var(--text-xs)/1.5 var(--font-mono)", color: "var(--warn)" }}>
        {held ? "Held for review: a withdrawal did not confirm. The agent does nothing else with this wallet until it is resolved." : "Withdrawing everything before 4lpha signs out."}
      </div> : null}

      <section style={{ ...card, padding: "22px 24px", display: "grid", gap: 22 }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.3fr) repeat(3, minmax(0,1fr))", gap: 24, alignItems: "start" }}>
          <div style={{ display: "flex", gap: 14, alignItems: "center", minWidth: 0 }}>
            <Logo src={LOGO.usdt} size={40} />
            <EarnStat label="Earning on idle USDT" value={f2e(supplied) + " USDT"} note={"Supplied from " + f2e(wallet) + " USDT in the Agentic Wallet"} />
          </div>
          <EarnStat label="Earning now" value={apy[active].toFixed(2) + "% APY"} note={"On " + (active === "venus" ? "Venus" : "Aave v3")} />
          <EarnStat label="Est. per day" value={"+" + daily.toFixed(4) + " USDT"} tone="profit" note="At current rates, before gas" />
          <EarnStat label="Kept liquid" value={f2e(liquid) + " USDT"} note="Ready for the next buys" />
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", height: 12, borderRadius: 999, overflow: "hidden", gap: 2, background: "var(--surface-sunken)" }}>
            {segs.filter((s) => s.v > 0).map((s) => <i key={s.key} title={s.name + " " + s.v + " USDT"} style={{ width: pct(s.v) + "%", background: EARN_COLOR[s.key] }} />)}
          </div>
          <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
            {segs.map((s) => (
              <span key={s.key} style={{ display: "flex", alignItems: "center", gap: 8, ...label, opacity: s.v > 0 ? 1 : 0.5 }}>
                <i style={{ width: 8, height: 8, borderRadius: 999, background: EARN_COLOR[s.key], border: s.key === "liquid" ? "1px solid var(--line-3)" : "none" }} />
                <Logo src={s.logo} size={18} />{s.name}
                <span style={{ fontFamily: "var(--font-mono)", color: "var(--text-subtle)" }}>{f2e(s.v)} USDT · {pct(s.v).toFixed(0)}%</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 16 }}>
        {products.map((p) => {
          const on = p.supplied > 0;
          return (
            <section key={p.key} style={{ ...card, padding: "18px 20px", display: "grid", gap: 16, ...(on ? { borderColor: EARN_COLOR[p.key] } : {}) }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Logo src={LOGO[p.key]} size={32} />
                <span style={{ display: "grid", gap: 5 }}>
                  <span style={{ font: "var(--weight-semibold) var(--text-base)/1 var(--font-sans)", color: "var(--ink-1)" }}>{p.name}</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 6, ...mono }}><Logo src={LOGO.usdt} size={12} />USDT SUPPLY MARKET</span>
                </span>
                <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                  {p.key === best ? <span style={{ ...mono, padding: "4px 8px", borderRadius: 999, border: "1px solid var(--profit)", color: "var(--profit)" }}>BEST RATE</span> : null}
                  <span style={{ ...mono, padding: "4px 8px", borderRadius: 999, border: "1px solid var(--line-2)", color: on ? "var(--ink-1)" : "var(--text-subtle)" }}>{on ? "SUPPLYING" : "STANDBY"}</span>
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 16, paddingTop: 14, borderTop: "1px solid var(--line-1)" }}>
                <EarnStat label="Supply APY" value={p.apy.toFixed(2) + "%"} />
                <EarnStat label="Supplied" value={f2e(p.supplied)} note="USDT" />
                <EarnStat label="Share" value={(supplied ? (p.supplied / supplied) * 100 : 0).toFixed(0) + "%"} note="of supplied USDT" />
              </div>
            </section>
          );
        })}
      </div>

      <Panel title="Earn activity" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}>
        <div className="fl-row__head" style={{ gridTemplateColumns: AC, alignItems: "center" }}>
          <span>Action</span><span>Protocol</span><span>Time</span><span>Amount</span><span>APY</span><span>Reason</span><span style={{ justifySelf: "end" }}>Tx</span>
        </div>
        {activity.map((r) => (
          <div key={r.tx} className="fl-row" style={{ gridTemplateColumns: AC, cursor: "default", alignItems: "center" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, ...label, color: r.action === "Supply" ? "var(--profit)" : "var(--ink-1)" }}>
              <span style={{ width: 20, height: 20, borderRadius: 999, display: "grid", placeItems: "center", border: "1px solid currentColor", font: "var(--weight-semibold) 11px/1 var(--font-sans)" }}>{r.action === "Supply" ? "↑" : "↓"}</span>{r.action}
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 8, ...label }}><Logo src={LOGO[r.p]} size={20} />{r.p === "venus" ? "Venus" : "Aave v3"}</span>
            <span style={{ font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)", color: "var(--text-muted)" }}>{r.t}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}><Logo src={LOGO.usdt} size={14} />{r.amount} USDT</span>
            <span style={{ font: "var(--weight-regular) var(--text-sm)/1 var(--font-mono)", color: "var(--text-muted)" }}>{r.apy}%</span>
            <span style={{ font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-sans)", color: "var(--text-subtle)" }}>{r.why}</span>
            <span style={{ justifySelf: "end" }}><Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>Tx</Button></span>
          </div>
        ))}
      </Panel>

      <details style={{ ...card, padding: "14px 18px" }}>
        <summary style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10, ...label }}><Icon name="key" size={14} />If you sign 4lpha out while USDT is supplied</summary>
        <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
          <p style={body}>4lpha withdraws everything before it signs out. If you sign it out first, 4lpha can no longer withdraw. Withdraw it yourself with the Binance Agentic Wallet CLI (signing in ends this agent):</p>
          <code style={{ ...mono, letterSpacing: 0, color: "var(--ink-1)", padding: "8px 10px", border: "1px solid var(--line-1)", borderRadius: 4, background: "var(--surface-sunken)", overflowWrap: "anywhere", justifySelf: "start" }}>agentic-wallet earn withdraw --protocol venus --asset USDT --all</code>
        </div>
      </details>
    </div>
  );
}

/** CMC keep-alive (x402), shown under the DCA Holdings tab. */
function AgenticKeepAlive() {
  return (
    <section style={budgetCard}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 20 }}>
        <div>
          <span style={kicker}>CMC keep-alive (x402)</span>
          <p style={{ ...body, margin: "8px 0 0", color: "var(--text-subtle)", maxWidth: "68ch" }}>Paid from a fixed USDT budget. After 12 hours without an order the agent makes one 0.01 USDT data call, only to keep the Binance session active. The agent never trades on that data.</p>
        </div>
        <strong style={{ color: "var(--cat-yield)", font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Ready</strong>
      </div>
      <div style={{ ...facts, fontSize: "var(--text-sm)" }}>
        <span>Remaining <b style={b}>1.97 USDT</b></span><span>Settled <b style={b}>0.03 USDT</b></span><span>Total <b style={b}>2 USDT</b></span><span>Last paid <b style={b}>06/10/2026, 07:14:02</b></span>
      </div>
    </section>
  );
}

function useCountdown(startSec) {
  const [left, setLeft] = React.useState(startSec);
  React.useEffect(() => { const t = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : startSec)), 1000); return () => clearInterval(t); }, []);
  const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
  return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}

/* ───────────── Schedule buy ───────────── */

const S_TOKEN = "NVDAB";
const S_LOGO = (window.__resources && window.__resources.pBstocks) || ((window.__resources&&window.__resources["a_protocols_bstocks_png"])||"../../assets/protocols/bstocks.png");
const S_COLS = "68px minmax(0,1.15fr) minmax(0,1.15fr) minmax(0,1.05fr) minmax(0,1fr) 92px";
const S_CFG = { spent: 10, budget: 100, perBuy: 5, every: "4 HOURS", done: 2, planned: 20 };
const S_BUYS = [
  { cycle: 2, id: "0x02Fc…7436", when: "Oct 06 · 19:20", age: "56m", tokens: "0.020676", spent: "5 USDT", price: "241.83" },
  { cycle: 1, id: "0x02Fc…7436", when: "Oct 06 · 15:32", age: "4h 44m", tokens: "0.020782", spent: "5 USDT", price: "240.6" },
];
const S_PRICE = [240.1,240.6,240.9,240.4,240.2,240.8,241.3,241.6,241.83,241.4,241.1,241.5,241.9,241.66];
const S_RUNS = [
  { id: "as-0412", tone: "ok", label: "Buy execution committed", counts: "Cycle 2 of 20 · 1 buy committed", time: "56 minutes ago",
    meta: "06 Oct 2026, 19:20:04 · Run as-0412", raw: "entered;cycle=2",
    events: [
      { stage: "earn", t: "0.6", code: "withdrawn", reason: "5 USDT withdrawn from Venus for this cycle." },
      { stage: "schedule gate", t: "0.9", code: "cycle due", reason: "Cycle 2 of 20 · market open · NAV premium +0.21% inside the 1.5% limit." },
      { stage: "buy", t: "3.4", code: "committed", token: S_TOKEN, reason: "5 USDT filled for 0.020676 " + S_TOKEN + " through the Binance Agentic Wallet." },
    ] },
  { id: "as-0411", tone: "ok", label: "CMC data paid", counts: "x402 · 0.01 USDT settled · session kept active", time: "3 hours ago",
    meta: "06 Oct 2026, 17:02:11 · Run as-0411", raw: "cmc-settled;cost=0.01",
    events: [{ stage: "cmc x402", t: "0.8", code: "settled", reason: "Paid from the fixed data budget; the paid call also keeps the Binance session active." }] },
  { id: "as-0410", tone: "ok", label: "Buy execution committed", counts: "Cycle 1 of 20 · 1 buy committed", time: "4 hours ago",
    meta: "06 Oct 2026, 15:32:02 · Run as-0410", raw: "entered;cycle=1",
    events: [{ stage: "buy", t: "3.1", code: "committed", token: S_TOKEN, reason: "5 USDT filled for 0.020782 " + S_TOKEN + "." }] },
];

function SToken({ small }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <img src={S_LOGO} alt="" style={{ width: 26, height: 26, borderRadius: 999, flex: "0 0 auto", background: "var(--raised-3)" }} />
      <span style={{ display: "grid", gap: 4 }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{S_TOKEN} / USDT</span>
        <span style={mono}>{small}</span>
      </span>
    </span>
  );
}

function ScheduleProgress({ ended }) {
  const next = useCountdown(3 * 3600 + 2 * 60 + 45);
  const c = S_CFG;
  return (
    <section style={{ ...card, display: "grid", gridTemplateColumns: "minmax(0,1.9fr) minmax(240px,0.9fr)", marginBottom: 18 }}>
      <div style={{ gridColumn: 1, gridRow: 1, padding: "20px 24px 16px", display: "grid", gap: 16, alignContent: "start" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <span style={{ font: "var(--weight-semibold) var(--text-3xl)/1 var(--font-mono)", color: "var(--ink-1)" }}>{c.spent}</span>
          <span style={{ font: "var(--weight-regular) var(--text-lg)/1 var(--font-mono)", color: "var(--text-subtle)" }}>/ {c.budget} USDT spent</span>
          <span style={{ ...mono, marginLeft: "auto" }}>{c.perBuy} USDT PER BUY · {c.every} · UNTIL BUDGET IS SPENT</span>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "flex", gap: 3, height: 10 }}>
            {Array.from({ length: c.planned }, (_, i) => <i key={i} style={{ flex: 1, borderRadius: 2, background: i < c.done ? "var(--brand)" : "var(--raised-3)" }} />)}
          </div>
          <span style={mono}>{c.done} OF {c.planned} BUYS DONE</span>
        </div>
      </div>
      <div style={{ gridColumn: 1, gridRow: 2, padding: "14px 24px 18px", borderTop: "1px solid var(--line-1)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <span style={mono}>SCHEDULE BUY · {S_TOKEN}</span>
        <span style={mono}>REMAINING {c.budget - c.spent} USDT</span>
      </div>
      <div style={{ gridColumn: 2, gridRow: 1, borderLeft: "1px solid var(--line-1)", background: "var(--surface-sunken)", padding: "20px 24px 16px", display: "grid", gap: 8, alignContent: "start" }}>
        <span style={kicker}>Next buy</span>
        <strong style={{ font: "var(--weight-semibold) var(--text-xl)/1 var(--font-mono)", color: "var(--ink-1)" }}>{ended ? "—" : "in " + next}</strong>
      </div>
      <div style={{ gridColumn: 2, gridRow: 2, borderLeft: "1px solid var(--line-1)", borderTop: "1px solid var(--line-1)", background: "var(--surface-sunken)", padding: "14px 24px 18px", display: "grid", gap: 7, alignContent: "start" }}>
        <span style={kicker}>Execution model</span>
        <strong style={{ font: "var(--weight-medium) var(--text-lg)/1.2 var(--font-mono)", color: "var(--ink-1)" }}>TradFi · Schedule Buy</strong>
      </div>
    </section>
  );
}

function SchedulePriceChart() {
  const { PositionChart } = window.TradeKit;
  return (
    <Panel title={S_TOKEN + " / USDT venue price"} right={<span style={{ font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)", color: "var(--ink-1)" }}>241.66 USDT</span>} style={{ marginBottom: 16 }}>
      <div style={{ padding: "14px 16px 12px" }}>
        {PositionChart ? <PositionChart curve={S_PRICE} marks={[{ i: 1, kind: "entry" }, { i: 8, kind: "entry" }]} stop={0} min={239.5} max={242.5} /> : null}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, ...mono }}><span>15:32 · BUY</span><span>19:20 · BUY</span><span>NOW</span></div>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--line-1)", ...mono }}>
          <span>AVERAGE PRICE PAID 241.21 USDT</span><span>NAV PREMIUM +0.21%</span><span>PREMIUM LIMIT 1.5%</span><span>MARKET HOURS ONLY</span>
        </div>
      </div>
    </Panel>
  );
}

function ScheduleBuys() {
  return (
    <Panel right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={14} />}>Refresh</Button>}>
      <div className="fl-row__head" style={{ gridTemplateColumns: S_COLS, alignItems: "center" }}>
        <span>Cycle</span><span>Token</span><span>Time</span><span>Size</span><span>Fill price</span><span style={{ justifySelf: "end" }}>Tx</span>
      </div>
      {S_BUYS.map((p) => (
        <div key={p.cycle} className="fl-row" style={{ gridTemplateColumns: S_COLS, cursor: "default", alignItems: "center" }}>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{p.cycle} <span style={{ color: "var(--text-subtle)" }}>/ {S_CFG.planned}</span></span>
          <SToken small={p.id} />
          <span style={{ display: "grid", gap: 4 }}><span style={label}>{p.when}</span><span style={mono}>{p.age} AGO</span></span>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{p.tokens} <span style={{ color: "var(--text-subtle)" }}>{S_TOKEN}</span></span>
            <span style={mono}>{p.spent}</span>
          </span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{p.price} USDT</span>
          <span style={{ justifySelf: "end" }}><Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>Tx</Button></span>
        </div>
      ))}
    </Panel>
  );
}

function AgenticScheduleDetail({ go, wallet = walletOf("schedule") }) {
  const [msg, setMsg] = React.useState("none");
  const [earn, setEarn] = React.useState(true);
  const [tab, setTab] = React.useState("Buys");
  const [showChart, setShowChart] = React.useState(false);
  const ended = msg === "signedOut";
  return (
    <div className="fl-shell">
      <AgenticPreviewBar go={go} msg={msg} setMsg={setMsg} earn={earn} setEarn={setEarn} />
      <AgenticHero name="TradFi Schedule Agent" wallet={wallet} msg={msg} />
      <AgenticStatusLines msg={msg} extra={ended ? ["The agent is idle and makes no calls. Your " + S_TOKEN + " and any leftover USDT stay in your Agentic Wallet; sell them in the Binance App."] : []} />
      <ScheduleProgress ended={ended} />
      <MetricRow items={[
        { label: "Delegated", value: "100 USDT" },
        { label: "Holdings", value: "0.041457 " + S_TOKEN, note: "≈ 10.02 USDT" },
        { label: "PnL since hire", value: "+0.02 USDT", tone: "profit", note: <span style={{ color: "var(--profit)" }}>+0.01%</span> },
        { label: "Average price", value: "241.21 USDT" },
        { label: "Market price", value: "241.66 USDT" },
      ]} />
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
        <SegmentedToggle value={earn || tab !== "Earn" ? tab : "Buys"} onChange={setTab} options={earn ? ["Buys", "Run log", "Earn"] : ["Buys", "Run log"]} />
      </div>
      {tab === "Earn" && earn ? <AgenticEarnTab withdrawing={ended} /> : tab === "Buys" || tab === "Earn" ? <>
        <div style={{ display: "flex", marginBottom: 12 }}><Button variant={showChart ? "secondary" : "ghost"} size="sm" icon={<Icon name="yield" size={14} />} onClick={() => setShowChart(!showChart)}>{showChart ? "Hide chart" : "Show chart"}</Button></div>
        {showChart ? <SchedulePriceChart /> : null}
        <ScheduleBuys />
      </> : <Panel title="Run log" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}><RunFeed runs={S_RUNS} filters={["All cycles", "Succeeded", "Postponed", "Buys"]} /></Panel>}
    </div>
  );
}

/* ───────────── Auto DCA ───────────── */

const DCA_NOTES = {
  none: [],
  hold: ["1 order(s) are held for review; the agent places nothing new until an operator resolves them."],
  unreachable: [],
  signedOut: ["Ended: you signed 4lpha out in the Binance App. 4lpha places no more orders; your holdings stay in your Agentic Wallet."],
};

function Donut({ share, centerLabel, centerValue, stockColor, usdtColor }) {
  const r = 38, c = 2 * Math.PI * r, len = Math.max(0, Math.min(1, share)) * c;
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" role="img" aria-label={centerLabel + " " + centerValue}>
      <circle cx="48" cy="48" r={r} fill="none" stroke={usdtColor} strokeWidth="8" />
      <circle cx="48" cy="48" r={r} fill="none" stroke={stockColor} strokeWidth="8" strokeDasharray={`${len} ${c - len}`} transform="rotate(-90 48 48)" />
      <text x="48" y="44" textAnchor="middle" style={{ font: "var(--weight-regular) 10px/1 var(--font-sans)", fill: "var(--text-subtle)" }}>{centerLabel}</text>
      <text x="48" y="60" textAnchor="middle" style={{ font: "var(--weight-medium) 12px/1 var(--font-mono)", fill: "var(--ink-1)" }}>{centerValue}</text>
    </svg>
  );
}

function DcaHoldings() {
  const P = window.DcaParts;
  const stockValue = P.QTY * P.PRICE_NOW, usdtValue = 612.48;
  const share = stockValue / (stockValue + usdtValue);
  const STOCK = "var(--cat-yield)", USDT = "var(--brand)";
  const pct = (s) => (s * 100).toFixed(2) + "%";
  const bigger = share >= 0.5 ? { l: P.TOKEN, s: share } : { l: "USDT", s: 1 - share };
  const stat = (lbl, val, note) => (
    <div style={{ display: "grid", gap: 8, minWidth: 0 }}>
      <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)", color: "var(--text-subtle)" }}>{lbl}</span>
      <span style={{ font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-mono)", color: "var(--ink-1)" }}>{val}</span>
      <span style={{ font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-sans)", color: "var(--text-subtle)" }}>{note}</span>
    </div>
  );
  const usdtMark = <span style={{ width: 28, height: 28, borderRadius: 999, flex: "0 0 auto", display: "grid", placeItems: "center", background: "var(--raised-3)", font: "var(--weight-semibold) 13px/1 var(--font-sans)", color: "var(--ink-1)" }}>₮</span>;
  const legend = (color, lbl, s) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, ...label }}>
      <i style={{ width: 8, height: 8, borderRadius: 999, background: color }} /><span style={{ minWidth: 56 }}>{lbl}</span><span style={{ fontFamily: "var(--font-mono)" }}>{pct(s)}</span>
    </div>
  );
  return (
    <Panel title="Holdings" style={{ marginBottom: 16 }}>
      <div style={{ padding: "18px 22px", display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr) auto auto", gap: 28, alignItems: "center" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", minWidth: 0 }}>
          <img src={P.TOKEN_LOGO} alt="" style={{ width: 28, height: 28, borderRadius: 999, background: "var(--raised-3)" }} />
          {stat(P.TOKEN + " holdings", P.f6(P.QTY) + " " + P.TOKEN, "≈ " + P.f2(stockValue) + " USDT · in your Agentic Wallet")}
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center", minWidth: 0 }}>{usdtMark}{stat("USDT holdings", P.f2(usdtValue) + " USDT", "in your Agentic Wallet")}</div>
        <Donut share={share} centerLabel={bigger.l} centerValue={pct(bigger.s)} stockColor={STOCK} usdtColor={USDT} />
        <div style={{ display: "grid", gap: 12 }}>{legend(STOCK, P.TOKEN, share)}{legend(USDT, "USDT", 1 - share)}</div>
      </div>
    </Panel>
  );
}

function AgenticDcaDetail({ go, wallet = walletOf("dca") }) {
  const P = window.DcaParts;
  const [msg, setMsg] = React.useState("none");
  const [earn, setEarn] = React.useState(false);
  const [tab, setTab] = React.useState("Orders");
  const [showChart, setShowChart] = React.useState(false);
  const ended = msg === "signedOut";
  return (
    <div className="fl-shell">
      <AgenticPreviewBar go={go} msg={msg} setMsg={setMsg} earn={earn} setEarn={setEarn} />
      <AgenticHero name="TradFi Auto DCA Agent" wallet={wallet} msg={msg} extra={"Auto DCA · " + P.TOKEN} />
      <AgenticStatusLines msg={msg} extra={DCA_NOTES[msg]} />
      <MetricRow items={[
        { label: "Delegated", value: "900 USDT" },
        { label: "Execution model", value: "TradFi · Auto DCA" },
        { label: "PnL since hire", value: "+11.85 USDT", tone: "profit", note: <span style={{ color: "var(--profit)" }}>+1.32%</span> },
        { label: "Average price", value: P.f2(P.SPENT / P.QTY) + " USDT", note: P.f6(P.QTY) + " " + P.TOKEN },
        { label: "Market price", value: P.f2(P.PRICE_NOW) + " USDT" },
      ]} />
      <P.CurrentRound onOpen={() => setTab("Ongoing")} />
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <SegmentedToggle value={tab} onChange={setTab} options={["Orders", "Ongoing", "Rounds", "Order history", "Holdings", "Run log"].concat(earn ? ["Earn"] : [])} />
        {tab !== "Run log" && tab !== "Earn" ? <span style={{ marginLeft: "auto" }}><Button variant={showChart ? "secondary" : "ghost"} size="sm" icon={<Icon name="yield" size={14} />} onClick={() => setShowChart(!showChart)}>{showChart ? "Hide chart" : "Show chart"}</Button></span> : null}
      </div>
      {tab !== "Run log" && tab !== "Earn" && showChart ? <P.LadderChart /> : null}
      {tab === "Earn" && earn ? <AgenticEarnTab venus={0} aave={180} liquid={432.48} activity={[
        { t: "Oct 06 · 11:02", action: "Supply", p: "aave", amount: 180, apy: "3.62", why: "Best rate (Venus 3.41%)", tx: "0x6b0e…3d71" },
        { t: "Oct 06 · 11:01", action: "Withdraw", p: "venus", amount: 200, apy: "3.41", why: "Cash for DCA order #2", tx: "0x09ac…f5e2" },
      ]} apy={{ venus: 3.41, aave: 3.62 }} withdrawing={ended} /> : null}
      {tab === "Orders" ? <P.OrdersTable /> : null}
      {tab === "Ongoing" ? <P.OngoingOrders /> : null}
      {tab === "Rounds" ? <P.RoundHistory /> : null}
      {tab === "Order history" ? <P.OrderHistory /> : null}
      {tab === "Holdings" ? <><DcaHoldings /><AgenticKeepAlive /></> : null}
      {tab === "Run log" ? <Panel title="Run log" right={<Button variant="ghost" size="sm" icon={<Icon name="refresh" size={13} />}>Refresh</Button>}><RunFeed runs={P.RUNS} filters={["All cycles", "Succeeded", "Buys", "Sells"]} /></Panel> : null}
    </div>
  );
}

Object.assign(window, { AGENTIC_WALLETS, AgenticPreviewBar, AgenticHero, AgenticStatusLines, AgenticEarningTile, AgenticEarnTab, AgenticKeepAlive, AgenticScheduleDetail, AgenticDcaDetail });
})();
