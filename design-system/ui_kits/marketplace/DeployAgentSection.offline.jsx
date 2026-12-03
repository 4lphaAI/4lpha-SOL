(function () {
const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
const Icon = (p) => { const C = NS().Icon; return C ? React.createElement(C, p) : null; };
const Button = (p) => { const C = NS().Button; return C ? React.createElement(C, p) : null; };
const Input = (p) => { const C = NS().Input; return C ? React.createElement(C, p) : null; };
const Select = (p) => { const C = NS().Select; return C ? React.createElement(C, p) : null; };
const Checkbox = (p) => { const C = NS().Checkbox; return C ? React.createElement(C, p) : null; };
const StatusBadge = (p) => { const C = NS().StatusBadge; return C ? React.createElement(C, p) : null; };
const SegmentedToggle = (p) => { const C = NS().SegmentedToggle; return C ? React.createElement(C, p) : null; };

const WORDS = [
  { word: "Trading", color: "var(--cat-yield)" },
  { word: "LPing", color: "var(--cat-lp)" },
  { word: "Lending", color: "var(--cat-health)" },
];

const KINDS = [
  { id: "grid", label: "Grid Agent", icon: "grid-trading", color: "var(--cat-grid)", tint: "var(--cat-grid-tint)",
    blurb: "Automated grid market making that buys low and sells high as market price moves.",
    simLabel: "Backtest window", simNote: "Replays the ladder against historical pair data before any capital moves." },
  { id: "trading", label: "Trading Agent", icon: "yield", color: "var(--cat-yield)", tint: "var(--cat-yield-tint)",
    blurb: "Screens eligible markets, sizes entries, and automatically manages buys & exits 24/7.",
    simLabel: "Backtest window", simNote: "Replays the model against historical pair data before any capital moves." },
  { id: "lp", label: "LP Agent", icon: "lp-rebalance", color: "var(--cat-lp)", tint: "var(--cat-lp-tint)",
    blurb: "Routes liquidity to the best APR or fees with auto rebalance, compound & risk exits.",
    simLabel: "Backtest window", simNote: "Replays range, rebalance and fee behaviour over the selected pool history." },
  { id: "health", label: "Lending Agent", icon: "health-shield", color: "var(--cat-health)", tint: "var(--cat-health-tint)",
    blurb: "Monitors lending positions loan health and automatically repays before liquidation.",
    simLabel: "Stress window", simNote: "Replays the collateral drawdown of the window against your triggers." },
];

const GUIDE_LINKS = {
  grid: "https://docs.4lpha.tech/#grid",
  trading: "https://docs.4lpha.tech/#trading",
  lp: "https://docs.4lpha.tech/#lp",
  health: "https://docs.4lpha.tech/#lending",
};
const TUTORIAL_LINK = "https://www.youtube.com/watch?v=1uIeKGeg1no&list=PLOMsGmPsK-0Q";

const VENUES = {
  grid: ["PancakeSwap"],
  trading: ["Four.meme", "Flap.sh", "bStocks", "Uniswap", "Ondo", "PancakeSwap"],
  lp: ["PancakeSwap"],
  health: ["Venus"],
};

const MODELS = ["GLM-4-32B", "Grok-4.3", "DeepSeek V4 Pro", "GPT-5.1", "Claude Sonnet 4.6", "Qwen3 Max"];
const FALLBACKS = ["Gemini 2.5 Flash Lite", "DeepSeek Chat V3.1", "Qwen Flash"];

/* Execution models — quant-tuned starting defaults per asset tier / posture.
   Picking one overwrites the primary controls it lists in `set`. */
const PRESETS = {
  grid: [
    { id: "tight", label: "Tight Scalp", gap: "up to 0,45%", note: "Dense levels, highest fill rate.",
      set: { takeProfit: "3", stopLoss: "5" } },
    { id: "balanced", label: "Balanced", gap: "up to 0,90%", note: "Standard ladder for BNB pairs.",
      set: { takeProfit: "6", stopLoss: "10" } },
    { id: "wide", label: "Wide Band", gap: "up to 1,50%", note: "Fewer levels, lower churn.",
      set: { takeProfit: "12", stopLoss: "15" } },
    { id: "volatile", label: "High Volatility", gap: "up to 3,00%", note: "Wide band for thin pairs.",
      set: { takeProfit: "25", stopLoss: "25" } },
  ],
  trading: [
    { id: "tradfi", label: "TradFi", agenticWallet: true, note: "Tokenized US stocks only (bStocks + Ondo)",
      set: {} },
    { id: "blue", label: "Mid-Cap", note: "$10M – $1B. Balanced entry gate and sizing",
      set: { confidence: "80", minMcap: "10,000,000", maxMcap: "1,000,000,000", perTrade: "0.02", tp1: "40", stopLoss: "25", holdTime: "1,440", maxPositions: "3" } },
    { id: "mid", label: "Degen", note: "Runners under $1M selected from Four.meme and Flap.sh",
      set: { confidence: "75", minMcap: "", maxMcap: "1,000,000", perTrade: "0.01", tp1: "60", stopLoss: "35", holdTime: "480", maxPositions: "4" } },
    { id: "small", label: "Sigma", note: "Machine learning to spot daily runners by 4lpha",
      set: { confidence: "72", minMcap: "", maxMcap: "", perTrade: "0.005", tp1: "100", stopLoss: "50", holdTime: "120", maxPositions: "5" } },
  ],
  lp: [
    { id: "wide", label: "Sigma", note: "Machine learning to route liquidity for the highest available Fee & APR.",
      set: { perTrade: "0.02", capital: "0.1", maxPositions: "3", routeBy: "fee", noReentry: true, tp1: "40", stopLoss: "25", holdTime: "1,440", moonbag: true, rebalanceOn: true, compoundOn: true, slippage: "3", gas: "Standard", primary: "GLM-4-32B", fallback: "Gemini 2.5 Flash Lite" } },
    { id: "blue", label: "Custom", note: "Manually select a pool for the LP Agent to manage the position.",
      set: { width: "8", checkEvery: "60", outDelay: "300", rebalanceMode: "Both ways" } },
  ],
  health: [
    { id: "conservative", label: "Conservative", note: "Acts early, restores a large buffer.",
      set: { trigger: "1.35", target: "1.90", reservePct: "30" } },
    { id: "balanced", label: "Balanced", note: "Standard buffer for BNB collateral.",
      set: { trigger: "1.20", target: "1.50", reservePct: "20" } },
    { id: "aggressive", label: "Aggressive", note: "Keeps capital deployed, thinner margin of safety.",
      set: { trigger: "1.10", target: "1.35", reservePct: "15" } },
  ],
};

const DEFAULT_PRESET = { grid: "balanced", trading: "small", lp: "blue", health: "balanced" };

const CONFIG = {
  grid: [
    { title: "Agent", fields: [
      { k: "agentName", label: "Agent name", type: "text", v: "Grid Agent 01" },
      { k: "capital", label: "Total capital", type: "stepper", v: "0.02", step: 0.01, min: 0.02, suffix: "BNB" },
      { k: "utilization", label: "Capital utilization", type: "stepper", hintInline: true, v: "50", step: 5, min: 30, max: 50, suffix: "%",
        hint: "Share of total capital held in live grid orders. Between 30% and 50%; the rest stays as idle inventory." },
      { k: "requoteMode", type: "hidden", v: "limit" },
      { k: "maxRequotes", label: "Max requotes daily", type: "limitNum", modeKey: "requoteMode", v: "10", step: 1, min: 1,
        hint: "How many times per day the agent may cancel and re-place the ladder. Toggle Unlimited to remove the daily cap." },
    ] },
    { title: "Pool", fields: [
      { k: "pool", label: "Pool", type: "pool", v: "WBNB-USDT-001" },
    ] },
    { title: "Exit", fields: [
      { k: "tpOn", type: "hidden", v: true },
      { k: "takeProfit", label: "Take profit", type: "numToggle", on: "tpOn", v: "6", suffix: "%" },
      { k: "slOn", type: "hidden", v: true },
      { k: "stopLoss", label: "Stop loss", type: "numToggle", on: "slOn", v: "10", suffix: "%" },
    ] },
    { title: "Advanced settings", adv: true, fields: [
      { k: "gas", label: "Gas priority", type: "select", v: "Standard", options: ["Low", "Standard", "High"] },
      { k: "quicknode", label: "QuickNode RPC x402", type: "toggle", v: false, text: "Pay per request for faster reads", exclusiveWith: "customRpc" },
      { k: "customRpc", label: "Custom RPC", type: "toggle", v: false, text: "Use your own RPC endpoint", exclusiveWith: "quicknode", inputKey: "customRpcUrl", inputPlaceholder: "https://your-rpc-endpoint.com" },
    ] },
  ],
  trading: [
    { title: "Agent", fields: [
      { k: "agentName", label: "Agent name", type: "text", v: "Trading Agent 01" },
      { k: "perTrade", label: "BNB per entry", type: "stepper", v: "0.005", step: 0.002, min: 0.005, suffix: "BNB" },
      { k: "capital", label: "Total capital", type: "stepper", v: "0.02", step: 0.01, min: 0.02, suffix: "BNB" },
      { k: "maxPositions", label: "Max open positions", type: "stepper", v: "3", step: 1, min: 1 },
    ] },
    { title: "Entry filter", fields: [
      { k: "minMcap", label: "Min market cap", type: "num", v: "10,000,000", prefix: "$", lockedByPreset: ["small"] },
      { k: "maxMcap", label: "Max market cap", type: "num", v: "", prefix: "$", hint: "Leave empty for no ceiling.", lockedByPreset: ["small"] },
      { k: "noReentry", label: "check", type: "check", v: true, text: "No re-entry" },
    ] },
    { title: "Exit (if you do not make a choice, the LLM model will decide)", fields: [
      { k: "tp1On", type: "hidden", v: true },
      { k: "tp1", label: "Take profit", type: "numToggle", on: "tp1On", v: "100", suffix: "%", step: 5, min: 0 },
      { k: "stopLossOn", type: "hidden", v: true },
      { k: "stopLoss", label: "Stop loss", type: "numToggle", on: "stopLossOn", v: "50", suffix: "%", step: 5, min: 0 },
      { k: "holdTime", label: "Max holding time", type: "num", v: "480", suffix: "min", alignAsCheckbox: true, step: 60, noLimitAtMin: true },
      { k: "moonbag", label: "check", type: "check", v: true, text: "Move the stop to break-even after the last take-profit target fills." },
    ] },
    { title: "Risk and execution", fields: [
      { k: "slippage", label: "Slippage tolerance", type: "stepper", v: "3", step: 0.5, min: 0.5, max: 5, suffix: "%", hint: "Between 0.5% and 5%." },
      { k: "gas", label: "Gas priority", type: "select", v: "Standard", options: ["Low", "Standard", "High"] },
      { k: "primary", label: "Primary model", type: "select", v: "GLM-4-32B", options: MODELS },
      { k: "fallback", label: "Fallback model", type: "select", v: "Gemini 2.5 Flash Lite", options: FALLBACKS },
    ] },
    { title: "Advanced settings", adv: true, note: "Pay-per-call data feeds and optional trading guidance. These never override wallet controls, slippage, stop-loss, or rug protection.", fields: [
      { k: "quicknode", label: "QuickNode RPC x402", type: "toggle", v: false, text: "Pay per request for faster reads", exclusiveWith: "customRpc" },
      { k: "customRpc", label: "Custom RPC", type: "toggle", v: false, text: "Use your own RPC endpoint", exclusiveWith: "quicknode", inputKey: "customRpcUrl", inputPlaceholder: "https://your-rpc-endpoint.com" },
      { k: "cmcHub", label: "CMC Agent Hub x402", type: "toggle", v: false, text: "Pay per request for CoinMarketCap agent data" },
      { k: "instructions", label: "Instructions", type: "textarea", v: "", placeholder: "Example: Prefer clean momentum reclaims with confirming volume. Avoid chasing vertical candles after the first impulse.", hint: "Soft preference layer only. Use plain English or Chinese to describe the setups this agent should favor or avoid. This is applied during entry timing only." },
      { k: "skillFile", label: "Add Skill", type: "skillFile", v: null },
    ] },
  ],
  lp: [
    { title: "Agent", fields: [
      { k: "agentName", label: "Agent name", type: "text", v: "LP Agent 01" },
      { k: "perTrade", label: "Deposit per position", type: "stepper", v: "0.02", step: 0.01, min: 0.01, suffix: "BNB" },
      { k: "capital", label: "Total capital", type: "stepper", v: "0.1", step: 0.01, min: 0.02, suffix: "BNB" },
      { k: "maxPositions", label: "Max open positions", type: "stepper", v: "3", step: 1, min: 1 },
    ] },
    { title: "Entry filter", fields: [
      { k: "routeBy", type: "radioCheck", value: "fee", v: "fee", text: "Highest fee" },
      { k: "routeBy", type: "radioCheck", value: "volume", v: "fee", text: "Highest volume" },
      { k: "noReentry", label: "check", type: "check", v: true, text: "No re-entry" },
    ] },
    { title: "Exit (if you do not make a choice, the LLM model will decide)", fields: [
      { k: "tp1On", type: "hidden", v: true },
      { k: "tp1", label: "Take profit", type: "numToggle", on: "tp1On", v: "40", suffix: "%", step: 5, min: 0 },
      { k: "stopLossOn", type: "hidden", v: true },
      { k: "stopLoss", label: "Stop loss", type: "numToggle", on: "stopLossOn", v: "25", suffix: "%", step: 5, min: 0 },
      { k: "holdTime", label: "Max holding time", type: "num", v: "1,440", suffix: "min", alignAsCheckbox: true, step: 60, noLimitAtMin: true },
      { k: "moonbag", label: "check", type: "check", v: true, text: "Move the stop to break-even after the last take-profit target fills." },
    ] },
    { title: "Position management", fields: [
      { k: "rebalanceOn", type: "codeToggle", code: "AR", v: true, text: "Auto-rebalance" },
      { k: "compoundOn", type: "codeToggle", code: "AC", v: true, text: "Auto-compound" },
    ] },
    { title: "Risk and execution", fields: [
      { k: "slippage", label: "Slippage tolerance", type: "stepper", v: "3", step: 0.5, min: 0.5, max: 5, suffix: "%", hint: "Between 0.5% and 5%." },
      { k: "gas", label: "Gas priority", type: "select", v: "Standard", options: ["Low", "Standard", "High"] },
      { k: "primary", label: "Primary model", type: "select", v: "GLM-4-32B", options: MODELS },
      { k: "fallback", label: "Fallback model", type: "select", v: "Gemini 2.5 Flash Lite", options: FALLBACKS },
    ] },
    { title: "Advanced settings", adv: true, note: "Pay-per-call data feeds and optional strategy guidance. These never override wallet controls, slippage, stop-loss, or rug protection.", fields: [
      { k: "quicknode", label: "QuickNode RPC x402", type: "toggle", v: false, text: "Pay per request for faster reads", exclusiveWith: "customRpc" },
      { k: "customRpc", label: "Custom RPC", type: "toggle", v: false, text: "Use your own RPC endpoint", exclusiveWith: "quicknode", inputKey: "customRpcUrl", inputPlaceholder: "https://your-rpc-endpoint.com" },
      { k: "cmcHub", label: "CMC Agent Hub x402", type: "toggle", v: false, text: "Pay per request for CoinMarketCap agent data" },
      { k: "instructions", label: "Instructions", type: "textarea", v: "", placeholder: "Example: Prefer pools with rising volume and tightening spreads. Avoid rebalancing during the first 10 minutes after a CEX listing.", hint: "Soft preference layer only. Use plain English or Chinese to describe how this agent should manage the position." },
      { k: "skillFile", label: "Add Skill", type: "skillFile", v: null },
    ] },
  ],
  lpCustom: [
    { title: "Agent", fields: [
      { k: "agentName", label: "Agent name", type: "text", v: "LP Agent 01" },
      { k: "capital", label: "Total capital", type: "stepper", v: "0.02", step: 0.01, min: 0.02, suffix: "BNB" },
    ] },
    { title: "Pool", fields: [
      { k: "pool", label: "Pool", type: "pool", v: "WBNB-USDT-001" },
    ] },
    { title: "", fields: [
      { k: "liquidityChart", type: "liquidityChart", v: null },
    ] },
    { title: "Price range", fields: [
      { k: "minPrice", type: "hidden", v: "598.40" },
      { k: "maxPrice", type: "hidden", v: "648.10" },
      { k: "priceRangeUI", type: "priceRangeGroup", v: null },
    ] },
    { title: "Position management", fields: [
      { k: "rebalanceOn", type: "hidden", v: true },
      { k: "compoundOn", type: "hidden", v: true },
      { k: "tpOn", type: "hidden", v: false },
      { k: "slOn", type: "hidden", v: false },
      { k: "rebalanceMode", type: "hidden", v: "Both ways" },
      { k: "rebalanceSchedule", type: "hidden", v: "1" },
      { k: "rebalanceCooldown", type: "hidden", v: "1" },
      { k: "rebalanceCooldownUnit", type: "hidden", v: "hours" },
      { k: "minFees", type: "hidden", v: "10" },
      { k: "tpPercent", type: "hidden", v: "20" },
      { k: "slPercent", type: "hidden", v: "15" },
      { k: "modeRowsUI", type: "modeRows", v: null },
    ] },
    { title: "Risk and execution", fields: [
      { k: "slippage", label: "Slippage tolerance", type: "stepper", v: "3", step: 0.5, min: 0.5, max: 5, suffix: "%" },
      { k: "gas", label: "Gas priority", type: "select", v: "Standard", options: ["Low", "Standard", "High"] },
      { k: "primary", label: "Primary model", type: "select", v: "GLM-4-32B", options: MODELS },
      { k: "fallback", label: "Fallback model", type: "select", v: "Gemini 2.5 Flash Lite", options: FALLBACKS },
    ] },
    { title: "Advanced settings", adv: true, note: "Pay-per-call data feeds and optional strategy guidance. These never override wallet controls, slippage, stop-loss, or rug protection.", fields: [
      { k: "quicknode", label: "QuickNode RPC x402", type: "toggle", v: false, text: "Pay per request for faster reads", exclusiveWith: "customRpc" },
      { k: "customRpc", label: "Custom RPC", type: "toggle", v: false, text: "Use your own RPC endpoint", exclusiveWith: "quicknode", inputKey: "customRpcUrl", inputPlaceholder: "https://your-rpc-endpoint.com" },
      { k: "cmcHub", label: "CMC Agent Hub x402", type: "toggle", v: false, text: "Pay per request for CoinMarketCap agent data" },
      { k: "instructions", label: "Instructions", type: "textarea", v: "", placeholder: "Example: Widen the range ahead of scheduled unlocks. Avoid rebalancing during the first 10 minutes after a CEX listing.", hint: "Soft preference layer only. Use plain English or Chinese to describe how this agent should manage the position." },
      { k: "skillFile", label: "Add Skill", type: "skillFile", v: null },
    ] },
  ],
  health: [
    { title: "Agent", fields: [
      { k: "agentName", label: "Agent name", type: "text", v: "Lending Agent 01" },
      { k: "capital", label: "Total capital", type: "stepper", v: "0.05", step: 0.01, min: 0.01, suffix: "BNB" },
    ] },
    { title: "Guarded account", fields: [
      { k: "guarded", type: "guarded", v: null },
    ] },
    { title: "Triggers", fields: [
      { k: "trigger", label: "Act below health factor", type: "stepper", v: "1.20", step: 0.05, min: 1.05 },
      { k: "target", label: "Restore health factor to", type: "stepper", v: "1.50", step: 0.05, max: 3.00 },
      { k: "reservePct", label: "Reserve kept as BNB", type: "stepper", v: "20", step: 5, min: 10, max: 50, suffix: "%",
        hint: "The rest is swapped to USDT and supplied to Venus." },
    ] },
    { title: "Repair", fields: [
      { k: "maxRepay", label: "Max repay per event", type: "stepper", v: "", prefix: "$", step: 1, min: 0,
        hint: "Suggested from supported debt and Total capital once account data and BNB price are available. You can enter your own amount." },
      { k: "rescueCount", label: "Rescues to reserve gas for", type: "stepper", v: "6", step: 1, min: 1, max: 24,
        hint: "The guard will still rescue beyond this — refusing a rescue is the trap it exists to avoid." },
      { k: "cooldown", label: "Cooldown between repays", type: "stepper", v: "300", step: 60, min: 300, max: 86400, suffix: "sec" },
    ] },
  ],
};

/* TradFi — tokenized equities. One execution model with four modes; each mode
   swaps the whole form, so the filters stay specific to what that mode does. */
const TRADFI_MODES = [
  { id: "ai", label: "AI Trade", icon: ((window.__resources&&window.__resources["a_mode_ai_png"])||"../../assets/mode-ai.png"), agenticWallet: true, note: "The model screens tokenized equities and manages entries and exits." },
  { id: "sched", label: "Schedule buy", icon: ((window.__resources&&window.__resources["a_mode_sched_png"])||"../../assets/mode-sched.png"), note: "Buys a fixed amount of one tokenized stock on a set frequency." },
  { id: "dca", label: "Auto DCA", icon: ((window.__resources&&window.__resources["a_mode_dca_png"])||"../../assets/mode-dca.png"), note: "Opens with a base order, then adds a DCA order each time price drops one step." },
  { id: "smart", label: "Smart Portfolio", icon: ((window.__resources&&window.__resources["a_mode_smart_png"])||"../../assets/mode-smart.png"), note: "Holds a weighted basket and rebalances back to target." },
];

const TF_STOCKS = ["NVDAx", "TSLAx", "AAPLx", "MSFTx", "GOOGLx", "METAx", "AMZNx", "COINx", "MSTRx", "SPYx"];
const TF_WEIGHTS = [
  { sym: "NVDAx", w: "30" },
  { sym: "TSLAx", w: "25" },
  { sym: "AAPLx", w: "25" },
  { sym: "SPYx", w: "20" },
];

function TradFiModes({ value, onChange }) {
  const [hover, setHover] = React.useState(null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 }}>
      {TRADFI_MODES.map((m) => {
        const on = m.id === (value || "ai");
        const tip = hover === m.id;
        return (
          <div key={m.id} style={{ position: "relative" }} onMouseEnter={() => setHover(m.id)} onMouseLeave={() => setHover((h) => (h === m.id ? null : h))}>
            <button type="button" onClick={() => onChange(m.id)} title=""
              style={{ width: "100%", textAlign: "center", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, padding: "10px 14px", borderRadius: "var(--radius-sm)", background: on ? "var(--cat-yield-tint)" : "var(--surface-sunken)", border: `1px solid ${on ? "var(--cat-yield)" : "var(--line-1)"}` }}>
              <span aria-hidden="true" style={{ width: 32, height: 32, flex: "0 0 auto", display: "block", background: on ? "var(--cat-yield)" : "var(--ink-1)", opacity: on ? 1 : 0.65, WebkitMaskImage: `url("${m.icon}")`, maskImage: `url("${m.icon}")`, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "center", maskPosition: "center" }} />
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: on ? "var(--cat-yield)" : "var(--ink-1)" }}>{m.label}</span>
            </button>
            {m.agenticWallet ? (
              <span aria-label="Supports Agentic Wallet" title="Supports Agentic Wallet"
                style={{ position: "absolute", top: -8, right: 10, display: "flex", alignItems: "center", height: 18, padding: "0 7px", borderRadius: 999, background: "var(--surface-card)", border: "1px solid rgb(240 185 11 / 0.45)", pointerEvents: "none", width: 69 }}>
                <img src={((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||"../../assets/protocols/binance-agentic-wallet.png"))} alt="" style={{ height: 7, width: "auto", display: "block" }} />
              </span>
            ) : null}
            {tip ? (
              <span role="tooltip"
                style={{ position: "absolute", left: 0, right: 0, bottom: "calc(100% + 8px)", zIndex: 20, padding: "8px 10px", borderRadius: "var(--radius-sm)", background: "var(--surface-raised, #1a1d21)", border: "1px solid var(--line-2, var(--line-1))", boxShadow: "0 8px 24px rgba(0,0,0,.45)", font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)", color: "var(--ink-1)", display: "block" }}>
                {m.note}
                {m.agenticWallet ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, padding: "6px 9px", borderRadius: "var(--radius-xs, 4px)", border: "1px solid rgb(240 185 11 / 0.55)", background: "rgb(240 185 11 / 0.06)", color: "#F0B90B", font: "var(--weight-medium) var(--text-xs)/1.3 var(--font-sans)" }}>
                    AI Trade supports Agentic Wallet.
                  </span>
                ) : null}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
    </div>
  );
}

const TF_BASKETS = [
  { name: "Magnificent", syms: ["MSFTB", "GOOGLB", "NVDAB", "TSLAB", "METAB"] },
  { name: "AI Chips", syms: ["NVDAB", "TSMB", "MRVLB", "INTCB"] },
  { name: "ETF", syms: ["SPYB", "QQQB", "TQQQB"] },
  { name: "Crypto Stocks", syms: ["COINB", "MSTRB", "CRCLB", "HOODB"] },
  { name: "Memory", syms: ["SKHYB", "SNDKB"] },
  { name: "Elon Musk", syms: ["SPCXB", "TSLAB"] },
];
const TF_PICK_STOCKS = Array.from(new Set([...TF_STOCKS, ...TF_BASKETS.flatMap((b) => b.syms)]));
const TF_MIN_STOCKS = 2, TF_MAX_STOCKS = 5, TF_MIN_WEIGHT = 10;
const tfMinCapital = (n) => 50 + 25 * Math.max(0, n - TF_MIN_STOCKS);
const tfBase = (s) => s.replace(/(x|B)$/, "");
const TF_SMART_SCORE = { NVDA: 5, MSFT: 5, AAPL: 5, SPY: 5, GOOGL: 4, AMZN: 4, QQQ: 4, META: 3.5, TSM: 3.5, TSLA: 2.5, COIN: 2.5, MSTR: 2, HOOD: 2, MRVL: 2, INTC: 1.5, CRCL: 1.5, TQQQ: 1.5 };
function tfFixSum(ws) {
  const out = ws.map((w) => Math.floor(w));
  let left = 100 - out.reduce((a, b) => a + b, 0);
  const order = ws.map((w, i) => [w - Math.floor(w), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; left > 0; k++, left--) out[order[k % order.length][1]]++;
  return out;
}
function tfEqual(syms) { return tfFixSum(syms.map(() => 100 / syms.length)); }
function tfSmart(syms) {
  const sc = syms.map((s) => TF_SMART_SCORE[tfBase(s)] || 1);
  let fixed = syms.map(() => false), ws = [];
  for (let pass = 0; pass < syms.length; pass++) {
    const free = 100 - fixed.filter(Boolean).length * TF_MIN_WEIGHT;
    const sum = sc.reduce((a, s, i) => a + (fixed[i] ? 0 : s), 0);
    ws = sc.map((s, i) => (fixed[i] ? TF_MIN_WEIGHT : (s / sum) * free));
    const low = ws.findIndex((w, i) => !fixed[i] && w < TF_MIN_WEIGHT);
    if (low < 0) break;
    fixed[low] = true;
  }
  return tfFixSum(ws);
}
function StockAvatar({ sym, size = 22, ring }) {
  let h = 0; for (const c of tfBase(sym)) h = (h * 31 + c.charCodeAt(0)) % 360;
  return (
    <span title={sym} style={{ width: size, height: size, flex: "0 0 auto", borderRadius: 999, display: "grid", placeItems: "center", background: "oklch(0.62 0.13 " + h + ")", color: "#fff", font: "var(--weight-medium) " + Math.round(size * 0.36) + "px/1 var(--font-sans)", boxShadow: ring ? "0 0 0 2px var(--surface-sunken)" : "none" }}>{tfBase(sym).slice(0, 2)}</span>
  );
}
function BasketMarquee({ onPick }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      {TF_BASKETS.map((b) => (
        <button key={b.name} type="button" onClick={() => onPick(b.syms)}
          style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 12, padding: "8px 14px 8px 10px", borderRadius: 999, background: "var(--surface-sunken)", border: "1px solid var(--line-1)" }}>
          <span style={{ display: "flex" }}>{b.syms.map((s, i) => <span key={s} style={{ marginLeft: i ? -7 : 0, display: "flex" }}><StockAvatar sym={s} ring /></span>)}</span>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)", whiteSpace: "nowrap" }}>{b.name}</span>
        </button>
      ))}
    </div>
  );
}
function StockPicker({ value, options, onChange }) {
  return (
    <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, flex: "0 0 auto" }}>
      <StockAvatar sym={value} />
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Change stock"
        style={{ cursor: "pointer", appearance: "none", WebkitAppearance: "none", background: "transparent", border: "none", outline: "none", padding: "4px 18px 4px 0", width: 66, font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>
        {options.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <span aria-hidden="true" style={{ position: "absolute", right: 6, top: "50%", width: 6, height: 6, marginTop: -5, borderRight: "1.5px solid var(--text-subtle)", borderBottom: "1.5px solid var(--text-subtle)", transform: "rotate(45deg)", pointerEvents: "none" }} />
    </span>
  );
}
function WeightsField({ value, onChange: setRows, values, set }) {
  const rows = value && value.length ? value : TF_WEIGHTS;
  const onChange = (next) => {
    setRows(next);
    const c = toNum(values && values.capital), m = tfMinCapital(next.length);
    if (set && (!isFinite(c) || c < m)) set("capital", String(m));
  };
  const total = rows.reduce((a, r) => a + (parseFloat(r.w) || 0), 0);
  const remaining = 100 - total;
  const setRow = (i, patch) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const avail = TF_PICK_STOCKS.filter((s) => !rows.some((r) => r.sym === s));
  const apply = (syms, fn) => { const ws = fn(syms); onChange(syms.map((s, i) => ({ sym: s, w: String(ws[i]) }))); };
  const canAdd = rows.length < TF_MAX_STOCKS && avail.length;
  const canRemove = rows.length > TF_MIN_STOCKS;
  const pill = { cursor: "pointer", padding: "7px 14px", borderRadius: 999, background: "var(--surface-sunken)", border: "1px solid var(--line-1)", color: "var(--text-muted)", font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)" };
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <BasketMarquee onPick={(syms) => apply(syms, tfEqual)} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" style={pill} onClick={() => apply(rows.map((r) => r.sym), tfSmart)}>Smart</button>
          <button type="button" style={pill} onClick={() => apply(rows.map((r) => r.sym), tfEqual)}>Equal</button>
        </div>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--text-muted)" }}>
          Remaining <span style={{ color: remaining === 0 ? "var(--ink-1)" : "var(--loss)" }}>{remaining > 0 ? "+" : ""}{remaining}%</span>/100%
        </span>
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        {rows.map((r, i) => (
          <div key={r.sym} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)" }}>
            <StockPicker value={r.sym} options={[r.sym, ...avail]} onChange={(sym) => setRow(i, { sym })} />
            <span style={{ flex: 1, minWidth: 40, height: 6, borderRadius: 999, background: "var(--line-1)", overflow: "hidden", display: "block" }}>
              <span style={{ display: "block", height: "100%", width: Math.min(100, parseFloat(r.w) || 0) + "%", background: "var(--cat-yield)" }} />
            </span>
            <span style={{ width: 150, flex: "0 0 auto" }}>
              <NumStepper value={r.w} onChange={(v) => setRow(i, { w: v })} step={5} min={TF_MIN_WEIGHT} max={100} suffix="%" />
            </span>
            <button type="button" disabled={!canRemove} onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label={"Remove " + r.sym}
              style={{ cursor: canRemove ? "pointer" : "not-allowed", opacity: canRemove ? 1 : 0.35, width: 26, height: 26, borderRadius: 6, border: "1px solid var(--line-1)", background: "transparent", color: "var(--text-subtle)", fontSize: 15, lineHeight: 1, flex: "0 0 auto" }}>×</button>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
        {canAdd ? (
          <select value="" onChange={(e) => e.target.value && onChange([...rows, { sym: e.target.value, w: String(TF_MIN_WEIGHT) }])}
            style={{ ...pill, padding: "7px 10px" }}>
            <option value="">+ Add Stocks</option>
            {avail.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        ) : <span />}
      </div>
    </div>
  );
}

const SCHED_FREQS = ["1 hour", "4 hours", "8 hours", "12 hours", "Daily", "Weekly"];
const SCHED_FIRST = ["Now", "Custom"];
const SCHED_TIMES = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0") + ":00");

function ScheduleField({ values, set }) {
  const freq = values.schedFreq || "Weekly";
  const first = values.schedFirst || "Now";
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "grid", gap: 8 }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>Frequency</span>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(118px, 1fr))", gap: 8 }}>
          {SCHED_FREQS.map((o) => {
            const on = o === freq;
            return (
              <button key={o} type="button" onClick={() => set("schedFreq", o)}
                style={{ cursor: "pointer", padding: "12px 10px", borderRadius: "var(--radius-sm)", background: on ? "var(--cat-yield-tint)" : "var(--surface-sunken)", border: `1px solid ${on ? "var(--cat-yield)" : "var(--line-1)"}`, font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: on ? "var(--cat-yield)" : "var(--ink-1)" }}>{o}</button>
            );
          })}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16 }}>
        <div className="fl-field">
          <FieldLabel label="First buy time" hint={first === "Now" ? "The first cycle runs as soon as the agent is deployed, then repeats on the frequency above." : "The first cycle runs at the date and time you pick, then repeats on the frequency above."} />
          <Select value={first} options={SCHED_FIRST} onChange={(e) => set("schedFirst", e.target.value)} />
        </div>
        {first === "Custom" ? (
          <div className="fl-field">
            <label className="fl-field__label">Start date</label>
            <input type="date" value={values.schedStartDate || ""} onChange={(e) => set("schedStartDate", e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--radius-sm)", background: "var(--surface-input)", border: "1px solid var(--line-1)", color: "var(--ink-1)", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", outline: "none" }} />
          </div>
        ) : null}
        {first === "Custom" ? (
          <div className="fl-field">
            <label className="fl-field__label">Start time</label>
            <Select value={values.schedStartTime || "18:00"} options={SCHED_TIMES} onChange={(e) => set("schedStartTime", e.target.value)} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* NAV guard: a premium ceiling against the underlying stock. A breach holds the
   cycle rather than cancelling the agent, the same way a buy price range does. */
function NavGuardField({ values, set }) {
  const on = values.navGuard !== false;
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Checkbox checked={on} onChange={(v) => set("navGuard", v)}>Guard NAV — do not buy while the token trades above the stock it tracks.</Checkbox>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16 }}>
        <div className="fl-field" style={{ opacity: on ? 1 : 0.4, pointerEvents: on ? "auto" : "none" }}>
          <FieldLabel label="Max premium to NAV" hint="A breach postpones that cycle instead of cancelling it: the buy is skipped for the period and the schedule resumes at the next cycle once the premium is back inside the limit — the same behaviour as a buy price range." />
          <NumStepper value={values.navPremium} onChange={(v) => set("navPremium", v)} step={0.1} min={0} max={10} suffix="%" />
        </div>
        <div className="fl-field">
          <FieldLabel label="Slippage tolerance" hint="Between 0.5% and 5%." />
          <NumStepper value={values.slippage} onChange={(v) => set("slippage", v)} step={0.5} min={0.5} max={5} suffix="%" />
        </div>
      </div>
    </div>
  );
}

