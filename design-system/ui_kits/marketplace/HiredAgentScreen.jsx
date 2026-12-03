(function () {
const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
const Icon = (p) => { const C = NS().Icon; return C ? React.createElement(C, p) : null; };
const Button = (p) => { const C = NS().Button; return C ? React.createElement(C, p) : null; };
const Num = (p) => { const C = NS().Num; return C ? React.createElement(C, p) : null; };
const MetricTile = (p) => { const C = NS().MetricTile; return C ? React.createElement(C, p) : null; };
const ActivityRow = (p) => { const C = NS().ActivityRow; return C ? React.createElement(C, p) : null; };
const PermissionItem = (p) => { const C = NS().PermissionItem; return C ? React.createElement(C, p) : null; };
const StatusBadge = (p) => { const C = NS().StatusBadge; return C ? React.createElement(C, p) : null; };
const SegmentedToggle = (p) => { const C = NS().SegmentedToggle; return C ? React.createElement(C, p) : null; };
const ChartFrame = (p) => { const C = NS().ChartFrame; return C ? React.createElement(C, p) : null; };
const RUNS = [
  { title: "Repaid 240.00 USDT of the guarded account's debt", detail: "Health factor 1.18 → 1.62 · re-read on-chain", time: "09:41", txHash: "0x11be…7a2", tone: "warning" },
  { title: "Repaid 90.00 USDT — partial", detail: "Health factor 1.19 → 1.38 · reserve capacity was 90.00 USDT", time: "06:20", txHash: "0x84c1…0d5", tone: "warning" },
  { title: "Reserve armed", detail: "0.8000 BNB swapped and supplied to Venus (vUSDT)", time: "12 Jun", txHash: "0x36ac…91e", tone: "live" },
  { title: "Agent hired", detail: "Guarding 0x7C4d…9fA1 on Venus Core", time: "12 Jun", txHash: "0x9a02…31c", tone: "default" },
];

const TRADING_RUNS = [
  { title: "TP1 filled on ASTER — sold half", detail: "+40.2% · stop moved to break-even", time: "18:46", txHash: "0x4b71…9de", tone: "live" },
  { title: "Entered 0.005 BNB of ASTER", detail: "Confidence 84 · MC $42M · slot 2 of 3", time: "16:34", txHash: "0x8f2a…c41", tone: "live" },
  { title: "Closed LIRA at the stop", detail: "-24.8% · held 1h 12m", time: "14:20", txHash: "0xc730…5aa", tone: "warning" },
  { title: "Skipped 3 candidates", detail: "Under MC floor, low confidence, already held", time: "13:55", tone: "default" },
  { title: "Agent hired", detail: "3,100 USDT placed under management", time: "12 Jun", txHash: "0x9a02…31c", tone: "default" },
];

const LP_RUNS = [
  { title: "Compounded 2.14 USD of fees into WBNB/USDT", detail: "Position value $62.98 · 61% through the band", time: "6h ago", txHash: "0x71cd…4a2", tone: "live" },
  { title: "SOL/WBNB drifted out of range", detail: "Price rose above the upper bound · rebalance queued", time: "9h ago", txHash: "0x2f19…dd0", tone: "warning" },
  { title: "Opened WBNB/USDT position", detail: "Range 598.40 – 648.10 · routed to highest fee tier", time: "2d ago", txHash: "0x36ac…91e", tone: "live" },
  { title: "Rebalanced SOL/WBNB range", detail: "Both-ways mode · new band 214.20 – 236.60", time: "3d ago", txHash: "0x9b04…a13", tone: "default" },
  { title: "Agent hired", detail: "3,100 USDT of collateral placed under watch", time: "12 Jun", txHash: "0x9a02…31c", tone: "default" },
];

const PRICE = [601.2,602.4,601.6,603.1,602.2,603.8,602.9,604.4,603.2,602.1,603.0,601.4,600.2,599.1,598.4,599.6,598.9,600.1,599.4,600.8,601.6,600.9,602.0,601.3,602.4,601.8,602.9,602.2,603.4,602.7];
const FILLS = [
  { i: 6, side: "buy" }, { i: 14, side: "buy" }, { i: 20, side: "sell" }, { i: 26, side: "sell" },
];
const FEED = [
  { side: "buy", size: "0.41 BNB", price: "598.40", pnl: "+$1.86", time: "4m ago", tx: "0x8f2a…c41" },
  { side: "sell", size: "0.41 BNB", price: "602.10", pnl: "+$1.52", time: "38m ago", tx: "0x4d19…0b8" },
  { side: "buy", size: "0.33 BNB", price: "599.05", pnl: "+$0.94", time: "1h 12m ago", tx: "0xc730…5aa" },
  { side: "sell", size: "0.33 BNB", price: "603.60", pnl: "+$1.50", time: "2h 04m ago", tx: "0x11be…7a2" },
];
const TICKS = [3,5,4,7,6,9,8,12,10,14,"bid",18,16,22,"active",20,17,15,"ask",19,13,11,9,7,8,6,5,4,3,2];
const TICK_STEP = 0.8625, TICK_ACTIVE_I = 14, TICK_ACTIVE_PRICE = 601.85;
const tickPrice = (i) => TICK_ACTIVE_PRICE + (i - TICK_ACTIVE_I) * TICK_STEP;
const POSITIONS = [
  { pair: "WBNB / USDT", id: "0x36696…1D0E", kind: "GRID ORDER", age: "0d 4h 12m", amount: "318.40", token: "USDT", price: "598.40", side: "bid", asset: "BID USDT", fill: 62, fees: "$0.74", pnl: "+$1.86" },
  { pair: "WBNB / USDT", id: "0x47a90…84FF", kind: "GRID ORDER", age: "0d 4h 12m", amount: "0.5310", token: "WBNB", price: "604.10", side: "ask", asset: "ASK WBNB", fill: 41, fees: "$0.51", pnl: "+$0.92" },
];
const TICK_ASK = "var(--warn)", TICK_BID = "var(--cat-grid)";

function Panel({ title, right, children, pad = 0 }) {
  return (
    <section style={{ border: "1px solid var(--border-card)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", overflow: "hidden" }}>
      {title ? (
        <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--line-1)" }}>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{title}</span>
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14 }}>{right}</span>
        </header>
      ) : null}
      <div style={{ padding: pad }}>{children}</div>
    </section>
  );
}