const END_RULES = [
  { id: "budget", label: "Run until the budget is spent" },
  { id: "date", label: "Run until a date" },
  { id: "runs", label: "Run a set number of times" },
];

function EndRuleField({ values, set }) {
  const sel = values.endRule || "budget";
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 8, alignItems: "start" }}>
      {END_RULES.map((r) => {
        const on = r.id === sel;
        return (
          <div key={r.id} style={{ display: "grid", gap: 10, padding: "12px 14px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: `1px solid ${on ? "var(--cat-yield)" : "var(--line-1)"}` }}>
            <Checkbox checked={on} onChange={() => set("endRule", r.id)}>{r.label}</Checkbox>
            {r.id === "date" && on ? (
              <input type="date" value={values.endDate || ""} onChange={(e) => set("endDate", e.target.value)}
                style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--radius-sm)", background: "var(--surface-input)", border: "1px solid var(--line-1)", color: "var(--ink-1)", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", outline: "none" }} />
            ) : null}
            {r.id === "runs" && on ? (
              <NumStepper value={values.endRuns} onChange={(v) => set("endRuns", v)} step={1} min={1} suffix="runs" />
            ) : null}
          </div>
        );
      })}
      </div>
      <span style={{ font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)", color: "var(--text-subtle)" }}>Pick one. Postponed cycles do not count as runs.</span>
    </div>
  );
}

const TF_MODE_SECTION = { title: "Mode", fields: [{ k: "tradfiMode", type: "tradfiModes", v: "ai" }] };

const TF_RISK = { title: "Risk and execution", checkRow: true, fields: [
  { k: "slippage", label: "Slippage tolerance", type: "stepper", v: "1", step: 0.5, min: 0.5, max: 5, suffix: "%", hint: "Between 0.5% and 5%." },
  { k: "crashProtect", label: "check", type: "check", v: true, text: "Crash protection" },
  { k: "noReentry", label: "check", type: "check", v: true, text: "No re-entry" },
  { k: "gas", label: "Gas priority", type: "select", v: "Standard", options: ["Low", "Standard", "High"] },
  { k: "primary", label: "Primary model", type: "select", v: "GLM-4-32B", options: MODELS },
  { k: "fallback", label: "Fallback model", type: "select", v: "Gemini 2.5 Flash Lite", options: FALLBACKS },
] };

/* Schedule buy, DCA and portfolio rebalancing are deterministic: no model row. */
const TF_RISK_RULES = { title: "Risk and execution", cols: 4, fields: [
  { k: "slippage", label: "Slippage tolerance", type: "stepper", v: "1", step: 0.5, min: 0.5, max: 5, suffix: "%", hint: "Between 0.5% and 5%." },
] };

/* Schedule buy, Auto DCA and Smart Portfolio run to fixed rules: no model
   guidance, no paid market data — only routing and gas. */
const TF_ADV_RULES = { title: "Advanced settings", adv: true, note: "Execution routing. These never override wallet controls, slippage, stop-loss, or the market-hours guard.", fields: [
  { k: "gas", label: "Gas priority", type: "select", v: "Standard", options: ["Low", "Standard", "High"] },
  { k: "quicknode", label: "QuickNode RPC x402", type: "toggle", v: false, text: "Pay per request for faster reads", exclusiveWith: "customRpc" },
  { k: "customRpc", label: "Custom RPC", type: "toggle", v: false, text: "Use your own RPC endpoint", exclusiveWith: "quicknode", inputKey: "customRpcUrl", inputPlaceholder: "https://your-rpc-endpoint.com" },
] };