function PoolPriceChart() {
  const w = 720, h = 190, min = Math.min(...PRICE) - 1.2, max = Math.max(...PRICE) + 1.2;
  const x = (i) => (i / (PRICE.length - 1)) * w;
  const y = (v) => h - ((v - min) / (max - min)) * h;
  const d = PRICE.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const bid = 598.40, ask = 604.10;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: "100%", height: 200, display: "block" }}>
      <line x1="0" x2={w} y1={y(ask)} y2={y(ask)} stroke={TICK_ASK} strokeWidth="1" strokeDasharray="4 4" opacity="0.75" />
      <line x1="0" x2={w} y1={y(bid)} y2={y(bid)} stroke={TICK_BID} strokeWidth="1" strokeDasharray="4 4" opacity="0.75" />
      <path d={d} fill="none" stroke="var(--live)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      {FILLS.map((f) => (
        <circle key={f.i} cx={x(f.i)} cy={y(PRICE[f.i])} r="4" fill={f.side === "buy" ? TICK_BID : TICK_ASK} stroke="var(--surface-card)" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function LiquidityTicks() {
  const [hover, setHover] = React.useState(null);
  const info = (t, i) => ({
    tick: 88420 + (i - TICK_ACTIVE_I) * 10,
    price: tickPrice(i).toFixed(6),
    liquidity: "$" + (8 + (typeof t === "string" ? 14 : t) * 1.3).toFixed(2) + "K",
    yours: t === "bid" ? "$318.40" : t === "ask" ? "$321.06" : "$0.00",
  });
  return (
    <div style={{ display: "grid", gap: 12, padding: 16, position: "relative" }}>
      {hover !== null ? (() => {
        const d = info(TICKS[hover], hover);
        return (
          <div style={{ position: "absolute", left: `calc(${((hover + 0.5) / TICKS.length) * 100}% - 96px)`, top: -6, zIndex: 5, width: 192, padding: "10px 12px", background: "var(--surface-card)", border: "1px solid var(--brand)", borderRadius: "var(--radius-sm)", display: "grid", gap: 5, pointerEvents: "none", boxShadow: "var(--shadow-2, 0 8px 24px rgb(0 0 0 / 0.45))" }}>
            {[["TICK", d.tick], ["PRICE", d.price], ["LIQUIDITY", d.liquidity], ["YOUR LIQUIDITY", d.yours]].map(([k, v]) => (
              <span key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", letterSpacing: "0.05em" }}>{k}</span>
                <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--ink-1)" }}>{v}</span>
              </span>
            ))}
          </div>
        );
      })() : null}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 96 }} onMouseLeave={() => setHover(null)}>
        {TICKS.map((t, i) => {
          const special = typeof t === "string";
          const height = special ? 96 : 26 + t * 4;
          const bg = t === "bid" ? TICK_BID : t === "ask" ? TICK_ASK : t === "active" ? "var(--ink-2)" : "var(--raised-3)";
          return (
            <div key={i} onMouseEnter={() => setHover(i)} style={{ flex: 1, display: "grid", gap: 6, justifyItems: "center", cursor: "crosshair" }}>
              <div style={{ width: "100%", height, background: bg, borderRadius: 2, outline: hover === i ? "1px solid var(--brand)" : "none", outlineOffset: 1 }} />
              {special ? <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", whiteSpace: "nowrap" }}>{"$" + tickPrice(i).toFixed(2)}</span> : null}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", paddingTop: 10, borderTop: "1px solid var(--line-1)", font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", letterSpacing: "0.04em" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 8, height: 8, background: TICK_ASK, borderRadius: 1 }} />ASKS · SELL WBNB</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 8, height: 8, background: TICK_BID, borderRadius: 1 }} />BIDS · BUY WBNB</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}><i style={{ width: 8, height: 8, background: "var(--ink-2)", borderRadius: 1 }} />ACTIVE TICK</span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 18, flexWrap: "wrap" }}>
          <span>ACTIVE TICK 88420</span><span>TICK SPACING 10</span><span>QUOTES 598.40 – 605.30 USDT</span><span>50% WBNB · 50% USDT</span><span>2 LIVE ORDERS</span>
        </span>
      </div>
    </div>
  );
}

function GridDetail() {
  const [posTab, setPosTab] = React.useState("Open positions");
  const [showCharts, setShowCharts] = React.useState(false);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex" }}>
        <Button variant={showCharts ? "secondary" : "ghost"} size="sm" onClick={() => setShowCharts(!showCharts)} icon={<Icon name="grid-trading" size={14} />}>{showCharts ? "Hide charts" : "Show charts"}</Button>
      </div>
      {showCharts ? (<>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(280px,1fr)", gap: 16, alignItems: "start" }}>
        <Panel title="WBNB / USDT pool price" right={<>
          <span style={{ display: "flex", alignItems: "center", gap: 6, font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", letterSpacing: "0.04em" }}><i style={{ width: 8, height: 8, borderRadius: 999, background: TICK_BID }} />BUY FILL</span>
          <span style={{ display: "flex", alignItems: "center", gap: 6, font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", letterSpacing: "0.04em" }}><i style={{ width: 8, height: 8, borderRadius: 999, background: TICK_ASK }} />SELL FILL</span>
          <span style={{ font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)", color: "var(--ink-1)" }}>$601.85</span>
        </>}>
          <div style={{ padding: "14px 16px 10px", display: "block" }}>
            <PoolPriceChart />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>
              <span>11:20</span><span>14:00</span><span>16:35</span><span>19:22</span>
            </div>
          </div>
        </Panel>
        <Panel title="Fill feed" right={<span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>4 FILLS</span>}>
          <div style={{ display: "grid" }}>
            {FEED.map((f, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 4, padding: "11px 16px", borderBottom: i < FEED.length - 1 ? "1px solid var(--line-1)" : "none" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8, font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>
                  <i style={{ width: 7, height: 7, borderRadius: 999, background: f.side === "buy" ? TICK_BID : TICK_ASK }} />
                  {f.side === "buy" ? "Bought" : "Sold"} {f.size}
                </span>
                <Num value={f.pnl} tone="profit" size="sm" />
                <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>@ {f.price} USDT · {f.time}</span>
                <a href="https://bscscan.com" target="_blank" rel="noreferrer" style={{ display: "flex", gap: 4, alignItems: "center", font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{f.tx}<Icon name="external" size={11} /></a>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Liquidity" right={<><span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>WBNB / USDT · PANCAKESWAP V3</span></>}>
        <LiquidityTicks />
      </Panel>
      </>) : null}

      <Panel>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--line-1)", height: 28 }}>
          <Button variant="ghost" size="sm" style={{ marginLeft: "auto" }} icon={<Icon name="refresh" size={14} />}>Refresh</Button>
        </div>
        <div className="fl-row__head" style={{ gridTemplateColumns: "1.3fr 1fr 1.2fr 1fr 0.9fr 0.9fr auto" }}>
          <span>Position</span><span>Age</span><span>Size</span><span>Side</span><span>Fees</span><span>Unrealised</span><span>Actions</span>
        </div>
        {(posTab === "Open positions" ? POSITIONS : []).map((p) => (
          <div key={p.id} className="fl-row" style={{ gridTemplateColumns: "1.3fr 1fr 1.2fr 1fr 0.9fr 0.9fr auto", cursor: "default", alignItems: "center" }}>
            <span style={{ display: "grid", gap: 4 }}>
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{p.pair}</span>
              <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{p.id} · {p.kind}</span>
            </span>
            <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-muted)" }}>{p.age}</span>
            <span style={{ display: "grid", gap: 6 }}>
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{p.amount} <span style={{ color: "var(--text-subtle)" }}>{p.token}</span></span>
              <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>@ {p.price} USDT</span>
              <span style={{ height: 4, borderRadius: 2, background: "var(--raised-3)", overflow: "hidden" }}><i style={{ display: "block", height: "100%", width: p.fill + "%", background: p.side === "bid" ? TICK_BID : TICK_ASK }} /></span>
            </span>
            <span style={{ display: "grid", gap: 4 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 7, font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--ink-1)", letterSpacing: "0.04em" }}><i style={{ width: 7, height: 7, borderRadius: 999, background: p.side === "bid" ? TICK_BID : TICK_ASK }} />{p.asset}</span>
              <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)", color: "var(--text-subtle)" }}>Open order</span>
            </span>
            <Num value={p.fees} tone="flat" size="sm" />
            <Num value={p.pnl} tone="profit" size="sm" />
            <span style={{ display: "flex", gap: 8 }}>
              <Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>Tx</Button>
            </span>
          </div>
        ))}
        {posTab === "Closed positions" ? (
          <div style={{ padding: 28, textAlign: "center", font: "var(--type-body-md)", color: "var(--text-subtle)" }}>No closed positions yet.</div>
        ) : null}
      </Panel>
    </div>
  );
}

const AGENT_PRESET_ID = { trading: "small", grid: "balanced", lp: "wide", health: "balanced" };

/** Lending state is derived, never a stored label: breach / consecutive count / pending submission / hold. */
const LENDING_STATE = {
  armed: { status: "live", label: "armed" },
  watching: { status: "live", label: "Watching" },
  confirming: { status: "warning", label: "Confirming breach" },
  repaying: { status: "warning", label: "Repaying" },
  held: { status: "warning", label: "Held" },
};
const LENDING_FIXTURE_STATE = "armed";

function HiredAgentScreen({ agent, go }) {
  const isGrid = agent.categoryId === "grid";
  const isTrading = agent.categoryId === "trading";
  const isLp = agent.categoryId === "lp";
  const isFinder = agent.id === "lp-finder";
  const isHealth = agent.categoryId === "health";
  const canEdit = isTrading || isLp;
  const hasOverview = isGrid || isTrading || isLp || isHealth;
  const [tab, setTab] = React.useState(isTrading ? "Open Positions" : hasOverview ? "Overview" : "Run log");
  const [editing, setEditing] = React.useState(false);
  const cat = (NS().Category || (() => ({})))(agent.categoryId);
  const presetId = AGENT_PRESET_ID[agent.categoryId];
  const presetList = (window.PRESETS || {})[agent.categoryId] || [];
  const presetLabel = (presetList.find((p) => p.id === presetId) || {}).label;
  const presetNote = presetList.length ? presetList.map((p) => p.label).join(" · ") : undefined;
  return (
    <div className="fl-shell">
      <Button variant="ghost" size="sm" icon={<Icon name="chevron-right" size={14} style={{ transform: "rotate(180deg)" }} />} onClick={() => go("/my")}>My agents</Button>

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 24, flexWrap: "wrap", margin: "16px 0 24px" }}>
        <div style={{ display: "flex", gap: 16 }}>
          <span className="fl-card__glyph" style={{ width: 44, height: 44, color: cat.color, borderColor: cat.color, background: cat.tint }}><Icon name={cat.icon} size={22} /></span>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1 style={{ font: "var(--type-page-title)" }}>{isHealth ? "lending-agent-01-3" : agent.name}</h1>
              {isHealth
                ? <StatusBadge pill {...LENDING_STATE[LENDING_FIXTURE_STATE]} />
                : <StatusBadge status={agent.status} pill label={agent.status === "warning" ? "Handling risk event" : undefined} />}
            </div>
            {isHealth ? <a href="https://bscscan.com" target="_blank" rel="noreferrer" style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>ERC-8004 #340548</a> : null}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {!isHealth ? <Button variant={editing ? "primary" : "secondary"} icon={<Icon name="settings" size={15} />} onClick={canEdit ? () => setEditing((v) => !v) : undefined}>{editing ? "Editing" : "Edit"}</Button> : null}
          <Button variant="secondary" icon={<Icon name="pause" size={15} />}>Pause</Button>
          {isHealth ? <Button variant="secondary" icon={<Icon name="wallet" size={15} />}>Retire reserve</Button> : null}
          <Button variant="danger" icon={<Icon name="revoke" size={15} />}>Remove</Button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: presetLabel ? "repeat(5,1fr)" : "repeat(4,1fr)", gap: 16, marginBottom: 20 }}>
        <MetricTile label={isHealth ? "Reserve budget" : "Delegated"} value={isHealth ? "0.02 BNB" : "$3,100"} note={isHealth ? undefined : hasOverview ? undefined : "your smart account"} />
        {presetLabel && !isHealth ? <MetricTile label="Execution model" value={presetLabel} note={presetNote} /> : null}
        {isHealth ? <MetricTile label="Debt repaid to date" value="—" /> : null}
        {!isHealth && <MetricTile label="PnL since hire" value={agent.value || "+$0.00"} tone={agent.value && agent.value.startsWith("+$0") ? "flat" : agent.value && agent.value.startsWith("-") ? "loss" : "profit"} note={hasOverview ? undefined : "net of fees"} />}
        {isGrid ? <MetricTile label="PNL by percent" value="+0.38%" tone="profit" /> : null}
        {isTrading ? <MetricTile label="Win rate" value="64%" note="38 closed trades" /> : null}
        {isLp ? <MetricTile label="Fees earned" value="+$5.43" tone="profit" note="7d · net of gas" /> : null}
        {!hasOverview ? <MetricTile label="Actions taken" value="18" note="4 defensive" /> : null}
        {isGrid ? <MetricTile label="HODL benchmark" value="+1.42%" tone="profit" /> : null}
        {isTrading ? <MetricTile label="Open positions" value="2 / 3" note="1 slot free" /> : null}
        {isLp ? (isFinder ? <MetricTile label="Open positions" value="0 / -" /> : <MetricTile label="Time in range" value="86%" note="last 7 days" />) : null}
        {isHealth ? <MetricTile label="Health factor" value="1.49" tone="profit" /> : null}
        {isHealth ? <MetricTile label="Repay capacity" value="$14.59" /> : null}
        {isHealth ? <MetricTile label="Repays made" value="0" /> : null}
        {!hasOverview ? <MetricTile label="Next check" value="in 3m" note="every 15 minutes" /> : null}
      </div>

      {canEdit && editing ? (
        window.DeployAgentScreen ? <window.DeployAgentScreen kind={agent.categoryId} embedded initialPreset={presetId}
          onSave={() => setEditing(false)} onCancel={() => setEditing(false)} /> : null
      ) : (<>

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
        <SegmentedToggle value={tab} onChange={setTab} options={isTrading ? ["Open Positions", "Closed Positions", "Run log"] : isHealth ? ["Overview", "Run log", "Permissions"] : hasOverview ? (isFinder ? ["Overview", "Closed Positions", "Run log"] : ["Overview", "Run log"]) : ["Run log", "Permissions", "Billing"]} />
      </div>

      {isGrid && tab === "Overview" && <GridDetail />}
      {isLp && tab === "Overview" && (window.LpDetail ? <window.LpDetail /> : null)}
      {isHealth && tab === "Overview" && (window.LendingDetail ? <window.LendingDetail /> : null)}
      {isTrading && tab === "Open Positions" && (window.TradingDetail ? <window.TradingDetail /> : null)}

      {(isTrading || isFinder) && tab === "Closed Positions" && (window.TradingClosed ? <window.TradingClosed /> : null)}

      {tab === "Run log" && (
        <div style={{ display: "grid", gridTemplateColumns: hasOverview ? "minmax(0,1fr)" : "minmax(0,1.4fr) minmax(0,1fr)", gap: 16, alignItems: "start" }}>
          <section style={{ border: "1px solid var(--border-card)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", padding: "8px 20px 16px" }}>
            {(isTrading ? TRADING_RUNS : isLp ? LP_RUNS : RUNS).map((r, i) => <ActivityRow key={i} timeline {...r} href="https://bscscan.com" />)}
          </section>
          {isHealth && window.LendingRescueLog ? <window.LendingRescueLog /> : null}
          {hasOverview
            ? null
            : <ChartFrame title="Health factor" value="1.62" height={150} color="var(--cat-health)"
                series={[1.51, 1.48, 1.44, 1.34, 1.28, 1.18, 1.42, 1.55, 1.62]} axis={["04:00", "09:41", "now"]}
                stale={<><Icon name="clock" size={13} />Data as of 5 min ago — BscScan indexer is lagging.</>} />}
        </div>
      )}

      {tab === "Permissions" && (
        <section style={{ border: "1px solid var(--border-card)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", padding: 20, maxWidth: 620 }}>
          <PermissionItem>Spend up to <b>500 USDT</b> and <b>0.30 BNB</b> per day out of the agent wallet. The USDT cap counts every approve — arming, repaying and retiring alike, so it is a daily USDT spend cap, not a repay cap.</PermissionItem>
          <PermissionItem>Repay the guarded account's USDT and BNB debt on Venus, supply and redeem vUSDT, and swap between BNB and USDT through the PancakeSwap V3 router.</PermissionItem>
          <PermissionItem kind="deny">Borrow, enter markets, or make the agent wallet's supply collateral.</PermissionItem>
          <PermissionItem kind="deny">Touch your Venus position itself, or any asset outside the reserve.</PermissionItem>
          <PermissionItem kind="info">Nothing constrains where a spend goes beyond those two daily caps and the session expiry: a leaked session key could approve another spender on USDT or name another recipient on the router. Total exposure over the 7-day session is <b>3,500 USDT + 2.10 BNB</b>.</PermissionItem>
          <PermissionItem kind="info" note="Granted 12 Jun 2026 · expires 19 Jun 2026 · 7-day maximum">Session key 0x7a41…c8e2</PermissionItem>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <Button variant="danger" icon={<Icon name="key" size={15} />}>Remove session key</Button>
            <Button variant="secondary" iconRight={<Icon name="external" size={14} />}>View on BscScan</Button>
          </div>
        </section>
      )}

      {tab === "Billing" && (
        <section style={{ border: "1px solid var(--border-card)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", maxWidth: 620 }}>
          <div className="fl-row__head" style={{ gridTemplateColumns: "1fr auto auto" }}>
            <span>Period</span><span>Fee</span><span>Status</span>
          </div>
          {[["Jul 2026", "$8.00", "Paid", "0x51ac…9b2"], ["Jun 2026", "$8.00", "Paid", "0x2f80…7d1"], ["Aug 2026", "$8.00", "Due 12 Aug", null]].map(([p, f, s, tx]) => (
            <div key={p} className="fl-row" style={{ gridTemplateColumns: "1fr auto auto", cursor: "default" }}>
              <span style={{ font: "var(--type-body-md)" }}>{p}</span>
              <Num value={f} tone="flat" />
              <span style={{ display: "flex", alignItems: "center", gap: 8, font: "var(--type-mono-xs)", color: "var(--text-subtle)", minWidth: 120, justifyContent: "flex-end" }}>
                {s}{tx && <a href="https://bscscan.com" target="_blank" rel="noreferrer" style={{ display: "flex", gap: 4, alignItems: "center" }}>{tx}<Icon name="external" size={12} /></a>}
              </span>
            </div>
          ))}
          <div style={{ padding: 16, borderTop: "1px solid var(--line-1)", font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)", color: "var(--text-subtle)" }}>
            Fees are taken from your funding balance. Removing the agent stops billing at the end of the current period.
          </div>
        </section>
      )}
      </>)}
    </div>
  );
}

Object.assign(window, { HiredAgentScreen });
})();