const TF_ADV = { title: "Advanced settings", adv: true, note: "Pay-per-call data feeds and optional trading guidance. These never override wallet controls, slippage, stop-loss, or the market-hours guard.", fields: [
  { k: "quicknode", label: "QuickNode RPC x402", type: "toggle", v: false, text: "Pay per request for faster reads", exclusiveWith: "customRpc" },
  { k: "customRpc", label: "Custom RPC", type: "toggle", v: false, text: "Use your own RPC endpoint", exclusiveWith: "quicknode", inputKey: "customRpcUrl", inputPlaceholder: "https://your-rpc-endpoint.com" },
  { k: "equityFeed", label: "CMC Agent Hub x402", type: "toggle", v: false, text: "Pay per request for CoinMarketCap agent data" },
  { k: "instructions", label: "Instructions", type: "textarea", v: "", placeholder: "Example: Favour post-earnings drift on large-cap tech. Stay flat through rate decisions.", hint: "Soft preference layer only. Use plain English or Chinese to describe the setups this agent should favor or avoid." },
  { k: "skillFile", label: "Add Skill", type: "skillFile", v: null },
] };

const TRADFI_SECTIONS = {
  ai: [
    { title: "Agent", cols: 5, fields: [
      { k: "agentName", label: "Agent name", type: "text", v: "TradFi Agent 01" },
      { k: "capital", label: "Total capital", type: "stepper", v: "1,000", step: 100, min: 100, suffix: "USDT" },
      { k: "perTrade", label: "Min per entry", type: "stepper", v: "100", step: 50, min: 50, suffix: "USDT" },
      { k: "maxPerTrade", label: "Max per entry", type: "stepper", v: "500", step: 50, min: 50, suffix: "USDT" },
      { k: "maxPositions", label: "Max open positions", type: "stepper", v: "4", step: 1, min: 1 },
    ] },
    { title: "Exit (if you do not make a choice, the LLM model will decide)", fields: [
      { k: "tp1On", type: "hidden", v: true },
      { k: "tp1", label: "Take profit", type: "numToggle", on: "tp1On", v: "25", suffix: "%", step: 5, min: 0 },
      { k: "stopLossOn", type: "hidden", v: true },
      { k: "stopLoss", label: "Stop loss", type: "numToggle", on: "stopLossOn", v: "15", suffix: "%", step: 5, min: 0 },
      { k: "holdTimeOn", type: "hidden", v: true },
      { k: "holdTime", label: "Max holding time", type: "numToggle", on: "holdTimeOn", v: "4,320", suffix: "min", step: 60, min: 60, offNote: "No limit — LLM model decides when to exit." },
    ] },
    TF_RISK, TF_ADV,
  ],
  sched: [
    { title: "Agent", fields: [
      { k: "agentName", label: "Agent name", type: "text", v: "TradFi Agent 01" },
      { k: "schedAsset", label: "Tokenized stock", type: "select", v: "NVDAx", options: TF_STOCKS },
      { k: "capital", label: "Total budget", type: "stepper", v: "1,000", step: 100, min: 100, suffix: "USDT" },
      { k: "schedAmount", label: "Amount per buy", type: "stepper", v: "100", step: 50, min: 50, suffix: "USDT" },
    ] },
    { title: "Schedule", fields: [
      { k: "schedFreq", type: "hidden", v: "Weekly" },
      { k: "schedFirst", type: "hidden", v: "Now" },
      { k: "schedStartDate", type: "hidden", v: "2026-09-21" },
      { k: "schedStartTime", type: "hidden", v: "18:00" },
      { k: "scheduleUI", type: "scheduleGroup", v: null },
    ] },
    { title: "Risk and execution", fields: [
      { k: "navGuard", type: "hidden", v: true },
      { k: "navPremium", type: "hidden", v: "1.5" },
      { k: "slippage", type: "hidden", v: "1" },
      { k: "navGuardUI", type: "navGuard", v: null },
      { k: "sessionGuard", label: "check", type: "check", v: true, text: "Only buy during US market hours (9:30–16:00 ET, Mon–Fri)." },
    ] },
    { title: "Finish", fields: [
      { k: "endRule", type: "hidden", v: "budget" },
      { k: "endDate", type: "hidden", v: "2026-12-31" },
      { k: "endRuns", type: "hidden", v: "12" },
      { k: "endRuleUI", type: "endRule", v: null },
    ] },
    TF_ADV_RULES,
  ],
  dca: [
    { title: "Agent", cols: 4, fields: [
      { k: "agentName", label: "Agent name", type: "text", v: "TradFi Agent 01" },
      { k: "dcaAsset", label: "Tokenized stock", type: "select", v: "NVDAx", options: TF_STOCKS },
      { k: "dcaStep", label: "Price drop steps", type: "stepper", v: "1", step: 0.5, min: 0.5, max: 20, suffix: "%" },
      { k: "dcaTp", label: "Take profit", type: "stepper", v: "1.5", step: 0.5, min: 0.5, suffix: "%" },
      { k: "dcaBase", label: "Base order size", type: "stepper", v: "100", step: 10, min: 10, suffix: "USDT" },
      { k: "dcaOrder", label: "DCA order size", type: "stepper", v: "100", step: 10, min: 10, suffix: "USDT" },
      { k: "dcaMaxOrders", label: "Max DCA orders", type: "stepper", v: "8", step: 1, min: 1, max: 50 },
      { k: "dcaTotal", label: "Total capital", type: "dcaTotal", v: null },
    ] },
    { title: "Entry", cols: 3, fields: [
      { k: "dcaTriggerOn", type: "hidden", v: false },
      { k: "dcaTrigger", label: "Trigger price", type: "numToggle", on: "dcaTriggerOn", v: "178", suffix: "USDT", step: 1, min: 0, offNote: "Off. The base order buys at market on deploy." },
      { k: "dcaRangeOn", type: "hidden", v: false },
      { k: "dcaRangeMin", type: "hidden", v: "150" },
      { k: "dcaRangeMax", type: "hidden", v: "200" },
      { k: "dcaRangeUI", type: "dcaRange", v: null },
    ] },
    { title: "Exit", cols: 4, fields: [
      { k: "dcaSlOn", type: "hidden", v: false },
      { k: "dcaSl", label: "Stop loss", type: "numToggle", on: "dcaSlOn", v: "15", suffix: "%", step: 1, min: 0 },
      { k: "slippage", label: "Slippage tolerance", type: "num", alignAsCheckbox: true, v: "1", step: 0.5, min: 0.5, max: 5, suffix: "%" },
    ] },
    TF_ADV_RULES,
  ],
  smart: [
    { title: "Agent", fields: [
      { k: "agentName", label: "Agent name", type: "text", v: "TradFi Agent 01" },
      { k: "capital", label: "Total capital", type: "stepper", v: "1,000", step: 25, min: 50, minFromWeights: true, suffix: "USDT" },
    ] },
    { title: "Allocation", fields: [
      { k: "weights", type: "weights", v: null },
    ] },
    { title: "Rebalance", cols: 4, fields: [
      { k: "drift", label: "Rebalance when drift exceeds", type: "stepper", v: "5", step: 1, min: 3, max: 50, suffix: "%" },
      { k: "rebalanceEvery", label: "Rebalance every", type: "segChips", span: 3, v: "Daily", options: ["4h", "8h", "12h", "Daily"] },
    ] },
    TF_RISK_RULES, TF_ADV_RULES,
  ],
};

const TF_PRICES = { NVDAx: 181.4, TSLAx: 342.1, AAPLx: 228.6, MSFTx: 505.2, GOOGLx: 198.7, METAx: 742.3, AMZNx: 231.9, COINx: 318.4, MSTRx: 356.8, SPYx: 661.5 };
const TF_AVAILABLE = 2450;
const toNum = (s) => parseFloat(String(s == null ? "" : s).replace(/,/g, ""));
const fmtUsd = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* Price range: buys (base + DCA) only fill while price sits inside [min, max]. */
function DcaRangeField({ values, set }) {
  const on = !!values.dcaRangeOn;
  const last = TF_PRICES[values.dcaAsset] || TF_PRICES.NVDAx;
  const lo = toNum(values.dcaRangeMin), hi = toNum(values.dcaRangeMax);
  const bad = on && isFinite(lo) && isFinite(hi) && lo >= hi;
  return (
    <div style={{ gridColumn: "span 2", display: "grid", gap: 8 }}>
      <Checkbox checked={on} onChange={(v) => set("dcaRangeOn", v)}>Price range</Checkbox>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 8, opacity: on ? 1 : 0.4, pointerEvents: on ? "auto" : "none" }}>
        <NumStepper prefix="Min" value={values.dcaRangeMin} onChange={(v) => set("dcaRangeMin", v)} step={1} min={0} suffix="USDT" />
        <NumStepper prefix="Max" value={values.dcaRangeMax} onChange={(v) => set("dcaRangeMax", v)} step={1} min={0} suffix="USDT" />
      </div>
      {bad ? <span style={{ font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)", color: "var(--warn)" }}>Min must be below max.</span> : null}
    </div>
  );
}

/* Total capital = base order + DCA order × max DCA orders. Read-only. */
function DcaTotalField({ f, values }) {
  const b = toNum(values.dcaBase), o = toNum(values.dcaOrder), m = toNum(values.dcaMaxOrders);
  const ok = isFinite(b) && isFinite(o) && isFinite(m);
  return (
    <div className="fl-field">
      <label className="fl-field__label">{f.label}</label>
      <div aria-readonly="true" title="Base order size + DCA order size × Max DCA orders" style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8, height: 40, boxSizing: "border-box", padding: "0 12px", borderRadius: "var(--radius-sm)", background: "transparent", border: "1px dashed var(--line-1)", cursor: "not-allowed" }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: ok ? "var(--ink-1)" : "var(--text-subtle)" }}>{ok ? fmtUsd(b + o * m) : "--"}</span>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--text-subtle)" }}>USDT</span>
      </div>
    </div>
  );
}

function TpModeField({ f, value, onChange, values, set }) {
  const mode = values.dcaTpMode || "Fix";
  return (
    <div className="fl-field" style={{ gridColumn: "span 2" }}>
      <label className="fl-field__label">{f.label}</label>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 8 }}>
        <NumStepper value={value} onChange={onChange} step={0.5} min={0.5} suffix="%" />
        <Select value={mode} options={["Fix", "Trailing"]} onChange={(e) => set("dcaTpMode", e.target.value)} />
      </div>
    </div>
  );
}

/* Total investment = base order + DCA order × max DCA orders. Computed, not entered. */
function DcaSummaryField({ values }) {
  const b = toNum(values.dcaBase), o = toNum(values.dcaOrder), m = toNum(values.dcaMaxOrders);
  const ok = isFinite(b) && isFinite(o) && isFinite(m);
  const total = ok ? b + o * m : null;
  const over = ok && total > TF_AVAILABLE;
  const row = { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap" };
  const lab = { font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)", color: "var(--text-muted)" };
  const val = { font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" };
  return (
    <div style={{ display: "grid", gap: 12, padding: "14px 16px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: `1px solid ${over ? "var(--warn)" : "var(--line-1)"}` }}>
      <div style={row}><span style={lab}>Available</span><span style={val}>{fmtUsd(TF_AVAILABLE)} USDT</span></div>
      <div style={row}>
        <span style={lab}>Total investment</span>
        <span style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          {ok ? <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{b} + {m} × {o}</span> : null}
          <span style={{ ...val, fontSize: "var(--text-md, 15px)", color: over ? "var(--warn)" : "var(--ink-1)" }}>{ok ? fmtUsd(total) : "--"} USDT</span>
        </span>
      </div>
      {over ? <span style={{ font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)", color: "var(--warn)" }}>Exceeds your available balance. Lower the order sizes or max DCA orders, or add funds.</span> : null}
    </div>
  );
}

function tradfiSections(mode) {
  return [TF_MODE_SECTION].concat(TRADFI_SECTIONS[mode] || TRADFI_SECTIONS.ai);
}

function sectionsFor(kind, presetId, values) {
  if (kind === "lp") return presetId === "blue" ? CONFIG.lpCustom : CONFIG.lp;
  if (kind === "trading" && presetId === "tradfi") return tradfiSections(values && values.tradfiMode);
  return CONFIG[kind];
}

function VenueChip({ v }) {
  const [broken, setBroken] = React.useState(false);
  const src = (window.PROTOCOL_LOGOS || {})[v];
  return (
    <span title={v} style={{ display: "flex", alignItems: "center", gap: 7, padding: "5px 11px 5px 6px", borderRadius: 999, background: "var(--surface-sunken)", border: "1px solid var(--line-1)" }}>
      {src && !broken ? (
        <img src={src} alt="" onError={() => setBroken(true)} style={{ width: 18, height: 18, borderRadius: "50%", display: "block" }} />
      ) : (
        <span aria-hidden="true" style={{ width: 18, height: 18, borderRadius: "50%", background: "var(--surface-card)", border: "1px solid var(--line-1)", display: "grid", placeItems: "center", font: "var(--weight-medium) 8px/1 var(--font-mono)", color: "var(--text-subtle)" }}>{v.slice(0, 2).toUpperCase()}</span>
      )}
      <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)", color: "var(--text-muted)" }}>{v}</span>
    </span>
  );
}

function defaults(kind, presetId) {
  const pid = presetId || DEFAULT_PRESET[kind];
  const out = {};
  const collect = (secs) => secs.forEach((s) => s.fields.forEach((f) => { out[f.k] = f.v; }));
  if (kind === "trading" && pid === "tradfi") {
    /* Reverse order so the default mode's values win on shared keys. */
    TRADFI_MODES.slice().reverse().forEach((m) => collect(tradfiSections(m.id)));
    return out;
  }
  collect(sectionsFor(kind, pid));
  const p = PRESETS[kind].find((x) => x.id === pid);
  return p ? { ...out, ...p.set } : out;
}

/* Deterministic sandbox results so the panel reads like a real readout. */
const SIM = {
  grid: [
    { pnl: "+8.7%", win: "78%", dd: "-3.4%", n: "64 fills" },
    { pnl: "+14.1%", win: "71%", dd: "-6.8%", n: "182 fills" },
    { pnl: "+21.6%", win: "66%", dd: "-13.2%", n: "430 fills" },
    { pnl: "+17.3%", win: "58%", dd: "-19.5%", n: "96 fills" },
  ],
  trading: [
    { pnl: "+11.4%", win: "64%", dd: "-4.2%", n: "38 trades" },
    { pnl: "+18.9%", win: "58%", dd: "-8.7%", n: "96 trades" },
    { pnl: "+31.2%", win: "51%", dd: "-16.4%", n: "214 trades" },
    { pnl: "+47.6%", win: "39%", dd: "-33.1%", n: "512 trades" },
  ],
  lp: [
    { pnl: "+9.8%", win: "71%", dd: "-5.1%", n: "12 rebalances" },
    { pnl: "+22.3%", win: "63%", dd: "-11.9%", n: "184 rebalances" },
    { pnl: "+14.6%", win: "68%", dd: "-7.4%", n: "46 rebalances" },
    { pnl: "+19.1%", win: "57%", dd: "-14.2%", n: "88 rebalances" },
    { pnl: "+26.5%", win: "44%", dd: "-28.8%", n: "31 rebalances" },
  ],
  health: [
    { pnl: "0 liquidations", win: "1.41 min HF", dd: "-2.1%", n: "9 repays" },
    { pnl: "0 liquidations", win: "1.22 min HF", dd: "-5.6%", n: "4 repays" },
    { pnl: "1 liquidation", win: "1.02 min HF", dd: "-12.3%", n: "2 repays" },
  ],
};
const SIM_LABELS = {
  grid: ["Net PnL", "Levels filled both ways", "Max drawdown", "Activity"],
  trading: ["Net PnL", "Win rate", "Max drawdown", "Activity"],
  lp: ["Net PnL vs HODL", "Time in range", "Max drawdown", "Activity"],
  health: ["Outcome", "Lowest health factor", "Collateral drawdown", "Activity"],
};

const LONGEST = WORDS.reduce((a, b) => (b.word.length > a.length ? b.word : a), "");

const GLITCH_CHARS = "▚▓█/\\<>_=$#@%&*+ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const CRT_CSS = `
@keyframes crt-flicker{0%,100%{opacity:1}42%{opacity:.92}44%{opacity:.62}46%{opacity:.97}72%{opacity:.85}74%{opacity:1}}
.crt-word{animation:crt-flicker 3.4s steps(1,end) infinite}
@media (prefers-reduced-motion:reduce){.crt-word{animation:none}}`;

function scramble(word) {
  let out = "";
  for (let i = 0; i < word.length; i++) {
    out += Math.random() < 0.55 ? GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)] : word[i];
  }
  return out;
}

function RotatingWord() {
  const [idx, setIdx] = React.useState(0);
  const [text, setText] = React.useState(WORDS[0].word);
  const [shift, setShift] = React.useState(0);

  React.useEffect(() => {
    let frame = 0, raf = null, alive = true;
    const glitch = (next) => {
      frame = 0;
      const step = () => {
        if (!alive) return;
        frame += 1;
        if (frame <= 7) {
          setText(scramble(next));
          setShift((Math.random() - 0.5) * 6);
          raf = setTimeout(step, 55);
        } else {
          setText(next);
          setShift(0);
        }
      };
      step();
    };
    const cycle = setInterval(() => {
      setIdx((n) => {
        const next = (n + 1) % WORDS.length;
        glitch(WORDS[next].word);
        return next;
      });
    }, 2600);
    return () => { alive = false; clearInterval(cycle); clearTimeout(raf); };
  }, []);

  const color = WORDS[idx].color;
  return (
    <span style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap", color: color, fontFamily: "var(--font-mono)" }}>
      <style>{CRT_CSS}</style>
      <span aria-hidden="true" style={{ visibility: "hidden" }}>{LONGEST}&nbsp;</span>
      <span className="crt-word" style={{ position: "absolute", left: 0, top: 0, textShadow: "0 0 10px currentColor", transform: `translateX(${shift}px)` }}>{text}</span>
      <span aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, color: "#22d3ee", opacity: 0.35, mixBlendMode: "screen", transform: `translateX(${shift * -0.9 - 1}px)` }}>{text}</span>
      <span aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, color: "#e5484d", opacity: 0.24, mixBlendMode: "screen", transform: `translateX(${shift * 0.9 + 1}px)` }}>{text}</span>
    </span>
  );
}

const POOLS = [
  { id: "WBNB-USDC-001", pair: "WBNB / USDC", addr: "0x85FA...C7B3", fee: "V3 | 0.01%", tvl: "$1.85M TVL", vol: "$16.2M 24H VOL", c: "#2775ca" },
  { id: "WBNB-USDT-001", pair: "WBNB / USDT", addr: "0x36696...1D0E", fee: "V3 | 0.01%", tvl: "$11.5M TVL", vol: "$66.1M 24H VOL", c: "#26a17b" },
  { id: "WBNB-USDT-005", pair: "WBNB / USDT", addr: "0x47a90...84FF", fee: "V3 | 0.05%", tvl: "$10.1M TVL", vol: "$8.79M 24H VOL", c: "#26a17b" },
  { id: "WBNB-USD1-005", pair: "WBNB / USD1", addr: "0x1B2C...9A41", fee: "V3 | 0.05%", tvl: "$2.35M TVL", vol: "$1.64M 24H VOL", c: "#d0a215" },
  { id: "WBNB-BTCB-005", pair: "WBNB / BTCB", addr: "0x6bBc...E5D2", fee: "V3 | 0.05%", tvl: "$25.2M TVL", vol: "$10.5M 24H VOL", c: "#f7931a" },
  { id: "WBNB-ETH-005", pair: "WBNB / ETH", addr: "0xD0e2...77Ac", fee: "V3 | 0.05%", tvl: "$14.9M TVL", vol: "$7.85M 24H VOL", c: "#8a92b2" },
  { id: "SOL-WBNB-005", pair: "SOL / WBNB", addr: "0xA2F4...31BD", fee: "V3 | 0.05%", tvl: "$1.26M TVL", vol: "$912K 24H VOL", c: "#9945ff" },
  { id: "CAKE-WBNB-005", pair: "Cake / WBNB", addr: "0x1338...B9c4", fee: "V3 | 0.05%", tvl: "$1.18M TVL", vol: "$2.35M 24H VOL", c: "#d1884f" },
];

function PoolDot({ color }) {
  return <span style={{ width: 26, height: 26, borderRadius: 999, background: color, opacity: 0.9, flex: "0 0 auto", border: "1px solid rgba(255,255,255,0.16)" }} />;
}

function PoolRow({ p, selected, onClick }) {
  return (
    <button type="button" onClick={onClick}
      style={{ cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "10px 14px", background: selected ? "var(--cat-grid-tint)" : "transparent", border: "none", borderRadius: "var(--radius-sm)" }}>
      <PoolDot color={p.c} />
      <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{p.pair}</span>
        <span style={{ font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)", color: "var(--text-subtle)" }}>{p.addr} · {p.fee}</span>
      </span>
      <span style={{ marginLeft: "auto", display: "grid", gap: 3, textAlign: "right", flex: "0 0 auto" }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }}>{p.tvl}</span>
        <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{p.vol}</span>
      </span>
    </button>
  );
}

function PoolPicker({ value, onChange }) {
  const [q, setQ] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [custom, setCustom] = React.useState(null);
  const selected = custom && custom.id === value ? custom : POOLS.find((p) => p.id === value) || POOLS[1];
  const isAddr = /^0x[a-fA-F0-9]{6,}$/.test(q.trim());
  const list = POOLS.filter((p) => p.pair.toLowerCase().replace(/\s|\//g, "").includes(q.toLowerCase().replace(/\s|-|\//g, "")));

  const pick = (p) => { onChange(p.id); setOpen(false); setQ(""); };
  const useContract = () => {
    const a = q.trim();
    const p = { id: a, pair: "Custom pool", addr: a.slice(0, 6) + "..." + a.slice(-4), fee: "V3 | IMPORTED", tvl: "—", vol: "CONTRACT", c: "var(--cat-grid)" };
    setCustom(p); pick(p);
  };

  return (
    <div style={{ display: "grid", gap: 10, position: "relative" }}>
      <input value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        placeholder="Search pair (e.g. WBNB-USDT) or paste pool contract"
        style={{ width: "100%", padding: "12px 14px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: `1px solid ${open ? "var(--cat-grid)" : "var(--line-1)"}`, color: "var(--ink-1)", font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-sans)", outline: "none" }} />
      {open ? (
        <div style={{ background: "var(--surface-card)", border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)", padding: 8, display: "grid", gap: 2, maxHeight: 268, overflowY: "auto" }}>
          <span className="fl-eyebrow" style={{ padding: "4px 8px 6px" }}>{isAddr ? "Imported contract" : "Suggested pools"}</span>
          {isAddr ? (
            <button type="button" onClick={useContract}
              style={{ cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: "transparent", border: "none", borderRadius: "var(--radius-sm)", color: "var(--cat-grid)", font: "var(--weight-medium) var(--text-sm)/1.3 var(--font-mono)" }}>
              Use {q.trim().slice(0, 10)}…{q.trim().slice(-6)}
            </button>
          ) : list.length ? list.map((p) => (
            <PoolRow key={p.id} p={p} selected={p.id === value} onClick={() => pick(p)} />
          )) : (
            <span style={{ padding: "10px 14px", font: "var(--weight-regular) var(--text-sm)/1.3 var(--font-sans)", color: "var(--text-subtle)" }}>No pool matches. Paste a pool contract address instead.</span>
          )}
        </div>
      ) : null}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--cat-grid)" }}>
        <PoolDot color={selected.c} />
        <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
          <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{selected.pair}</span>
          <span style={{ font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)", color: "var(--text-subtle)" }}>{selected.addr} · {selected.fee}</span>
        </span>
        <span style={{ marginLeft: "auto", font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--cat-grid)", letterSpacing: "0.06em" }}>SELECTED</span>
      </div>
    </div>
  );
}

const LIQUIDITY_BARS = [
  { h: 35, tick: 88080, price: "595.00" },
  { h: 55, tick: 88140, price: "596.72" },
  { h: 70, tick: 88200, price: "598.40", highlight: "you" },
  { h: 90, tick: 88260, price: "600.10" },
  { h: 60, tick: 88320, price: "601.85" },
  { h: 75, tick: 88380, price: "603.55" },
  { h: 95, tick: 88440, price: "605.30", highlight: "market" },
  { h: 65, tick: 88500, price: "607.05" },
  { h: 45, tick: 88560, price: "608.80" },
  { h: 58, tick: 88620, price: "610.55" },
  { h: 38, tick: 88680, price: "612.30" },
  { h: 30, tick: 88740, price: "614.05" },
];

function LiquidityChart() {
  const [hover, setHover] = React.useState(null);
  const active = hover != null ? LIQUIDITY_BARS[hover] : null;
  return (
    <div style={{ border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", padding: 16, display: "grid", gap: 10, height: 100 }}>
      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 4, height: 69 }}>
        {active ? (
          <div style={{ position: "absolute", left: `${(hover / (LIQUIDITY_BARS.length - 1)) * 100}%`, top: 0, transform: "translate(-50%, -100%)", background: "var(--surface-card)", border: "1px solid var(--cat-lp)", borderRadius: "var(--radius-sm)", padding: "8px 12px", display: "grid", gap: 3, whiteSpace: "nowrap", zIndex: 2 }}>
            <span style={{ font: "var(--weight-medium) var(--text-xs)/1.4 var(--font-mono)", color: "var(--ink-1)" }}>TICK&nbsp;&nbsp;{active.tick}</span>
            <span style={{ font: "var(--weight-medium) var(--text-xs)/1.4 var(--font-mono)", color: "var(--ink-1)" }}>PRICE&nbsp;{active.price}</span>
          </div>
        ) : null}
        {LIQUIDITY_BARS.map((b, i) => (
          <div key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
            style={{ flex: 1, height: `${b.h}%`, background: b.highlight === "you" ? "var(--cat-lp)" : b.highlight === "market" ? "#f7931a" : "var(--line-1)", outline: hover === i ? "2px solid #4ade80" : "none", outlineOffset: 2, borderRadius: 2, cursor: "pointer", transition: "outline 80ms" }} />
        ))}
      </div>
    </div>
  );
}

function NumStepper({ value, onChange, step = 1, min, max, suffix, prefix, noLimitAtMin, disabled }) {
  const raw = value === "" || value == null ? null : parseFloat(String(value).replace(/,/g, ""));
  const round = (n) => Math.round(n / step) * step;
  const fmt = (n) => {
    if (n == null) return "No limit";
    const dp = String(step).includes(".") ? String(step).split(".")[1].length : 0;
    return dp ? n.toFixed(dp) : String(n);
  };
  const dec = () => {
    if (disabled || raw == null) return;
    const next = round(raw - step);
    if (noLimitAtMin && next < (min != null ? min : step)) { onChange(""); return; }
    onChange(String(min != null && next < min ? min : next));
  };
  const inc = () => {
    if (disabled) return;
    if (raw == null) { onChange(String(min != null ? min : step)); return; }
    const next = round(raw + step);
    onChange(String(max != null && next > max ? max : next));
  };
  return (
    <div style={{ display: "flex", alignItems: "stretch", border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", opacity: disabled ? 0.45 : 1, pointerEvents: disabled ? "none" : "auto" }}>
      <button type="button" onClick={dec} aria-label="Decrease" style={{ cursor: "pointer", width: 40, flex: "0 0 auto", display: "grid", placeItems: "center", background: "transparent", border: "none", borderRight: "1px solid var(--line-1)", color: "var(--text-subtle)", fontSize: 16, lineHeight: 1 }}>−</button>
      {prefix ? <span style={{ display: "flex", alignItems: "center", paddingLeft: 12, font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)", color: "var(--text-subtle)" }}>{prefix}</span> : null}
      <input value={value == null ? "" : value} placeholder={noLimitAtMin ? "No limit" : undefined} onChange={(e) => onChange(e.target.value)}
        onBlur={() => { if (raw != null) { const clamped = min != null && raw < min ? min : max != null && raw > max ? max : raw; onChange(String(clamped)); } }}
        style={{ flex: 1, minWidth: 0, textAlign: "right", padding: "11px 12px", background: "transparent", border: "none", outline: "none", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: raw == null ? "var(--text-subtle)" : "var(--ink-1)" }} />
      {suffix && raw != null ? <span style={{ display: "flex", alignItems: "center", paddingRight: 12, font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{suffix}</span> : null}
      <button type="button" onClick={inc} aria-label="Increase" style={{ cursor: "pointer", width: 40, flex: "0 0 auto", display: "grid", placeItems: "center", background: "transparent", border: "none", borderLeft: "1px solid var(--line-1)", color: "var(--text-subtle)", fontSize: 16, lineHeight: 1 }}>+</button>
    </div>
  );
}

function PriceRangeBox({ label, value, onChange, currentPrice, binSize, step }) {
  const num = parseFloat(String(value).replace(/,/g, "")) || 0;
  const pct = ((num - currentPrice) / currentPrice) * 100;
  const bins = Math.round((num - currentPrice) / binSize);
  const pctStr = (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%";
  const binStr = (bins >= 0 ? "+" : "") + bins + " TICKS";
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span className="fl-eyebrow">{label}</span>
        <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{binStr}</span>
      </div>
      <NumStepper value={value} onChange={onChange} step={step} />
      <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: pct >= 0 ? "var(--profit, #4ade80)" : "var(--loss)" }}>{pctStr}</span>
    </div>
  );
}

function PriceRangeField({ values, set }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 16 }}>
      <PriceRangeBox label="Minimum price" value={values.minPrice} onChange={(v) => set("minPrice", v)} currentPrice={598.40} binSize={3.75} step={0.01} />
      <PriceRangeBox label="Maximum price" value={values.maxPrice} onChange={(v) => set("maxPrice", v)} currentPrice={598.40} binSize={3.75} step={0.01} />
    </div>
  );
}

const MODE_DEFS = [
  { key: "rebalanceOn", code: "AR", label: "Auto-rebalance", locked: true, fields: (values) => [
    { k: "rebalanceMode", label: "Rebalance mode", type: "select", options: ["Both ways", "Up only", "Down only", "Fixed schedule"] },
    values.rebalanceMode === "Fixed schedule"
      ? { k: "rebalanceSchedule", label: "Auto-Rebalance Schedule", type: "stepper", step: 1, min: 1, suffix: "hours" }
      : { k: "rebalanceCooldown", label: "Cooldown", type: "unitStepper", unitKey: "rebalanceCooldownUnit", unitOptions: ["hours", "mins"], step: 1, min: 1 },
  ] },
  { key: "compoundOn", code: "AC", label: "Auto-compound", locked: false, fields: [
    { k: "minFees", label: "Minimum fees to compound", type: "stepper", step: 1, min: 1, suffix: "USD" },
  ] },
  { key: "tpOn", code: "TP", label: "Take profit", locked: false, fields: [
    { k: "tpPercent", label: "Take profit at", type: "stepper", step: 5, min: 0, suffix: "%" },
  ] },
  { key: "slOn", code: "SL", label: "Stop loss", locked: false, fields: [
    { k: "slPercent", label: "Stop loss at", type: "stepper", step: 5, min: 0, suffix: "%" },
  ] },
];

const REBALANCE_PREVIEWS = { "Both ways": ((window.__resources&&window.__resources["a_lp_rebalance_bothways_png"])||"../../assets/lp-rebalance-bothways.png"), "Up only": ((window.__resources&&window.__resources["a_lp_rebalance_uponly_png"])||"../../assets/lp-rebalance-uponly.png"), "Down only": ((window.__resources&&window.__resources["a_lp_rebalance_downonly_png"])||"../../assets/lp-rebalance-downonly.png"), "Fixed schedule": ((window.__resources&&window.__resources["a_lp_rebalance_schedule_png"])||"../../assets/lp-rebalance-schedule.png") };

function ModeRow({ m, values, set, exp, setExp }) {
  const on = m.locked ? true : !!values[m.key];
  const isExp = exp === m.key;
  return (
    <div style={{ borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px" }}>
        <span style={{ flex: "0 0 auto", pointerEvents: m.locked ? "none" : "auto", opacity: m.locked ? 0.7 : 1 }}>
          <Checkbox checked={on} onChange={(v) => !m.locked && set(m.key, v)} />
        </span>
        <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)", flex: "0 0 auto" }}>{m.code}</span>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)", flex: 1 }}>{m.label}</span>
        <button type="button" onClick={() => setExp(isExp ? null : m.key)} aria-label="Expand"
          style={{ cursor: "pointer", width: 26, height: 26, borderRadius: 6, border: "1px solid var(--line-1)", background: "transparent", display: "grid", placeItems: "center", color: "var(--text-subtle)", fontSize: 15, lineHeight: 1, transform: isExp ? "rotate(45deg)" : "none", transition: "transform 120ms", flex: "0 0 auto" }}>+</button>
      </div>
      {isExp ? (
        <div style={{ padding: "0 14px 14px", display: "grid", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
            {(typeof m.fields === "function" ? m.fields(values) : m.fields).map((f) => (
              <Field key={f.k} f={f} value={values[f.k]} onChange={(v) => set(f.k, v)} values={values} set={set} />
            ))}
          </div>
          {m.key === "rebalanceOn" && REBALANCE_PREVIEWS[values.rebalanceMode] ? (
            <img src={REBALANCE_PREVIEWS[values.rebalanceMode]} alt={values.rebalanceMode + " preview"} style={{ width: "100%", borderRadius: "var(--radius-sm)", border: "1px solid var(--line-1)" }} />
          ) : null}
          {m.key === "compoundOn" ? (
            <img src={((window.__resources&&window.__resources["a_lp_compound_png"])||((window.__resources&&window.__resources["a_lp_compound_png"])||"../../assets/lp-compound.png"))} alt="Auto-compound preview" style={{ width: "100%", borderRadius: "var(--radius-sm)", border: "1px solid var(--line-1)" }} />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function ModeRows({ values, set }) {
  const [exp, setExp] = React.useState("rebalanceOn");
  const main = MODE_DEFS.filter((m) => m.key === "rebalanceOn" || m.key === "compoundOn");
  const pair = MODE_DEFS.filter((m) => m.key === "tpOn" || m.key === "slOn");
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {main.map((m) => <ModeRow key={m.key} m={m} values={values} set={set} exp={exp} setExp={setExp} />)}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {pair.map((m) => <ModeRow key={m.key} m={m} values={values} set={set} exp={exp} setExp={setExp} />)}
      </div>
    </div>
  );
}

function UnitStepper({ label, value, onChange, unit, onUnitChange, options, step = 1, min }) {
  const raw = value === "" || value == null ? null : parseFloat(String(value).replace(/,/g, ""));
  const dec = () => onChange(String(Math.max(min != null ? min : 0, (raw || 0) - step)));
  const inc = () => onChange(String((raw || 0) + step));
  return (
    <div className="fl-field">
      <label className="fl-field__label">{label}</label>
      <div style={{ display: "flex", alignItems: "stretch", border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)" }}>
        <button type="button" onClick={dec} aria-label="Decrease" style={{ cursor: "pointer", width: 40, flex: "0 0 auto", display: "grid", placeItems: "center", background: "transparent", border: "none", borderRight: "1px solid var(--line-1)", color: "var(--text-subtle)", fontSize: 16, lineHeight: 1 }}>−</button>
        <input value={value == null ? "" : value} onChange={(e) => onChange(e.target.value)}
          style={{ flex: 1, minWidth: 0, textAlign: "right", padding: "11px 12px", background: "transparent", border: "none", outline: "none", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--ink-1)" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 2, padding: "0 6px", borderLeft: "1px solid var(--line-1)", borderRight: "1px solid var(--line-1)" }}>
          {options.map((o) => (
            <button key={o} type="button" onClick={() => onUnitChange(o)}
              style={{ cursor: "pointer", padding: "4px 8px", borderRadius: 4, border: "none", background: unit === o ? "var(--cat-lp-tint)" : "transparent", color: unit === o ? "var(--cat-lp)" : "var(--text-subtle)", font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)" }}>{o}</button>
          ))}
        </div>
        <button type="button" onClick={inc} aria-label="Increase" style={{ cursor: "pointer", width: 40, flex: "0 0 auto", display: "grid", placeItems: "center", background: "transparent", border: "none", color: "var(--text-subtle)", fontSize: 16, lineHeight: 1 }}>+</button>
      </div>
    </div>
  );
}

/* Label row with an optional hover-only info tooltip, so long helper copy
   does not push sibling fields out of alignment. */
function FieldLabel({ label, hint, children }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ font: "var(--type-label)", color: "var(--text-muted)" }}>{label}</span>
      {hint ? (
        <span style={{ position: "relative", display: "flex", flex: "0 0 auto" }}
          onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
          <span tabIndex={0} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} aria-label={hint}
            style={{ cursor: "help", width: 13, height: 13, borderRadius: 999, border: "1px solid var(--line-1)", display: "grid", placeItems: "center", font: "var(--weight-medium) 9px/1 var(--font-mono)", color: "var(--text-subtle)" }}>i</span>
          {open ? (
            <span style={{ position: "absolute", bottom: "calc(100% + 8px)", left: -8, zIndex: 5, width: 232, padding: "9px 11px", borderRadius: "var(--radius-sm)", background: "var(--surface-card)", border: "1px solid var(--line-1)", boxShadow: "0 8px 24px rgba(0,0,0,0.45)", font: "var(--weight-regular) var(--text-xs)/1.45 var(--font-sans)", color: "var(--text-muted)" }}>{hint}</span>
          ) : null}
        </span>
      ) : null}
      {children}
    </div>
  );
}

function Field({ f, value, onChange, values, set, preset }) {
  if (f.type === "hidden") return null;
  if (f.type === "toggle") return (
    <div style={{ display: "grid", gap: 8 }}>
      <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{f.label}</span>
      <div style={{ display: "flex", alignItems: "center", minHeight: 42 }}>
        <Checkbox checked={!!value} onChange={(v) => { onChange(v); if (v && f.exclusiveWith) set(f.exclusiveWith, false); }}>{f.text}</Checkbox>
      </div>
      {f.inputKey && value ? (
        <input value={(values && values[f.inputKey]) || ""} onChange={(e) => set(f.inputKey, e.target.value)} placeholder={f.inputPlaceholder}
          style={{ width: "100%", padding: "11px 12px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)", color: "var(--ink-1)", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", outline: "none" }} />
      ) : null}
    </div>
  );
  if (f.type === "numToggle") {
    const on = !!values[f.on];
    return (
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: 8, minWidth: 0 }}>
        <Checkbox checked={on} onChange={(v) => set(f.on, v)}>{f.label}</Checkbox>
        {!on && f.offNote ? (
          <div style={{ display: "flex", alignItems: "center", minHeight: 42, padding: "0 12px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)", font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-sans)", color: "var(--text-subtle)" }}>{f.offNote}</div>
        ) : (
          <div style={{ opacity: on ? 1 : 0.4, pointerEvents: on ? "auto" : "none" }}>
            <NumStepper value={value} onChange={onChange} step={f.step || 1} min={f.min} max={f.max} suffix={f.suffix} />
          </div>
        )}
      </div>
    );
  }
  if (f.type === "limitNum") {
    const unlimited = (values[f.modeKey] || "limit") === "unlimited";
    return (
      <div className="fl-field">
        <FieldLabel label={f.label} hint={f.hint}>
          <button type="button" aria-pressed={unlimited} onClick={() => set(f.modeKey, unlimited ? "limit" : "unlimited")}
            style={{ position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)", cursor: "pointer", padding: "0 8px", height: 18, borderRadius: 999, border: `1px solid ${unlimited ? "var(--cat-grid)" : "var(--line-1)"}`, background: unlimited ? "var(--cat-grid-tint)" : "transparent", color: unlimited ? "var(--cat-grid)" : "var(--text-subtle)", font: "var(--weight-medium) 10px/1 var(--font-sans)", whiteSpace: "nowrap" }}>Unlimited</button>
        </FieldLabel>
        {unlimited ? (
          <div style={{ display: "flex", alignItems: "center", height: 40, padding: "0 12px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)", font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)", color: "var(--text-subtle)" }}>No daily cap</div>
        ) : (
          <NumStepper value={value} onChange={onChange} step={f.step || 1} min={f.min} max={f.max} suffix={f.suffix} />
        )}
      </div>
    );
  }
  if (f.type === "stepper" && f.hintInline) return (
    <div className="fl-field">
      <FieldLabel label={f.label} hint={f.hint} />
      <NumStepper value={value} onChange={onChange} step={f.step || 1} min={f.min} max={f.max} suffix={f.suffix} disabled={f.lockedByPreset && f.lockedByPreset.includes(preset)} />
    </div>
  );
  if (f.type === "segChips") return (
    <div className="fl-field" style={{ gridColumn: "span " + (f.span || 1) }}>
      <label className="fl-field__label">{f.label}</label>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(" + f.options.length + ", minmax(0, 1fr))", gap: 8 }}>
        {f.options.map((o) => {
          const on = o === value;
          return <button key={o} type="button" onClick={() => onChange(o)} style={{ cursor: "pointer", padding: "11px 12px", borderRadius: "var(--radius-sm)", background: on ? "var(--cat-yield-tint)" : "var(--surface-sunken)", border: "1px solid " + (on ? "var(--cat-yield)" : "var(--line-1)"), color: on ? "var(--cat-yield)" : "var(--ink-1)", font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)" }}>{o}</button>;
        })}
      </div>
      {f.hint ? <span className="fl-field__hint">{f.hint}</span> : null}
    </div>
  );
  if (f.type === "stepper" && f.minFromWeights) {
    const n = (values.weights && values.weights.length) || TF_WEIGHTS.length;
    const m = tfMinCapital(n);
    return (
      <div className="fl-field">
        <label className="fl-field__label">{f.label}</label>
        <NumStepper value={value} onChange={onChange} step={f.step || 1} min={m} max={f.max} suffix={f.suffix} />
      </div>
    );
  }
  if (f.type === "stepper") return (
    <div className="fl-field">
      <label className="fl-field__label">{f.label}</label>
      <NumStepper value={value} onChange={onChange} step={f.step || 1} min={f.min} max={f.max} suffix={f.suffix} disabled={f.lockedByPreset && f.lockedByPreset.includes(preset)} />
      {f.hint ? <span className="fl-field__hint">{f.hint}</span> : null}
    </div>
  );
  if (f.type === "guarded") return <GuardedAccount value={value} onChange={onChange} />;
  if (f.type === "pool") return <PoolPicker value={value} onChange={onChange} />;
  if (f.type === "liquidityChart") return <LiquidityChart />;
  if (f.type === "priceRangeGroup") return <PriceRangeField values={values} set={set} />;
  if (f.type === "scheduleGroup") return <ScheduleField values={values} set={set} />;
  if (f.type === "navGuard") return <NavGuardField values={values} set={set} />;
  if (f.type === "endRule") return <EndRuleField values={values} set={set} />;
  if (f.type === "dcaRange") return <DcaRangeField values={values} set={set} />;
  if (f.type === "tpMode") return <TpModeField f={f} value={value} onChange={onChange} values={values} set={set} />;
  if (f.type === "dcaSummary") return <DcaSummaryField values={values} />;
  if (f.type === "dcaTotal") return <DcaTotalField f={f} values={values} />;
  if (f.type === "modeRows") return <ModeRows values={values} set={set} />;
  if (f.type === "unitStepper") return <UnitStepper label={f.label} value={value} onChange={onChange} unit={values[f.unitKey]} onUnitChange={(u) => set(f.unitKey, u)} options={f.unitOptions} step={f.step} min={f.min} />;
  if (f.type === "textarea") return (
    <div style={{ display: "grid", gap: 8 }}>
      <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{f.label}</span>
      <textarea value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={f.placeholder} rows={4}
        style={{ width: "100%", resize: "vertical", padding: "12px 14px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)", color: "var(--ink-1)", font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)", outline: "none" }} />
      {f.hint ? <span style={{ font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)", color: "var(--text-subtle)" }}>{f.hint}</span> : null}
    </div>
  );
  if (f.type === "skillFile") {
    const fname = value && value.name;
    return (
      <div style={{ display: "grid", gap: 8 }}>
        <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{f.label}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)" }}>
          <span style={{ display: "grid", gap: 3, minWidth: 0, flex: 1 }}>
            <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{fname || "No skill file attached"}</span>
            <span style={{ font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)", color: "var(--text-subtle)" }}>Markdown only. Stored as advisory guidance and never granted execution authority.</span>
          </span>
          <label style={{ cursor: "pointer", display: "inline-flex", flex: "0 0 auto" }}>
            <input type="file" accept=".md" style={{ display: "none" }} onChange={(e) => onChange(e.target.files && e.target.files[0] ? e.target.files[0] : null)} />
            <span style={{ padding: "8px 16px", borderRadius: 999, border: "1px solid var(--line-1)", font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)", whiteSpace: "nowrap" }}>Upload .md</span>
          </label>
        </div>
        <span style={{ font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)", color: "var(--text-subtle)" }}>Upload a markdown file when you want a reusable trading doctrine. The file is stored with the agent and used during entry timing only.</span>
      </div>
    );
  }
  if (f.type === "tradfiModes") return <TradFiModes value={value} onChange={onChange} />;
  if (f.type === "weights") return <WeightsField value={value} onChange={onChange} values={values} set={set} />;
  if (f.type === "check") return <Checkbox checked={!!value} onChange={onChange}>{f.text}</Checkbox>;
  if (f.type === "radioCheck") return <Checkbox checked={values[f.k] === f.value} onChange={() => set(f.k, f.value)}>{f.text}</Checkbox>;
  if (f.type === "codeToggle") return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)" }}>
      <Checkbox checked={!!value} onChange={onChange} />
      <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{f.code}</span>
      <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>{f.text}</span>
    </div>
  );
  if (f.type === "select") return <Select label={f.label} value={value} options={f.options} hint={f.hint} onChange={(e) => onChange(e.target.value)} />;
  if (f.alignAsCheckbox) return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: 8, minWidth: 0 }}>
      <span style={{ display: "flex", alignItems: "center", minHeight: 20, font: "var(--type-body-md)", color: "var(--ink-1)" }}>{f.label}</span>
      <NumStepper value={value} onChange={onChange} step={f.step || 1} min={f.min} max={f.max} suffix={f.suffix} noLimitAtMin={f.noLimitAtMin} />
    </div>
  );
  const locked = f.lockedByPreset && f.lockedByPreset.includes(preset);
  return (
    <div style={locked ? { opacity: 0.45, pointerEvents: "none" } : undefined}>
      <Input label={f.label} mono={f.type !== "text"} value={value} prefix={f.prefix} suffix={f.suffix} hint={f.hint} disabled={locked} style={f.type !== "text" ? { textAlign: "right" } : undefined} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

const GUARDED_ADDRESS = "0x8Ac7A4E1d6f0aB3c95Ff2b1F7d4E5c6A9b0D1e23";

/* Imported from the execution repo (GuardedAccountSection.tsx) as a static
   design mock: the live version reads the position through the BFF. */
function GuardedAccount({ value, onChange }) {
  const state = value || { confirmed: false };
  const debts = [
    { symbol: "USDT", owed: "1,240.5000 owed", ok: true },
    { symbol: "BNB", owed: "0.4120 owed", ok: true },
  ];
  const mono = { font: "var(--weight-medium) var(--text-sm)/1.4 var(--font-mono)", color: "var(--ink-1)", overflowWrap: "anywhere" };
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <p style={{ font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)", color: "var(--text-subtle)", marginTop: -6, maxWidth: "70ch" }}>
        Repayments to this address are final: they cannot be undone.
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", padding: "12px 14px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)" }}>
        <Icon name="wallet" size={14} />
        <span style={mono}>{GUARDED_ADDRESS}</span>
        <Button size="sm" variant="ghost">Guard a different address</Button>
      </div>
      <div style={{ display: "grid", gap: 12, padding: 14, borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <StatusBadge pill status="live" label="Guardable" />
          <span style={{ font: "var(--type-mono-xs)", color: "var(--text-subtle)" }}>Health factor 1.34 · liquidation basis · block 54,912,880</span>
          <span style={{ font: "var(--type-mono-xs)", color: "var(--profit)" }}>matches Venus's own account-liquidity call</span>
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          {debts.map((d) => (
            <div key={d.symbol} style={{ display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap", font: "var(--type-mono-xs)" }}>
              <span style={{ color: "var(--ink-1)" }}>{d.symbol}</span>
              <span style={{ color: "var(--text-subtle)" }}>{d.owed}</span>
              <span style={{ color: d.ok ? "var(--profit)" : "var(--warn)" }}>{d.ok ? "this guard can repay it" : "v1 cannot repay this market"}</span>
            </div>
          ))}
        </div>
        <p style={{ margin: 0, color: "var(--text-subtle)", font: "var(--type-body-sm)" }}>
          The guard's working range is 1.0 &lt; HF &lt; trigger; an account already liquidatable races bots and usually loses.
        </p>
      </div>
      <Checkbox checked={!!state.confirmed} onChange={(next) => onChange({ ...state, confirmed: next })}>
        I understand repayments to this address cannot be reversed
      </Checkbox>
    </div>
  );
}

function Group({ section, values, set, preset }) {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      {section.title ? <span className="fl-eyebrow">{section.title}{section.titleSuffix ? <span style={{ letterSpacing: "0.9px" }}> {section.titleSuffix}</span> : null}</span> : null}
      {section.note ? <p style={{ font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)", color: "var(--text-subtle)", marginTop: -6 }}>{section.note}</p> : null}
      <div style={{ display: "grid", gridTemplateColumns: section.cols ? `repeat(${section.cols}, minmax(0, 1fr))` : "repeat(auto-fit, minmax(190px, 1fr))", gap: 16, alignItems: "start" }}>
        {section.fields.filter((f) => !"check codeToggle radioCheck pool textarea skillFile liquidityChart priceRangeGroup scheduleGroup navGuard endRule modeRows guarded tradfiModes weights dcaSummary".split(" ").includes(f.type)).map((f) => (
          <Field key={f.k} f={f} value={values[f.k]} onChange={(v) => set(f.k, v)} values={values} set={set} preset={preset} />
        ))}
      </div>
      {section.fields.filter((f) => f.type === "guarded" || f.type === "pool" || f.type === "textarea" || f.type === "skillFile" || f.type === "liquidityChart" || f.type === "priceRangeGroup" || f.type === "scheduleGroup" || f.type === "navGuard" || f.type === "endRule" || f.type === "modeRows" || f.type === "tradfiModes" || f.type === "weights" || f.type === "dcaSummary").map((f) => (
        <Field key={f.k} f={f} value={values[f.k]} onChange={(v) => set(f.k, v)} values={values} set={set} preset={preset} />
      ))}
      <div style={section.checkRow ? { display: "flex", flexWrap: "wrap", gap: "14px 32px" } : { display: "grid", gap: 14 }}>
        {section.fields.filter((f) => f.type === "check" || f.type === "codeToggle" || f.type === "radioCheck").map((f, i) => (
          <Field key={f.k + i} f={f} value={values[f.k]} onChange={(v) => set(f.k, v)} values={values} set={set} preset={preset} />
        ))}
      </div>
    </div>
  );
}

function DeployAgentSection({ go }) {
  return (
    <section style={{ marginBottom: 44, paddingBottom: 40, borderBottom: "1px solid var(--line-1)" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 26 }}>
        <h2 style={{ font: "var(--weight-semibold) var(--text-3xl)/var(--leading-tight) var(--font-sans)", display: "flex", gap: "0.34em", flexWrap: "wrap", alignItems: "flex-end" }}>
          <span>Deploy Your Agent to</span><RotatingWord />
        </h2>
        <p style={{ font: "var(--type-body-md)", color: "var(--text-muted)", maxWidth: "62ch" }}>
          The Smart Money Era is here. Agents live 24/7 on-chain.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
        {KINDS.map((k) => (
          <button key={k.id} onClick={() => go(`/deploy/${k.id}`)}
            style={{ textAlign: "left", cursor: "pointer", background: "var(--surface-card)", border: `1px solid ${k.color}`, borderRadius: "var(--radius-md)", padding: 20, display: "flex", flexDirection: "column", gap: 12, transition: "background 140ms" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 37, height: 37, borderRadius: "var(--radius-sm)", background: k.tint, color: k.color, display: "grid", placeItems: "center" }}>
                  <Icon name={k.icon} size={22} />
                </span>
                <span style={{ font: "var(--type-card-title)", color: "var(--ink-1)", fontSize: 18 }}>{k.label}</span>
              </span>
              <span style={{ color: k.color, display: "grid", placeItems: "center" }}><Icon name="chevron-right" size={14} /></span>
            </div>
            <p style={{ font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)", color: "var(--text-muted)" }}>{k.blurb}</p>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: "auto" }}>
              <span style={{ font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)", color: k.color }}>Customise</span>
              {k.id === "trading" ? <img src={((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||"../../assets/protocols/binance-agentic-wallet.png"))} alt="Agentic Wallet" style={{ height: 11, width: "auto", display: "block" }} /> : null}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function DeployAgentScreen({ kind, go, embedded, initialPreset, onSave, onCancel }) {
  const active = KINDS.find((k) => k.id === kind) || KINDS[0];
  const id = active.id;
  const presets = PRESETS[id];
  const [mode, setMode] = React.useState("Paper");
  const [preset, setPreset] = React.useState(initialPreset || DEFAULT_PRESET[id]);
  const [values, setValues] = React.useState(() => defaults(id, initialPreset || DEFAULT_PRESET[id]));
  const [showAdv, setShowAdv] = React.useState(false);
  const [walletPick, setWalletPick] = React.useState(false);
  const [sim, setSim] = React.useState(null);
  const [deploying, setDeploying] = React.useState(0);
  const [deployDone, setDeployDone] = React.useState(false);
  const [depth, setDepth] = React.useState("Light");
  const [window_, setWindow] = React.useState({ start: "2026-07-01", end: "2026-08-10", capital: "1,000" });
  const setWin = (k, v) => setWindow((s) => ({ ...s, [k]: v }));
  const set = (k, v) => setValues((s) => ({ ...s, [k]: v }));

  React.useEffect(() => {
    if (embedded) return;
    setPreset(DEFAULT_PRESET[id]); setValues(defaults(id, DEFAULT_PRESET[id])); setShowAdv(false); setSim(null);
  }, [id]);

  const applyPreset = (p) => {
    setPreset(p.id);
    if (id === "lp" || p.id === "tradfi" || preset === "tradfi") setValues(defaults(id, p.id));
    else setValues((s) => ({ ...s, ...p.set }));
    setSim(null);
  };
  const presetIdx = Math.max(0, presets.findIndex((p) => p.id === preset));
  const runSim = () => setSim(SIM[id][presetIdx] || SIM[id][0]);

  const sections = sectionsFor(id, preset, values);
  const primary = sections.filter((s) => !s.adv);
  const advanced = sections.filter((s) => s.adv);

  return (
    <div className={embedded ? undefined : "fl-shell"} style={embedded ? undefined : { maxWidth: 1080 }}>
      {!embedded ? (<>
      <Button variant="ghost" size="sm" icon={<span style={{ display: "grid", placeItems: "center", transform: "rotate(180deg)" }}><Icon name="arrow-right" size={13} /></span>} onClick={() => go("/")}>Back to marketplace</Button>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, flexWrap: "wrap", margin: "20px 0 26px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ width: 52, height: 52, borderRadius: "var(--radius-sm)", background: active.tint, color: active.color, display: "grid", placeItems: "center" }}>
            <Icon name={active.icon} size={35} />
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <h1 style={{ font: "var(--type-page-title)" }}>Deploy your <span style={{ color: active.color }}>{active.label.replace(" Agent", "")}</span> Agent</h1>
            <p style={{ font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)", color: "var(--text-muted)" }}>{active.blurb}</p>
          </div>
        </div>
        <SegmentedToggle options={["Paper", "Live"]} value={mode} onChange={setMode} accent />
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
        {KINDS.map((k) => (
          <button key={k.id} onClick={() => go(`/deploy/${k.id}`)}
            style={{ cursor: "pointer", font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: k.id === id ? k.color : "var(--text-subtle)", background: k.id === id ? k.tint : "transparent", border: `1px solid ${k.id === id ? k.color : "var(--line-1)"}`, borderRadius: 999, padding: "8px 14px", display: "flex", alignItems: "center", gap: 7 }}>
            <Icon name={k.icon} size={13} />{k.label}
          </button>
        ))}
      </div>
      </>) : null}

      <section style={{ border: "1px solid var(--border-card)", borderTop: `2px solid ${active.color}`, borderRadius: "var(--radius-md)", background: "var(--surface-card)", padding: 24 }}>
        <div style={{ display: "grid", gap: 14, marginBottom: 26 }}>
          {(VENUES[id] || []).length ? (
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {VENUES[id].map((v) => <VenueChip key={v} v={v} />)}
              </div>
            </div>
          ) : null}
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <span className="fl-eyebrow">Execution model</span>
            <div style={{ display: "flex", alignItems: "baseline", gap: 18, flexWrap: "wrap" }}>
              <a href={GUIDE_LINKS[id]} target="_blank" rel="noreferrer"
                style={{ font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)", color: "var(--text-subtle)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                Guides
              </a>
              <a href={TUTORIAL_LINK} target="_blank" rel="noreferrer"
                style={{ font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)", color: "var(--text-subtle)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                Tutorial Videos
              </a>
              <button onClick={() => { setPreset(DEFAULT_PRESET[id]); setValues(defaults(id, DEFAULT_PRESET[id])); setSim(null); }}
                style={{ cursor: "pointer", background: "none", border: "none", padding: 0, font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)", color: "var(--text-subtle)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                Reset parameters to defaults
              </button>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
            {presets.map((p) => {
              const on = p.id === preset;
              return (
                <button key={p.id} onClick={() => applyPreset(p)}
                  style={{ position: "relative", textAlign: "left", cursor: "pointer", display: "grid", gap: 6, padding: "12px 14px", borderRadius: "var(--radius-sm)", background: on ? active.tint : "var(--surface-sunken)", border: `1px solid ${on ? active.color : "var(--line-1)"}` }}>
                  <span style={{ font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: on ? active.color : "var(--ink-1)" }}>{p.label}</span>
                  {p.gap ? <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: on ? active.color : "var(--text-muted)" }}>{p.gap}</span> : null}
                  <span style={{ font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)", color: "var(--text-subtle)" }}>{p.note}</span>
                  {p.agenticWallet ? (
                    <span aria-label="Supports Agentic Wallet" title="Supports Agentic Wallet"
                      style={{ position: "absolute", top: -8, right: 10, display: "flex", alignItems: "center", height: 18, padding: "0 7px", borderRadius: 999, background: "var(--surface-card)", border: "1px solid rgb(240 185 11 / 0.45)", pointerEvents: "none", width: 69 }}>
                      <img src={((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||"../../assets/protocols/binance-agentic-wallet.png"))} alt="" style={{ height: 7, width: "auto", display: "block" }} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: "grid", gap: 24 }}>
          {primary.map((s) => <Group key={s.title} section={s} values={values} set={set} preset={preset} />)}
        </div>

        {advanced.length ? (
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--line-1)" }}>
            <button onClick={() => setShowAdv((v) => !v)}
              style={{ cursor: "pointer", background: "none", border: "none", padding: 0, display: "flex", alignItems: "center", gap: 8, font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)", color: "var(--ink-1)" }}>
              <span style={{ display: "grid", placeItems: "center", color: active.color, transform: showAdv ? "rotate(90deg)" : "none", transition: "transform 120ms" }}><Icon name="chevron-right" size={13} /></span>
              {showAdv ? "Hide advanced settings" : "Show advanced settings"}
            </button>
            {showAdv ? (
              <div style={{ display: "grid", gap: 24, marginTop: 20 }}>
                {advanced.map((s) => <Group key={s.title} section={s} values={values} set={set} preset={preset} />)}
              </div>
            ) : null}
          </div>
        ) : null}

        {id !== "grid" && id !== "trading" && id !== "lp" && id !== "health" ? (
        <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--line-1)", display: "grid", gap: 14 }}>
          <span className="fl-eyebrow">Sandbox</span>
          <p style={{ font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)", color: "var(--text-subtle)", marginTop: -6, maxWidth: "70ch" }}>{active.simNote}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 16, alignItems: "start" }}>
            <Input label={active.simLabel + " · start"} mono value={window_.start} onChange={(e) => setWin("start", e.target.value)} />
            <Input label={active.simLabel + " · end"} mono value={window_.end} onChange={(e) => setWin("end", e.target.value)} />
            <Input label="Initial capital" mono prefix="$" value={window_.capital} onChange={(e) => setWin("capital", e.target.value)} />
            <Select label="Search depth" value={depth} options={["Light", "Deep", "Ultra Deep"]} hint="Deeper searches test more candidate settings." onChange={(e) => setDepth(e.target.value)} />
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <Button variant="secondary" size="sm" onClick={runSim}>Run backtest</Button>
            <Button variant="ghost" size="sm" onClick={runSim}>Optimise ({depth})</Button>
            <Button variant="ghost" size="sm">Save model</Button>
          </div>
          {sim ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 1, background: "var(--line-1)", border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
              {[sim.pnl, sim.win, sim.dd, sim.n].map((v, i) => (
                <div key={i} style={{ background: "var(--surface-sunken)", padding: "14px 16px", display: "grid", gap: 6 }}>
                  <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)", color: "var(--text-subtle)" }}>{SIM_LABELS[id][i]}</span>
                  <span style={{ font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)", color: i === 2 ? "var(--loss)" : i === 0 ? active.color : "var(--ink-1)" }}>{v}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        ) : null}

        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 26, paddingTop: 20, borderTop: "1px solid var(--line-1)" }}>
          {embedded ? (<>
            <Button variant="primary" size="lg" onClick={() => onSave && onSave({ preset, values })}>Save</Button>
            <Button variant="ghost" onClick={onCancel}>Cancel</Button>
            <span style={{ font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)", color: "var(--text-subtle)", marginLeft: "auto" }}>Changes apply to the live agent immediately.</span>
          </>) : (<>
            <Button variant="primary" size="lg" disabled={deploying > 0 && !deployDone} onClick={() => { if (id === "trading" && preset === "tradfi" && (values.tradfiMode || "ai") === "ai" && mode === "Live" && window.AgenticDeployModal) { setWalletPick(true); return; } setDeployDone(false); setDeploying((n) => n + 1); }}>{deploying > 0 && !deployDone ? "Deploying…" : "Deploy " + active.label}</Button>
            <Button variant="ghost" onClick={() => { setPreset(DEFAULT_PRESET[id]); setValues(defaults(id, DEFAULT_PRESET[id])); setSim(null); }}>Reset to preset</Button>
            <span style={{ font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)", color: "var(--text-subtle)", marginLeft: "auto" }}>
              {mode === "Paper" ? "Paper mode runs the same logic with no funds at risk." : "Live mode signs with a scoped session key. No withdrawals."}
            </span>
          </>)}
        </div>
        {!embedded && walletPick ? (
          <window.AgenticDeployModal label={active.label} color={active.color} go={go} onClose={() => setWalletPick(false)}
            onAltana={() => { setWalletPick(false); setDeployDone(false); setDeploying((n) => n + 1); }} />
        ) : null}
        {!embedded && deploying > 0 && window.DeployRun ? (
          <window.DeployRun key={deploying} kind={id} label={active.label} color={active.color} onFinished={() => setDeployDone(true)} onOpenAgent={() => go("/my")} onReset={() => { setDeployDone(false); setDeploying((n) => n + 1); }} onClose={() => { setDeploying(0); setDeployDone(false); }} />
        ) : null}
      </section>
    </div>
  );
}

Object.assign(window, { DeployAgentSection, DeployAgentScreen, PRESETS });
})();
