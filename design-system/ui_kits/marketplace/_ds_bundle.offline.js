/* @ds-bundle: {"format":4,"namespace":"Ds4lphaMarketplaceDesignSystem_2fcb39","components":[{"name":"AgentCard","sourcePath":"components/agents/AgentCard.jsx"},{"name":"PermissionItem","sourcePath":"components/agents/PermissionItem.jsx"},{"name":"StepIndicator","sourcePath":"components/agents/StepIndicator.jsx"},{"name":"AgenticWalletBadge","sourcePath":"components/badges/AgenticWalletBadge.jsx"},{"name":"FilterChip","sourcePath":"components/badges/FilterChip.jsx"},{"name":"Num","sourcePath":"components/badges/Num.jsx"},{"name":"StatusBadge","sourcePath":"components/badges/StatusBadge.jsx"},{"name":"TierBadge","sourcePath":"components/badges/TierBadge.jsx"},{"name":"CATEGORIES","sourcePath":"components/categories.js"},{"name":"CATEGORY_LIST","sourcePath":"components/categories.js"},{"name":"Category","sourcePath":"components/categories.js"},{"name":"ActivityRow","sourcePath":"components/data/ActivityRow.jsx"},{"name":"ChartFrame","sourcePath":"components/data/ChartFrame.jsx"},{"name":"DenseRow","sourcePath":"components/data/DenseRow.jsx"},{"name":"DenseRowHeader","sourcePath":"components/data/DenseRow.jsx"},{"name":"MetricTile","sourcePath":"components/data/MetricTile.jsx"},{"name":"Skeleton","sourcePath":"components/data/Skeleton.jsx"},{"name":"SkeletonCard","sourcePath":"components/data/Skeleton.jsx"},{"name":"SkeletonMetric","sourcePath":"components/data/Skeleton.jsx"},{"name":"EmptyState","sourcePath":"components/feedback/EmptyState.jsx"},{"name":"Modal","sourcePath":"components/feedback/Modal.jsx"},{"name":"Toast","sourcePath":"components/feedback/Toast.jsx"},{"name":"IconNames","sourcePath":"components/icons/Icon.jsx"},{"name":"Icon","sourcePath":"components/icons/Icon.jsx"},{"name":"Button","sourcePath":"components/primitives/Button.jsx"},{"name":"Checkbox","sourcePath":"components/primitives/Checkbox.jsx"},{"name":"IconButton","sourcePath":"components/primitives/IconButton.jsx"},{"name":"Input","sourcePath":"components/primitives/Input.jsx"},{"name":"SegmentedToggle","sourcePath":"components/primitives/SegmentedToggle.jsx"},{"name":"Select","sourcePath":"components/primitives/Select.jsx"},{"name":"PROTOCOL_LOGOS","sourcePath":"components/protocolLogos.js"}],"sourceHashes":{"components/agents/AgentCard.jsx":"5e007e78134f","components/agents/PermissionItem.jsx":"e72abdcdeafa","components/agents/StepIndicator.jsx":"3b3da299f511","components/badges/AgenticWalletBadge.jsx":"ae7f724c3575","components/badges/FilterChip.jsx":"6fe5aa65358e","components/badges/Num.jsx":"5488be9cb454","components/badges/StatusBadge.jsx":"b27d794edd4d","components/badges/TierBadge.jsx":"d8faf64f58bf","components/categories.js":"c358744d5355","components/data/ActivityRow.jsx":"8c8bb5c7b53b","components/data/ChartFrame.jsx":"6cbbf6f1225b","components/data/DenseRow.jsx":"4105858bc803","components/data/MetricTile.jsx":"32eaddcd6856","components/data/Skeleton.jsx":"142b986c1520","components/feedback/EmptyState.jsx":"973beac7662a","components/feedback/Modal.jsx":"989530472f46","components/feedback/Toast.jsx":"4c64bf95080d","components/icons/Icon.jsx":"bb5ff7ca7803","components/primitives/Button.jsx":"14c64e4ef8e6","components/primitives/Checkbox.jsx":"00e4016a2cf1","components/primitives/IconButton.jsx":"839095af11fa","components/primitives/Input.jsx":"11d4756ce95c","components/primitives/SegmentedToggle.jsx":"c87f65112f7a","components/primitives/Select.jsx":"acab490c832d","components/protocolLogos.js":"2b5efc4aadd5","ui_kits/marketplace/AgentDetailScreen-standalone.jsx":"669775c3d2a8","ui_kits/marketplace/AgentDetailScreen.jsx":"b15b235900f9","ui_kits/marketplace/AgenticDetails.jsx":"ec0cda1e68f7","ui_kits/marketplace/AgenticWallet.jsx":"b37513478ced","ui_kits/marketplace/AiTradeDetail.jsx":"8e79f5ebe2dc","ui_kits/marketplace/App.jsx":"c00248df7a7c","ui_kits/marketplace/CompoundExplainer.jsx":"97fcb0aa2613","ui_kits/marketplace/DcaDetail-standalone.jsx":"4f23badec201","ui_kits/marketplace/DcaDetail.jsx":"8858774aa2df","ui_kits/marketplace/DcaExplainer.jsx":"8a1940583d5b","ui_kits/marketplace/DeployAgentSection-standalone.jsx":"7cfa9f1393cf","ui_kits/marketplace/DeployAgentSection.jsx":"e8ed26866d74","ui_kits/marketplace/DeployProgress.jsx":"b3344b5750c2","ui_kits/marketplace/GridExplainer.jsx":"d1082f051de6","ui_kits/marketplace/Header-standalone.jsx":"f5ba0bb1046e","ui_kits/marketplace/Header.jsx":"2f0128b81ed9","ui_kits/marketplace/HireFlow.jsx":"3715de9a50c1","ui_kits/marketplace/HiredAgentScreen.jsx":"ab9ade878ae5","ui_kits/marketplace/LendingDetail.jsx":"510fecdcdc2d","ui_kits/marketplace/LendingExplainer.jsx":"e989dd6948d5","ui_kits/marketplace/ListAgentScreen.jsx":"e3d730adef07","ui_kits/marketplace/LpDetail.jsx":"8af76e47bff2","ui_kits/marketplace/MarketplaceScreen.jsx":"172b7ef0f175","ui_kits/marketplace/MyAgentsScreen.jsx":"aa974eb3347d","ui_kits/marketplace/RangeExplainer.jsx":"710173bd6ce6","ui_kits/marketplace/ScheduleDetail-standalone.jsx":"f989bd9f5015","ui_kits/marketplace/ScheduleDetail.jsx":"f989bd9f5015","ui_kits/marketplace/ScheduleExplainer.jsx":"0410ca0efb70","ui_kits/marketplace/SmartExplainer.jsx":"bd585b62f1f9","ui_kits/marketplace/SmartPortfolioDetail.jsx":"0b39e693818b","ui_kits/marketplace/TradeDetailKit.jsx":"db251c1e47bd","ui_kits/marketplace/TradeExplainer.jsx":"a84aba14300b","ui_kits/marketplace/TradingDetail.jsx":"9e8af71f0d51","ui_kits/marketplace/data.js":"82787bd032fa","ui_kits/marketplace/logo-data.js":"703fcdd18f68"},"inlinedExternals":[],"unexposedExports":[{"name":"category","sourcePath":"components/categories.js"},{"name":"iconNames","sourcePath":"components/icons/Icon.jsx"}]} */

(() => {

const __ds_ns = (window.Ds4lphaMarketplaceDesignSystem_2fcb39 = window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/badges/AgenticWalletBadge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Binance Agentic Wallet logo lockup, used as supplied (assets/protocols/binance-agentic-wallet.png). */
function AgenticWalletBadge({
  size = "md",
  ...rest
}) {
  return /*#__PURE__*/React.createElement("img", _extends({
    src: ((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||"../../assets/protocols/binance-agentic-wallet.png"),
    alt: "Agentic Wallet",
    className: `fl-walletbadge fl-walletbadge--${size}`
  }, rest));
}
Object.assign(__ds_scope, { AgenticWalletBadge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/badges/AgenticWalletBadge.jsx", error: String((e && e.message) || e) }); }

// components/badges/Num.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Every number a user might compare. Mono, tabular, signed, coloured by tone. */
function Num({
  value,
  tone = "auto",
  sign,
  size,
  style,
  className = "",
  ...rest
}) {
  let resolved = tone;
  if (tone === "auto") {
    const s = String(value);
    resolved = s.trim().startsWith("-") ? "loss" : s.trim().startsWith("+") ? "profit" : "flat";
  }
  const showSign = sign && typeof value === "number" && value > 0;
  return /*#__PURE__*/React.createElement("span", _extends({
    className: `fl-num fl-num--${resolved} ${className}`,
    style: {
      fontSize: size,
      ...style
    }
  }, rest), showSign ? "+" : "", value);
}
Object.assign(__ds_scope, { Num });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/badges/Num.jsx", error: String((e && e.message) || e) }); }

// components/badges/StatusBadge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const LABELS = {
  live: "Live",
  paused: "Paused",
  warning: "Attention",
  danger: "Stopped"
};

/** Agent run state. The dot is the primary signal; the word is the confirmation. */
function StatusBadge({
  status = "live",
  label,
  pill,
  ...rest
}) {
  const cls = ["fl-status", `fl-status--${status}`, pill ? "fl-status--pill" : ""].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls
  }, rest), /*#__PURE__*/React.createElement("span", {
    className: "fl-status__dot"
  }), label || LABELS[status]);
}
Object.assign(__ds_scope, { StatusBadge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/badges/StatusBadge.jsx", error: String((e && e.message) || e) }); }

// components/categories.js
try { (() => {
/** The five agent categories. Colour, icon and headline-metric label are fixed per category. */
const CATEGORIES = {
  grid: {
    id: "grid",
    label: "Grid Agent",
    icon: "grid-trading",
    color: "var(--cat-grid)",
    tint: "var(--cat-grid-tint)",
    metricLabel: "30d PnL"
  },
  trading: {
    id: "trading",
    label: "Trading Agent",
    icon: "yield",
    color: "var(--cat-yield)",
    tint: "var(--cat-yield-tint)",
    metricLabel: "30d PnL"
  },
  lp: {
    id: "lp",
    label: "LP Agent",
    icon: "lp-rebalance",
    color: "var(--cat-lp)",
    tint: "var(--cat-lp-tint)",
    metricLabel: "Fees earned vs IL"
  },
  health: {
    id: "health",
    label: "Lending Agent",
    icon: "health-shield",
    color: "var(--cat-health)",
    tint: "var(--cat-health-tint)",
    metricLabel: "Positions saved"
  }
};
const CATEGORY_LIST = Object.values(CATEGORIES);
function category(id) {
  return CATEGORIES[id] || CATEGORIES.grid;
}

/** Capitalized alias so the compiled bundle exposes it. */
const Category = category;
Object.assign(__ds_scope, { CATEGORIES, CATEGORY_LIST, category, Category });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/categories.js", error: String((e && e.message) || e) }); }

// components/badges/FilterChip.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Marketplace filter chip. `categoryId` adds the category dot; omit it for "All". */
function FilterChip({
  label,
  categoryId,
  count,
  active,
  onClick,
  ...rest
}) {
  const cat = categoryId ? __ds_scope.category(categoryId) : null;
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    "aria-pressed": !!active,
    className: `fl-chip${active ? " fl-chip--active" : ""}`,
    onClick: onClick
  }, rest), cat && /*#__PURE__*/React.createElement("span", {
    className: "fl-chip__dot",
    style: {
      background: cat.color
    }
  }), label || (cat ? cat.label : "All"), count != null && /*#__PURE__*/React.createElement("span", {
    className: "fl-chip__count"
  }, count));
}
Object.assign(__ds_scope, { FilterChip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/badges/FilterChip.jsx", error: String((e && e.message) || e) }); }

// components/data/ChartFrame.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function path(values, w, h, pad) {
  const min = Math.min(...values),
    max = Math.max(...values);
  const span = max - min || 1;
  const step = (w - pad * 2) / (values.length - 1 || 1);
  return values.map((v, i) => `${i ? "L" : "M"}${(pad + i * step).toFixed(1)} ${(pad + (1 - (v - min) / span) * (h - pad * 2)).toFixed(1)}`).join(" ");
}

/** Bordered chart container with an optional area sparkline and a degraded-data footer. */
function ChartFrame({
  title,
  value,
  valueTone = "flat",
  right,
  series,
  height = 160,
  axis,
  stale,
  color = "var(--chart-line)",
  children,
  ...rest
}) {
  const w = 600,
    pad = 6;
  const line = series && series.length ? path(series, w, height, pad) : null;
  const tone = valueTone === "profit" ? "var(--profit)" : valueTone === "loss" ? "var(--loss)" : "var(--ink-1)";
  return /*#__PURE__*/React.createElement("div", _extends({
    className: "fl-chart"
  }, rest), (title || right) && /*#__PURE__*/React.createElement("div", {
    className: "fl-chart__head"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: "var(--space-3)"
    }
  }, title && /*#__PURE__*/React.createElement("span", {
    className: "fl-chart__title"
  }, title), value != null && /*#__PURE__*/React.createElement("span", {
    className: "fl-chart__value",
    style: {
      color: tone
    }
  }, value)), right), /*#__PURE__*/React.createElement("div", {
    className: "fl-chart__body"
  }, children, line && /*#__PURE__*/React.createElement("svg", {
    viewBox: `0 0 ${w} ${height}`,
    width: "100%",
    height: height,
    preserveAspectRatio: "none",
    "aria-hidden": "true",
    style: {
      display: "block",
      overflow: "visible"
    }
  }, [0.25, 0.5, 0.75].map(f => /*#__PURE__*/React.createElement("line", {
    key: f,
    x1: "0",
    x2: w,
    y1: height * f,
    y2: height * f,
    stroke: "var(--chart-grid)",
    strokeWidth: "1"
  })), /*#__PURE__*/React.createElement("path", {
    d: `${line} L${w - pad} ${height - pad} L${pad} ${height - pad} Z`,
    fill: "var(--chart-area)",
    stroke: "none"
  }), /*#__PURE__*/React.createElement("path", {
    d: line,
    fill: "none",
    stroke: color,
    strokeWidth: "1.5",
    strokeLinejoin: "round",
    vectorEffect: "non-scaling-stroke"
  })), axis && /*#__PURE__*/React.createElement("div", {
    className: "fl-chart__axis"
  }, axis.map(a => /*#__PURE__*/React.createElement("span", {
    key: a
  }, a)))), stale && /*#__PURE__*/React.createElement("div", {
    className: "fl-chart__stale"
  }, stale));
}
Object.assign(__ds_scope, { ChartFrame });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/ChartFrame.jsx", error: String((e && e.message) || e) }); }

// components/data/MetricTile.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Summary number with an uppercase mono label. Used in rows of 3–4. */
function MetricTile({
  label,
  value,
  tone = "flat",
  delta,
  deltaTone = "auto",
  note,
  icon,
  size = "md",
  plain,
  ...rest
}) {
  const cls = ["fl-metric", plain ? "fl-metric--plain" : "", size === "sm" ? "fl-metric--sm" : ""].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("div", _extends({
    className: cls
  }, rest), /*#__PURE__*/React.createElement("span", {
    className: "fl-metric__label"
  }, icon, label), /*#__PURE__*/React.createElement("span", {
    className: "fl-metric__value"
  }, /*#__PURE__*/React.createElement(__ds_scope.Num, {
    value: value,
    tone: tone
  })), (delta || note) && /*#__PURE__*/React.createElement("span", {
    className: "fl-metric__foot"
  }, delta && /*#__PURE__*/React.createElement(__ds_scope.Num, {
    value: delta,
    tone: deltaTone
  }), note));
}
Object.assign(__ds_scope, { MetricTile });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/MetricTile.jsx", error: String((e && e.message) || e) }); }

// components/data/Skeleton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Loading placeholder. Mirrors the shape of the content it replaces. */
function Skeleton({
  w = "100%",
  h = 12,
  radius = "var(--radius-xs)",
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("span", _extends({
    className: "fl-skel",
    style: {
      display: "block",
      width: w,
      height: h,
      borderRadius: radius,
      ...style
    }
  }, rest));
}

/** Agent-card-shaped skeleton for the marketplace grid. */
function SkeletonCard({
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: "fl-skel--card"
  }, rest), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(Skeleton, {
    w: 32,
    h: 32,
    radius: "var(--radius-sm)"
  }), /*#__PURE__*/React.createElement(Skeleton, {
    w: 54,
    h: 20,
    radius: "var(--radius-pill)"
  })), /*#__PURE__*/React.createElement(Skeleton, {
    w: "62%",
    h: 14
  }), /*#__PURE__*/React.createElement(Skeleton, {
    w: "100%",
    h: 10
  }), /*#__PURE__*/React.createElement(Skeleton, {
    w: "78%",
    h: 10
  }), /*#__PURE__*/React.createElement(Skeleton, {
    w: "100%",
    h: 58,
    radius: "var(--radius-sm)"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      gap: 12,
      marginTop: 4
    }
  }, /*#__PURE__*/React.createElement(Skeleton, {
    w: 80,
    h: 16
  }), /*#__PURE__*/React.createElement(Skeleton, {
    w: 92,
    h: 28,
    radius: "var(--radius-sm)"
  })));
}

/** Metric-tile-shaped skeleton. */
function SkeletonMetric({
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: "fl-skel--card",
    style: {
      gap: "var(--space-4)"
    }
  }, rest), /*#__PURE__*/React.createElement(Skeleton, {
    w: 92,
    h: 9
  }), /*#__PURE__*/React.createElement(Skeleton, {
    w: 132,
    h: 24
  }), /*#__PURE__*/React.createElement(Skeleton, {
    w: 70,
    h: 9
  }));
}
Object.assign(__ds_scope, { Skeleton, SkeletonCard, SkeletonMetric });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/Skeleton.jsx", error: String((e && e.message) || e) }); }

// components/icons/Icon.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const PATHS = {
  "grid-trading": `<path d="M4.9 6.6h14.2"/><path d="M4.9 17.4h14.2"/><path d="M6.1 13.6 10.1 9.6 13.8 13.3 17.7 9.6"/>`,
  "lp-rebalance": `<path d="M12 8.4c-1.9 2.2-3.1 3.7-3.1 5.1a3.1 3.1 0 0 0 6.2 0c0-1.4-1.2-2.9-3.1-5.1z"/><path d="M5.76 8.4A7.2 7.2 0 0 1 19.2 12"/><path d="M7.84 7.2 5.76 8.4 5.76 6"/><path d="M4.8 12a7.2 7.2 0 0 0 13.44 3.6"/><path d="M16.16 16.8 18.24 15.6 18.24 18"/>`,
  "yield": `<rect x="4.4" y="15.6" width="4" height="4.8" rx="0.8"/><rect x="10" y="13" width="4" height="7.4" rx="0.8"/><rect x="15.6" y="10" width="4" height="10.4" rx="0.8"/><path d="M4.4 12.6 19.4 4.2"/><path d="M16.61 4.07 19.4 4.2 18.06 6.65"/>`,
  "health-shield": `<path d="M12 3.1 4.8 5.9v6c0 4.4 3.1 7.6 7.2 9 4.1-1.4 7.2-4.6 7.2-9v-6z"/><path d="M10.75 8.8h2.5v2.15h2.15v2.5h-2.15v2.15h-2.5v-2.15H8.6v-2.5h2.15z" fill="currentColor" stroke="none"/>`,
  "wallet": `<rect x="3" y="5.6" width="18" height="12.8" rx="2.4"/><path d="M3 10.1h18"/><circle cx="16.6" cy="14.6" r="1.3" fill="currentColor" stroke="none"/>`,
  "activate": `<path d="M12 3.6v6.2"/><path d="M6.9 7.6a7.4 7.4 0 1 0 10.2 0"/>`,
  "pause": `<path d="M9.5 5v14M14.5 5v14"/>`,
  "key": `<circle cx="8.4" cy="15.6" r="3.6"/><path d="M11 13 20 4M16.4 7.6l2.4 2.4M14.4 9.6l2 2"/>`,
  "revoke": `<circle cx="12" cy="12" r="8.6"/><path d="M6.4 17.6 17.6 6.4"/>`,
  "live": `<circle cx="12" cy="12" r="2.3" fill="currentColor" stroke="none"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 15.8a5.4 5.4 0 0 0 0-7.6M5.4 5.4a9.3 9.3 0 0 0 0 13.2M18.6 18.6a9.3 9.3 0 0 0 0-13.2"/>`,
  "verified": `<path d="M8.8 3.5h6.4l4.3 4.3v6.4l-4.3 4.3H8.8l-4.3-4.3V7.8z"/><path d="M8.9 11.9l2.4 2.4 4.4-4.8"/>`,
  "identity": `<path d="M12 3.2l7.4 4.3v8.6L12 20.4 4.6 16.1V7.5z"/><path d="M12 8.2l3.3 1.9v3.8L12 15.8l-3.3-1.9v-3.8z"/>`,
  "payment": `<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2v9.6M9.4 10.1h5.2M9.4 13.9h5.2"/>`,
  "activity": `<circle cx="4.6" cy="7" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.6" cy="17" r="1.2" fill="currentColor" stroke="none"/><path d="M8.2 7h12M8.2 12h9M8.2 17h11"/>`,
  "eye": `<path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>`,
  "search": `<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4 20.5 20.5"/>`,
  "filter": `<path d="M3.6 5.6h16.8l-6.5 7.7v5.5l-3.8 2.2v-7.7z"/>`,
  "settings": `<path d="M3.5 8h5M12.5 8h8M3.5 16h9M16.5 16h4"/><circle cx="10.5" cy="8" r="2"/><circle cx="14.5" cy="16" r="2"/>`,
  "sort": `<path d="M6 4.6v14.8M3 16.4l3 3 3-3M18 19.4V4.6M15 7.6l3-3 3 3"/>`,
  "external": `<path d="M13.6 4.6h5.8v5.8M19.4 4.6 11 13"/><path d="M18 13.6v4.4a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V7.5A1.5 1.5 0 0 1 6 6h4.4"/>`,
  "warning": `<path d="M12 4.2 21 19.3H3z"/><path d="M12 9.6v4.2"/><circle cx="12" cy="16.7" r="1.1" fill="currentColor" stroke="none"/>`,
  "success": `<circle cx="12" cy="12" r="8.6"/><path d="M8.3 12.2l2.7 2.7 4.9-5.6"/>`,
  "info": `<circle cx="12" cy="12" r="8.6"/><path d="M12 11.2v5.4"/><circle cx="12" cy="8.2" r="1.1" fill="currentColor" stroke="none"/>`,
  "refresh": `<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.2V9h-4.8"/>`,
  "clock": `<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.3 2"/>`,
  "copy": `<rect x="8.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M5.5 15.5A1.5 1.5 0 0 1 4 14V6a1.5 1.5 0 0 1 1.5-1.5H14A1.5 1.5 0 0 1 15.5 6"/>`,
  "chevron-right": `<path d="M10 7l5 5-5 5"/>`,
  "chevron-down": `<path d="M7 10l5 5 5-5"/>`,
  "close": `<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>`,
  "plus": `<path d="M12 5v14M5 12h14"/>`,
  "arrow-right": `<path d="M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5"/>`,
  "spark": `<path d="M12 3c.4 3.2 1.4 5.6 3 7.2 1.6 1.6 4 2.6 7.2 3-3.2.4-5.6 1.4-7.2 3-1.6 1.6-2.6 4-3 7.2-.4-3.2-1.4-5.6-3-7.2-1.6-1.6-4-2.6-7.2-3 3.2-.4 5.6-1.4 7.2-3 1.6-1.6 2.6-4 3-7.2z" fill="currentColor" stroke="none"/>`,
  "gem": `<path d="M12 3.6 19.8 12 12 20.4 4.2 12z"/><path d="M12 8 15.8 12 12 16 8.2 12z"/>`
};
const iconNames = Object.keys(PATHS);
/** Capitalized alias so the compiled bundle exposes it. */
const IconNames = iconNames;

/** 4lpha icon. 24px geometric grid, 1.75px stroke, currentColor. */
function Icon({
  name,
  size = 16,
  strokeWidth = 1.75,
  color,
  style,
  className,
  title,
  ...rest
}) {
  const d = PATHS[name];
  if (!d) return null;
  return /*#__PURE__*/React.createElement("svg", _extends({
    className: className,
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color || "currentColor",
    strokeWidth: strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": title ? undefined : true,
    role: title ? "img" : undefined,
    style: {
      display: "block",
      flex: "0 0 auto",
      ...style
    },
    dangerouslySetInnerHTML: {
      __html: (title ? `<title>${title}</title>` : "") + d
    }
  }, rest));
}
Object.assign(__ds_scope, { iconNames, IconNames, Icon });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/icons/Icon.jsx", error: String((e && e.message) || e) }); }

// components/agents/PermissionItem.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const MARK = {
  allow: "success",
  deny: "close",
  info: "info"
};

/** A permission written as a sentence a non-crypto user can check. Never shows a hex address. */
function PermissionItem({
  kind = "allow",
  children,
  note,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: "fl-perm"
  }, rest), /*#__PURE__*/React.createElement("span", {
    className: `fl-perm__mark fl-perm__mark--${kind}`
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: MARK[kind],
    size: 13
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "fl-perm__text"
  }, children), note && /*#__PURE__*/React.createElement("div", {
    className: "fl-perm__note"
  }, note)));
}
Object.assign(__ds_scope, { PermissionItem });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/agents/PermissionItem.jsx", error: String((e && e.message) || e) }); }

// components/agents/StepIndicator.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Three-step progress for the hire flow. Steps are labelled, never numbered only. */
function StepIndicator({
  steps = [],
  current = 0,
  compact,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: "fl-steps"
  }, rest), steps.map((s, i) => {
    const done = i < current,
      active = i === current;
    return /*#__PURE__*/React.createElement(React.Fragment, {
      key: s
    }, i > 0 && /*#__PURE__*/React.createElement("span", {
      className: "fl-steps__bar"
    }), /*#__PURE__*/React.createElement("span", {
      className: "fl-steps__item"
    }, /*#__PURE__*/React.createElement("span", {
      className: `fl-steps__dot${active ? " fl-steps__dot--active" : ""}${done ? " fl-steps__dot--done" : ""}`
    }, done ? /*#__PURE__*/React.createElement(__ds_scope.Icon, {
      name: "success",
      size: 12
    }) : i + 1), (!compact || active) && /*#__PURE__*/React.createElement("span", {
      className: `fl-steps__label${active ? " fl-steps__label--active" : ""}`
    }, s)));
  }));
}
Object.assign(__ds_scope, { StepIndicator });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/agents/StepIndicator.jsx", error: String((e && e.message) || e) }); }

// components/badges/TierBadge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Provenance of an agent: audited by 4lpha, or discovered in the ERC-8004 registry. */
function TierBadge({
  tier = "verified",
  label,
  ...rest
}) {
  const verified = tier === "verified";
  return /*#__PURE__*/React.createElement("span", _extends({
    className: `fl-tier fl-tier--${verified ? "verified" : "registry"}`
  }, rest), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: verified ? "verified" : "identity",
    size: 12
  }), label || (verified ? "Verified" : "Registry"));
}
Object.assign(__ds_scope, { TierBadge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/badges/TierBadge.jsx", error: String((e && e.message) || e) }); }

// components/data/ActivityRow.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** One on-chain event. Feed variant for agent detail, timeline variant for a hired agent's run log. */
function ActivityRow({
  title,
  detail,
  time,
  icon = "activity",
  tone = "default",
  txHash,
  href,
  timeline,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: `fl-activity${timeline ? " fl-activity--timeline" : ""}`
  }, rest), timeline ? /*#__PURE__*/React.createElement("div", {
    className: "fl-activity__rail"
  }, /*#__PURE__*/React.createElement("span", {
    className: `fl-activity__node${tone !== "default" ? ` fl-activity__node--${tone}` : ""}`
  })) : /*#__PURE__*/React.createElement("span", {
    className: "fl-activity__icon",
    style: tone !== "default" ? {
      color: `var(--${tone})`,
      borderColor: "currentColor"
    } : undefined
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 14
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "fl-activity__title"
  }, title), detail && /*#__PURE__*/React.createElement("div", {
    className: "fl-activity__detail"
  }, detail)), /*#__PURE__*/React.createElement("div", {
    className: "fl-activity__aside"
  }, /*#__PURE__*/React.createElement("span", null, time), txHash && /*#__PURE__*/React.createElement("a", {
    className: "fl-activity__link",
    href: href || "#",
    target: "_blank",
    rel: "noreferrer",
    title: "View on BscScan"
  }, txHash, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "external",
    size: 12
  }))));
}
Object.assign(__ds_scope, { ActivityRow });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/ActivityRow.jsx", error: String((e && e.message) || e) }); }

// components/data/DenseRow.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Dense bordered row — the My Agents dashboard list. Not a card. */
function DenseRow({
  name,
  categoryId,
  status = "live",
  statusLine,
  value,
  valueTone = "auto",
  valueSub,
  actions,
  warning,
  onClick,
  ...rest
}) {
  const cat = __ds_scope.category(categoryId);
  return /*#__PURE__*/React.createElement("div", _extends({
    className: `fl-row${warning ? " fl-row--warning" : ""}`,
    onClick: onClick
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "fl-row__main"
  }, /*#__PURE__*/React.createElement(__ds_scope.StatusBadge, {
    status: warning ? "warning" : status,
    label: "",
    "aria-label": status
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      color: cat.color,
      display: "flex"
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: cat.icon,
    size: 30
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "fl-row__name"
  }, name), /*#__PURE__*/React.createElement("div", {
    className: "fl-row__sub"
  }, statusLine))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "fl-row__num"
  }, /*#__PURE__*/React.createElement(__ds_scope.Num, {
    value: value,
    tone: valueTone
  })), valueSub && /*#__PURE__*/React.createElement("div", {
    className: "fl-row__num-sub"
  }, valueSub)), /*#__PURE__*/React.createElement("div", {
    className: "fl-row__actions"
  }, actions));
}

/** Column header for a DenseRow list. */
function DenseRowHeader({
  columns = ["Agent", "PnL", ""]
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "fl-row__head"
  }, columns.map((c, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      textAlign: i === 1 ? "right" : "left"
    }
  }, c)));
}
Object.assign(__ds_scope, { DenseRow, DenseRowHeader });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/DenseRow.jsx", error: String((e && e.message) || e) }); }

// components/feedback/EmptyState.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Empty state: always names the next step, never just says "nothing here". */
function EmptyState({
  icon = "wallet",
  title,
  children,
  action,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: "fl-empty"
  }, rest), /*#__PURE__*/React.createElement("span", {
    className: "fl-empty__icon"
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 20
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: "var(--space-4)",
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "fl-empty__title"
  }, title), children && /*#__PURE__*/React.createElement("p", {
    className: "fl-empty__body"
  }, children)), action);
}
Object.assign(__ds_scope, { EmptyState });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/EmptyState.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Toast.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const ICONS = {
  success: "success",
  warning: "warning",
  danger: "warning",
  info: "info"
};

/** Short confirmation of something that happened on-chain. */
function Toast({
  tone = "success",
  title,
  detail,
  action,
  onClose,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: `fl-toast fl-toast--${tone}`,
    role: "status"
  }, rest), /*#__PURE__*/React.createElement("span", {
    className: "fl-toast__icon"
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: ICONS[tone],
    size: 16
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "fl-toast__title"
  }, title), detail && /*#__PURE__*/React.createElement("div", {
    className: "fl-toast__detail"
  }, detail)), action, onClose && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "fl-iconbtn fl-iconbtn--sm",
    "aria-label": "Dismiss",
    onClick: onClose
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "close",
    size: 13
  })));
}
Object.assign(__ds_scope, { Toast });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Toast.jsx", error: String((e && e.message) || e) }); }

// components/primitives/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Primary action. Gold is reserved for the single most important action on a screen. */
function Button({
  variant = "primary",
  size = "md",
  block,
  icon,
  iconRight,
  children,
  className = "",
  ...rest
}) {
  const cls = ["fl-btn", `fl-btn--${variant}`, size !== "md" ? `fl-btn--${size}` : "", block ? "fl-btn--block" : "", className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    className: cls
  }, rest), icon, children, iconRight);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/primitives/Button.jsx", error: String((e && e.message) || e) }); }

// components/primitives/Checkbox.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Checkbox with a sentence label. `locked` shows a permission the user cannot switch off. */
function Checkbox({
  checked,
  locked,
  onChange,
  children,
  ...rest
}) {
  const on = locked ? true : checked;
  const cls = ["fl-check", on ? "fl-check--checked" : "", locked ? "fl-check--locked" : ""].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("label", _extends({
    className: cls
  }, rest), /*#__PURE__*/React.createElement("span", {
    className: "fl-check__box"
  }, on && /*#__PURE__*/React.createElement("svg", {
    width: "11",
    height: "9",
    viewBox: "0 0 12 10",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M1.5 5.2L4.5 8.2L10.5 1.5"
  }))), /*#__PURE__*/React.createElement("span", null, children), /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: !!on,
    disabled: locked,
    onChange: e => onChange && onChange(e.target.checked),
    style: {
      position: "absolute",
      opacity: 0,
      width: 0,
      height: 0
    }
  }));
}
Object.assign(__ds_scope, { Checkbox });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/primitives/Checkbox.jsx", error: String((e && e.message) || e) }); }

// components/primitives/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Square icon-only control for row actions and toolbars. */
function IconButton({
  label,
  size = "md",
  variant = "plain",
  children,
  className = "",
  ...rest
}) {
  const cls = ["fl-iconbtn", size === "sm" ? "fl-iconbtn--sm" : "", variant === "bordered" ? "fl-iconbtn--bordered" : "", variant === "danger" ? "fl-iconbtn--danger" : "", className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    className: cls,
    "aria-label": label,
    title: label
  }, rest), children);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/primitives/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Modal.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Centred modal on desktop; pass `sheet` for the mobile bottom-sheet form of the same content. */
function Modal({
  open = true,
  sheet,
  title,
  header,
  onClose,
  footer,
  children,
  width,
  ...rest
}) {
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: `fl-scrim${sheet ? " fl-scrim--sheet" : ""}`,
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", _extends({
    className: "fl-modal",
    style: width ? {
      maxWidth: width
    } : undefined,
    role: "dialog",
    "aria-modal": "true",
    "aria-label": title,
    onClick: e => e.stopPropagation()
  }, rest), sheet && /*#__PURE__*/React.createElement("div", {
    className: "fl-sheet__grip"
  }), /*#__PURE__*/React.createElement("div", {
    className: "fl-modal__head"
  }, header || /*#__PURE__*/React.createElement("span", {
    className: "fl-modal__title"
  }, title), onClose && /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    label: "Close",
    onClick: onClose
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "close",
    size: 16
  }))), /*#__PURE__*/React.createElement("div", {
    className: "fl-modal__body"
  }, children), footer && /*#__PURE__*/React.createElement("div", {
    className: "fl-modal__foot"
  }, footer)));
}
Object.assign(__ds_scope, { Modal });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Modal.jsx", error: String((e && e.message) || e) }); }

// components/primitives/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Labelled text input. Numeric values get mono so they line up with the metrics they map to. */
function Input({
  label,
  hint,
  error,
  prefix,
  suffix,
  icon,
  mono,
  id,
  className = "",
  ...rest
}) {
  const inputId = id || (label ? `fl-${label.replace(/\W+/g, "-").toLowerCase()}` : undefined);
  const cls = ["fl-input", mono ? "fl-input--mono" : "", error ? "fl-input--invalid" : "", prefix || icon ? "fl-input--with-prefix" : "", suffix ? "fl-input--with-suffix" : "", className].filter(Boolean).join(" ");
  return /*#__PURE__*/React.createElement("div", {
    className: "fl-field"
  }, label && /*#__PURE__*/React.createElement("label", {
    className: "fl-field__label",
    htmlFor: inputId
  }, label), /*#__PURE__*/React.createElement("div", {
    className: "fl-input-wrap"
  }, prefix && /*#__PURE__*/React.createElement("span", {
    className: "fl-input__affix fl-input__affix--prefix"
  }, prefix), icon && /*#__PURE__*/React.createElement("span", {
    className: "fl-input__icon"
  }, icon), /*#__PURE__*/React.createElement("input", _extends({
    id: inputId,
    className: cls
  }, rest)), suffix && /*#__PURE__*/React.createElement("span", {
    className: "fl-input__affix fl-input__affix--suffix"
  }, suffix)), (error || hint) && /*#__PURE__*/React.createElement("span", {
    className: `fl-field__hint${error ? " fl-field__hint--error" : ""}`
  }, error || hint));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/primitives/Input.jsx", error: String((e && e.message) || e) }); }

// components/primitives/SegmentedToggle.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Two-to-three option segmented control. Powers the Live / Paper switch and range pickers. */
function SegmentedToggle({
  options = [],
  value,
  onChange,
  accent,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: "fl-seg",
    role: "tablist"
  }, rest), options.map(o => {
    const opt = typeof o === "string" ? {
      value: o,
      label: o
    } : o;
    const active = opt.value === value;
    const cls = ["fl-seg__opt", active ? "fl-seg__opt--active" : "", active && accent ? "fl-seg__opt--accent" : ""].filter(Boolean).join(" ");
    return /*#__PURE__*/React.createElement("button", {
      key: opt.value,
      type: "button",
      role: "tab",
      "data-seg": opt.value,
      "aria-selected": active,
      className: cls,
      onClick: () => onChange && onChange(opt.value)
    }, opt.icon, opt.label);
  }));
}
Object.assign(__ds_scope, { SegmentedToggle });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/primitives/SegmentedToggle.jsx", error: String((e && e.message) || e) }); }

// components/primitives/Select.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Native select with the 4lpha chevron. Used for sort controls and form pickers. */
function Select({
  label,
  hint,
  options = [],
  id,
  className = "",
  ...rest
}) {
  const selectId = id || (label ? `fl-sel-${label.replace(/\W+/g, "-").toLowerCase()}` : undefined);
  return /*#__PURE__*/React.createElement("div", {
    className: "fl-field"
  }, label && /*#__PURE__*/React.createElement("label", {
    className: "fl-field__label",
    htmlFor: selectId
  }, label), /*#__PURE__*/React.createElement("div", {
    className: "fl-select-wrap"
  }, /*#__PURE__*/React.createElement("select", _extends({
    id: selectId,
    className: `fl-select ${className}`
  }, rest), options.map(o => {
    const opt = typeof o === "string" ? {
      value: o,
      label: o
    } : o;
    return /*#__PURE__*/React.createElement("option", {
      key: opt.value,
      value: opt.value
    }, opt.label);
  })), /*#__PURE__*/React.createElement("span", {
    className: "fl-select__chev"
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "chevron-down",
    size: 15
  }))), hint && /*#__PURE__*/React.createElement("span", {
    className: "fl-field__hint"
  }, hint));
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/primitives/Select.jsx", error: String((e && e.message) || e) }); }

// components/protocolLogos.js
try { (() => {
// Maps a protocol/venue display name to its logo asset. Used wherever a
// protocol name would otherwise render as plain text in a meta row.
const PROTOCOL_LOGOS = {
  "Uniswap": ((window.__resources&&window.__resources["a_protocols_uniswap_png"])||"../../assets/protocols/uniswap.png"),
  "Ondo": ((window.__resources&&window.__resources["a_protocols_ondo_png"])||"../../assets/protocols/ondo.png"),
  "uniswap": ((window.__resources&&window.__resources["a_protocols_uniswap_png"])||"../../assets/protocols/uniswap.png"),
  "ondo": ((window.__resources&&window.__resources["a_protocols_ondo_png"])||"../../assets/protocols/ondo.png"),
  "PancakeSwap v3": ((window.__resources&&window.__resources["a_protocols_pancakeswap_png"])||"../../assets/protocols/pancakeswap.png"),
  "PancakeSwap": ((window.__resources&&window.__resources["a_protocols_pancakeswap_png"])||"../../assets/protocols/pancakeswap.png"),
  "Venus": ((window.__resources&&window.__resources["a_protocols_venus_png"])||"../../assets/protocols/venus.png"),
  "Four.meme": ((window.__resources&&window.__resources["a_protocols_fourmeme_png"])||"../../assets/protocols/fourmeme.png"),
  "Flap.sh": ((window.__resources&&window.__resources["a_protocols_flapsh_png"])||"../../assets/protocols/flapsh.png"),
  "bStocks": ((window.__resources&&window.__resources["a_protocols_bstocks_png"])||"../../assets/protocols/bstocks.png"),
  "fourmeme": ((window.__resources&&window.__resources["a_protocols_fourmeme_png"])||"../../assets/protocols/fourmeme.png"),
  "flapsh": ((window.__resources&&window.__resources["a_protocols_flapsh_png"])||"../../assets/protocols/flapsh.png"),
  "bstocks": ((window.__resources&&window.__resources["a_protocols_bstocks_png"])||"../../assets/protocols/bstocks.png")
};
Object.assign(window, {
  PROTOCOL_LOGOS
});
Object.assign(__ds_scope, { PROTOCOL_LOGOS });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/protocolLogos.js", error: String((e && e.message) || e) }); }

// components/agents/AgentCard.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const PROTOCOL_NAMES = {
  "PancakeSwap v3": "PancakeSwap",
  bstocks: "bStocks",
  ondo: "Ondo",
  uniswap: "Uniswap",
  fourmeme: "Four.meme",
  flapsh: "Flap.sh"
};

/**
 * The marketplace hero component. Answers three questions in one glance:
 * what is this agent, is it good, what does it cost.
 */
function AgentCard({
  name,
  categoryId,
  tagline,
  protocol,
  venues,
  relatedProtocols,
  status = "live",
  tier = "verified",
  metricLabel,
  metricValue,
  metricTone = "auto",
  hiredCount,
  price,
  priceUnit = "per month",
  onHire,
  onOpen,
  disabled,
  custody,
  id,
  pair,
  dailyCap,
  statusLine,
  series,
  metrics,
  activity,
  value,
  valueSub,
  valueTone,
  warning,
  ...rest
}) {
  const cat = __ds_scope.category(categoryId);
  return /*#__PURE__*/React.createElement("article", _extends({
    className: "fl-card"
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "fl-card__head"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: "var(--space-5)",
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "fl-card__glyph",
    style: {
      color: cat.color,
      borderColor: cat.color,
      background: cat.tint,
      width: 37,
      height: 37
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: cat.icon,
    size: 22
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "fl-card__name"
  }, name), /*#__PURE__*/React.createElement("div", {
    className: "fl-cat",
    style: {
      marginTop: 3
    }
  }, cat.label))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-end",
      gap: "var(--space-3)"
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.TierBadge, {
    tier: "verified"
  }))), /*#__PURE__*/React.createElement("p", {
    className: "fl-card__tagline"
  }, tagline), /*#__PURE__*/React.createElement("div", {
    className: "fl-card__spec"
  }, /*#__PURE__*/React.createElement("span", {
    className: "fl-card__spec-group"
  }, [protocol, ...(venues || []), ...(relatedProtocols || [])].filter(Boolean).map(v => __ds_scope.PROTOCOL_LOGOS[v] ? /*#__PURE__*/React.createElement("img", {
    key: v,
    src: __ds_scope.PROTOCOL_LOGOS[v],
    alt: PROTOCOL_NAMES[v] || v,
    title: PROTOCOL_NAMES[v] || v,
    className: "fl-card__spec-logo"
  }) : /*#__PURE__*/React.createElement("span", {
    key: v,
    className: "fl-card__spec-item"
  }, v))), /*#__PURE__*/React.createElement("span", {
    className: "fl-card__spec-divider",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("span", {
    className: "fl-card__spec-group"
  }, (custody ? [].concat(custody) : ["altana"]).map(c => c === "agentic-wallet" ? /*#__PURE__*/React.createElement("img", {
    key: c,
    src: ((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||"../../assets/protocols/binance-agentic-wallet.png"),
    alt: "Agentic Wallet",
    title: "Agentic Wallet",
    className: "fl-card__spec-wordmark"
  }) : /*#__PURE__*/React.createElement("span", {
    key: c,
    className: "fl-card__spec-item"
  }, /*#__PURE__*/React.createElement("img", {
    src: ((window.__resources&&window.__resources["a_protocols_altana_png"])||"../../assets/protocols/altana.png"),
    alt: "",
    className: "fl-card__spec-logo fl-card__spec-logo--square"
  }), "Altana")))), /*#__PURE__*/React.createElement("div", {
    className: "fl-card__foot"
  }, /*#__PURE__*/React.createElement("div", {
    className: "fl-card__price"
  }, /*#__PURE__*/React.createElement("span", {
    className: "fl-card__price-value fl-card__price-value--zero"
  }, /*#__PURE__*/React.createElement("span", {
    className: "fl-zerofee"
  }, /*#__PURE__*/React.createElement("span", {
    className: "fl-zerofee__ring"
  }), /*#__PURE__*/React.createElement("span", {
    className: "fl-zerofee__text"
  }, "0 Fees"))), /*#__PURE__*/React.createElement("span", {
    className: "fl-card__price-unit"
  }, "this month")), /*#__PURE__*/React.createElement(__ds_scope.Button, {
    variant: "primary",
    size: "sm",
    onClick: onHire,
    disabled: disabled
  }, "Hire Now")));
}
Object.assign(__ds_scope, { AgentCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/agents/AgentCard.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/AgentDetailScreen-standalone.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const Num = p => {
    const C = NS().Num;
    return C ? React.createElement(C, p) : null;
  };
  const MetricTile = p => {
    const C = NS().MetricTile;
    return C ? React.createElement(C, p) : null;
  };
  const ChartFrame = p => {
    const C = NS().ChartFrame;
    return C ? React.createElement(C, p) : null;
  };
  const ActivityRow = p => {
    const C = NS().ActivityRow;
    return C ? React.createElement(C, p) : null;
  };
  const PermissionItem = p => {
    const C = NS().PermissionItem;
    return C ? React.createElement(C, p) : null;
  };
  const StatusBadge = p => {
    const C = NS().StatusBadge;
    return C ? React.createElement(C, p) : null;
  };
  const TierBadge = p => {
    const C = NS().TierBadge;
    return C ? React.createElement(C, p) : null;
  };
  const SegmentedToggle = p => {
    const C = NS().SegmentedToggle;
    return C ? React.createElement(C, p) : null;
  };
  function Panel({
    title,
    action,
    children,
    pad = true
  }) {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)"
      }
    }, title && /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 20px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, title), action), /*#__PURE__*/React.createElement("div", {
      style: pad ? {
        padding: 20
      } : undefined
    }, children));
  }
  function AgentDetailScreen({
    agent,
    go,
    onHire
  }) {
    const cat = (NS().Category || (() => ({})))(agent.categoryId);
    const [range, setRange] = React.useState("30d");
    const isAegisLP = agent.id === "aegis-lp";
    const metrics = agent.metrics || [{
      label: cat.metricLabel,
      value: agent.metricValue,
      tone: agent.metricTone === "flat" ? "flat" : "profit",
      note: "on-chain"
    }, {
      label: "Users hiring",
      value: String(agent.hiredCount),
      note: "right now"
    }, {
      label: "Fee",
      value: agent.price,
      note: agent.priceUnit
    }, {
      label: "Protocol",
      value: agent.protocol,
      note: "BNB Chain"
    }];
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: () => go("/")
    }, "Marketplace"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 32,
        flexWrap: "wrap",
        margin: "16px 0 28px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 16,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-card__glyph",
      style: {
        width: 44,
        height: 44,
        color: cat.color,
        borderColor: cat.color,
        background: cat.tint
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: cat.icon,
      size: 22
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 10,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)"
      }
    }, agent.name), /*#__PURE__*/React.createElement(TierBadge, {
      tier: isAegisLP ? "verified" : agent.tier
    })), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "62ch"
      }
    }, agent.tagline), /*#__PURE__*/React.createElement("div", {
      className: "fl-card__meta",
      style: {
        padding: 0
      }
    }, window.PROTOCOL_LOGOS && window.PROTOCOL_LOGOS[agent.protocol] ? /*#__PURE__*/React.createElement("img", {
      src: window.PROTOCOL_LOGOS[agent.protocol],
      alt: agent.protocol,
      title: agent.protocol,
      className: "fl-card__protocol-logo"
    }) : /*#__PURE__*/React.createElement("span", null, agent.protocol), agent.relatedProtocols && agent.relatedProtocols.map(p => window.PROTOCOL_LOGOS && window.PROTOCOL_LOGOS[p] ? /*#__PURE__*/React.createElement("img", {
      key: p,
      src: window.PROTOCOL_LOGOS[p],
      alt: p,
      title: p,
      className: "fl-card__protocol-logo"
    }) : /*#__PURE__*/React.createElement("span", {
      key: p
    }, p)), /*#__PURE__*/React.createElement("span", null, cat.label)))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 10
      }
    }, agent.tier === "registry" ? /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "lg",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 15
      })
    }, "View on registry") : /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      size: "lg",
      onClick: () => onHire(agent),
      disabled: agent.disabled
    }, agent.disabled ? "At capacity" : "Hire now"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "Takes 3 steps. You can revoke anytime."))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(4,1fr)",
        gap: 16
      }
    }, metrics.map(m => /*#__PURE__*/React.createElement(MetricTile, _extends({
      key: m.label
    }, m)))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1.55fr) minmax(0,1fr)",
        gap: 16,
        marginTop: 16,
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 16
      }
    }, agent.categoryId === "grid" && window.GridExplainer ? /*#__PURE__*/React.createElement(window.GridExplainer, {
      pair: agent.pair || "BNB / USDT",
      protocol: agent.protocol,
      budget: agent.dailyCap || "500 USDT"
    }) : agent.explainer === "compound" && window.CompoundExplainer ? /*#__PURE__*/React.createElement(window.CompoundExplainer, {
      pair: agent.pair || "BNB / USDT",
      protocol: agent.protocol
    }) : agent.explainer === "smart" && window.SmartExplainer ? /*#__PURE__*/React.createElement(window.SmartExplainer, {
      protocol: agent.protocol
    }) : agent.explainer === "dca" && window.DcaExplainer ? /*#__PURE__*/React.createElement(window.DcaExplainer, {
      protocol: agent.protocol
    }) : agent.explainer === "schedule" && window.ScheduleExplainer ? /*#__PURE__*/React.createElement(window.ScheduleExplainer, {
      protocol: agent.protocol
    }) : agent.explainer === "trade" && window.TradeExplainer ? /*#__PURE__*/React.createElement(window.TradeExplainer, {
      pair: agent.pair || "BNB / USDT",
      protocol: agent.protocol
    }) : agent.explainer === "lending" && window.LendingExplainer ? /*#__PURE__*/React.createElement(window.LendingExplainer, {
      protocol: agent.protocol
    }) : agent.categoryId === "lp" && window.RangeExplainer ? /*#__PURE__*/React.createElement(window.RangeExplainer, {
      pair: agent.pair || "BNB / USDT",
      protocol: agent.protocol
    }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(ChartFrame, {
      title: "Cumulative PnL",
      value: agent.metricValue,
      valueTone: "profit",
      height: 180,
      right: /*#__PURE__*/React.createElement(SegmentedToggle, {
        value: range,
        onChange: setRange,
        options: ["7d", "30d", "90d"]
      }),
      series: agent.series || [0, 12, 9, 30, 26, 48, 62, 58, 84, 96, 92, 118],
      axis: ["12 Jun", "27 Jun", "Today"]
    }), /*#__PURE__*/React.createElement(Panel, {
      title: "On-chain activity",
      pad: false,
      action: /*#__PURE__*/React.createElement("a", {
        href: "https://bscscan.com",
        target: "_blank",
        rel: "noreferrer",
        style: {
          font: "var(--type-mono-xs)",
          display: "flex",
          gap: 5,
          alignItems: "center"
        }
      }, "BscScan", /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 12
      }))
    }, /*#__PURE__*/React.createElement("div", null, (agent.activity || []).map((r, i) => /*#__PURE__*/React.createElement(ActivityRow, _extends({
      key: i
    }, r, {
      href: "https://bscscan.com"
    }))), !agent.activity && /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 20,
        font: "var(--type-body-md)",
        color: "var(--text-subtle)"
      }
    }, "No public activity in the last 24 hours."))))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(Panel, {
      title: "What this agent is allowed to do"
    }, agent.explainer === "lending" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Watch the health factor on your ", agent.protocol, " account \u2014 no other protocol, no other wallet."), /*#__PURE__*/React.createElement(PermissionItem, null, "Repay your largest debt market first when your health factor crosses your trigger line."), /*#__PURE__*/React.createElement(PermissionItem, null, "Use only the wallet balance held for this \u2014 never a new borrow, never your other assets."), /*#__PURE__*/React.createElement(PermissionItem, null, "Re-read the health factor on-chain after repaying, and stop once it clears your target."), /*#__PURE__*/React.createElement(PermissionItem, null, "Log every repay, with the transaction and the before/after health factor."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Supply new collateral or open new borrows on its own.")) : agent.explainer === "smart" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Hold only the bStocks in your basket, at the target weights you set."), /*#__PURE__*/React.createElement(PermissionItem, null, "Check on your schedule, and rebalance only when a weight drifts past your band."), /*#__PURE__*/React.createElement(PermissionItem, null, "Sell overweight stocks and buy underweight ones on ", agent.protocol, " inside your slippage cap."), /*#__PURE__*/React.createElement(PermissionItem, null, "Skip any leg smaller than your minimum rebalance trade."), /*#__PURE__*/React.createElement(PermissionItem, null, "Invest new deposits into the target weights, and trade only while markets are open, if you turn those on."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Add a stock, change your weights, or trade past the capital you delegate.")) : agent.explainer === "dca" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Buy only the one bStock you pick, at your fixed amount per cycle."), /*#__PURE__*/React.createElement(PermissionItem, null, "Buy on your interval, and add one extra buy when price drops your set % below the last fill."), /*#__PURE__*/React.createElement(PermissionItem, null, "Buy and sell on ", agent.protocol, " inside your slippage cap."), /*#__PURE__*/React.createElement(PermissionItem, null, "Sell at your take profit or stop loss, both measured from your average cost."), /*#__PURE__*/React.createElement(PermissionItem, null, "Restart the schedule after a take-profit fills, if you turn it on."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Spend past your total budget or max cycles, or raise its own limits.")) : agent.explainer === "schedule" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Buy only the one bStock you pick, at your fixed amount per buy."), /*#__PURE__*/React.createElement(PermissionItem, null, "Buy at most once per cycle, on the frequency you set (1 hour to daily)."), /*#__PURE__*/React.createElement(PermissionItem, null, "Postpone a cycle when the NAV premium is over your limit, or the US market is closed with market hours only on."), /*#__PURE__*/React.createElement(PermissionItem, null, "Buy on ", agent.protocol, " inside your slippage cap."), /*#__PURE__*/React.createElement(PermissionItem, null, "Stop when your budget, end date or number of runs is reached."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Sell your holdings. Bought tokens stay in your wallet, even after you revoke."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours, or spend past your total budget.")) : agent.explainer === "trade" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Enter only pairs that match the selected model."), /*#__PURE__*/React.createElement(PermissionItem, null, "Size each entry within your delegated capital and position limits."), /*#__PURE__*/React.createElement(PermissionItem, null, "Buy and sell on ", agent.protocol, " inside your slippage cap."), /*#__PURE__*/React.createElement(PermissionItem, null, "Take profit in stages and exit on stop loss."), /*#__PURE__*/React.createElement(PermissionItem, null, "Close on your stop loss or max holding time, whichever comes first."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Spend past the total capital you delegate, or raise its own limits.")) : agent.explainer === "compound" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Manage only the liquidity you delegate on ", agent.protocol, "."), /*#__PURE__*/React.createElement(PermissionItem, null, "Collect the swap fees that position has earned."), /*#__PURE__*/React.createElement(PermissionItem, null, "Swap the part of those fees needed to match the pool ratio."), /*#__PURE__*/React.createElement(PermissionItem, null, "Add the fees back into the same position."), /*#__PURE__*/React.createElement(PermissionItem, null, "Wait until unclaimed fees are worth more than gas to compound."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Move your range, or add capital beyond what you delegate.")) : agent.categoryId === "lp" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Manage only the liquidity you delegate on ", agent.protocol, "."), /*#__PURE__*/React.createElement(PermissionItem, null, "Move position to a new price range when price drifts outside band."), /*#__PURE__*/React.createElement(PermissionItem, null, "Collect the fees earns and put them back in your positions."), /*#__PURE__*/React.createElement(PermissionItem, null, "Swap between the two tokens only as much as re-ranging needs."), /*#__PURE__*/React.createElement(PermissionItem, null, "Wait out your drift trigger and cooldown before it moves anything."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Add liquidity beyond what you delegate.")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Minimum delegate capital is 0.0456 $BNB."), /*#__PURE__*/React.createElement(PermissionItem, null, "Choose any pair on Panckeswap v3 with $WBNB leg."), /*#__PURE__*/React.createElement(PermissionItem, null, "Place, settle and refill grid levels inside the price range you set."), /*#__PURE__*/React.createElement(PermissionItem, null, "Profit from Volatility. Capitalizes on small price fluctuations."), /*#__PURE__*/React.createElement(PermissionItem, null, "Close everything and stop at your take-profit or stop-loss."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Widen your range, raise the budget, or add a pair on its own.")), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info",
      note: "Takes effect immediately, on-chain."
    }, "You can revoke this at any time.")), /*#__PURE__*/React.createElement(Panel, {
      title: "Pricing"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-3xl)/1 var(--font-mono)"
      }
    }, "0%"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-body)",
        color: "var(--text-muted)"
      }
    }, "performance fee")), /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 14
      }
    }, /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info"
    }, "Zero fees this month, include LLM model usage."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info"
    }, "Gas & CMC x402 data is paid by the agent operator."))), /*#__PURE__*/React.createElement(Panel, {
      title: "On-chain identity"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: window.__resources && window.__resources.erc8004 || ((window.__resources&&window.__resources["a_8004_png"])||"../../assets/8004.png"),
      alt: "ERC-8004",
      style: {
        width: 48,
        height: 48
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-body)",
        color: "var(--text-subtle)"
      }
    }, "Standard"), /*#__PURE__*/React.createElement("span", {
      className: "fl-num fl-num--flat",
      style: {
        color: "var(--ink-1)",
        font: "var(--type-body)"
      }
    }, "ERC-8004"))), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm",
      block: true,
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "View registry record")))));
  }
  Object.assign(window, {
    AgentDetailScreen,
    Panel
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/AgentDetailScreen-standalone.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/AgentDetailScreen.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const Num = p => {
    const C = NS().Num;
    return C ? React.createElement(C, p) : null;
  };
  const MetricTile = p => {
    const C = NS().MetricTile;
    return C ? React.createElement(C, p) : null;
  };
  const ChartFrame = p => {
    const C = NS().ChartFrame;
    return C ? React.createElement(C, p) : null;
  };
  const ActivityRow = p => {
    const C = NS().ActivityRow;
    return C ? React.createElement(C, p) : null;
  };
  const PermissionItem = p => {
    const C = NS().PermissionItem;
    return C ? React.createElement(C, p) : null;
  };
  const StatusBadge = p => {
    const C = NS().StatusBadge;
    return C ? React.createElement(C, p) : null;
  };
  const TierBadge = p => {
    const C = NS().TierBadge;
    return C ? React.createElement(C, p) : null;
  };
  const SegmentedToggle = p => {
    const C = NS().SegmentedToggle;
    return C ? React.createElement(C, p) : null;
  };
  function Panel({
    title,
    action,
    children,
    pad = true
  }) {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)"
      }
    }, title && /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 20px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, title), action), /*#__PURE__*/React.createElement("div", {
      style: pad ? {
        padding: 20
      } : undefined
    }, children));
  }
  function AgentDetailScreen({
    agent,
    go,
    onHire
  }) {
    const cat = (NS().Category || (() => ({})))(agent.categoryId);
    const [range, setRange] = React.useState("30d");
    const isAegisLP = agent.id === "aegis-lp";
    const metrics = agent.metrics || [{
      label: cat.metricLabel,
      value: agent.metricValue,
      tone: agent.metricTone === "flat" ? "flat" : "profit",
      note: "on-chain"
    }, {
      label: "Users hiring",
      value: String(agent.hiredCount),
      note: "right now"
    }, {
      label: "Fee",
      value: agent.price,
      note: agent.priceUnit
    }, {
      label: "Protocol",
      value: agent.protocol,
      note: "BNB Chain"
    }];
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: () => go("/")
    }, "Marketplace"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 32,
        flexWrap: "wrap",
        margin: "16px 0 28px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 16,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-card__glyph",
      style: {
        width: 44,
        height: 44,
        color: cat.color,
        borderColor: cat.color,
        background: cat.tint
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: cat.icon,
      size: 22
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 10,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)"
      }
    }, agent.name), /*#__PURE__*/React.createElement(TierBadge, {
      tier: isAegisLP ? "verified" : agent.tier
    })), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "62ch"
      }
    }, agent.tagline), /*#__PURE__*/React.createElement("div", {
      className: "fl-card__meta",
      style: {
        padding: 0
      }
    }, window.PROTOCOL_LOGOS && window.PROTOCOL_LOGOS[agent.protocol] ? /*#__PURE__*/React.createElement("img", {
      src: window.PROTOCOL_LOGOS[agent.protocol],
      alt: agent.protocol,
      title: agent.protocol,
      className: "fl-card__protocol-logo"
    }) : /*#__PURE__*/React.createElement("span", null, agent.protocol), agent.relatedProtocols && agent.relatedProtocols.map(p => window.PROTOCOL_LOGOS && window.PROTOCOL_LOGOS[p] ? /*#__PURE__*/React.createElement("img", {
      key: p,
      src: window.PROTOCOL_LOGOS[p],
      alt: p,
      title: p,
      className: "fl-card__protocol-logo"
    }) : /*#__PURE__*/React.createElement("span", {
      key: p
    }, p)), /*#__PURE__*/React.createElement("span", null, cat.label)))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 10
      }
    }, agent.tier === "registry" ? /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "lg",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 15
      })
    }, "View on registry") : /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      size: "lg",
      onClick: () => onHire(agent),
      disabled: agent.disabled
    }, agent.disabled ? "At capacity" : "Hire now"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "Takes 3 steps. You can revoke anytime."))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(4,1fr)",
        gap: 16
      }
    }, metrics.map(m => /*#__PURE__*/React.createElement(MetricTile, _extends({
      key: m.label
    }, m)))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1.55fr) minmax(0,1fr)",
        gap: 16,
        marginTop: 16,
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 16
      }
    }, agent.categoryId === "grid" && window.GridExplainer ? /*#__PURE__*/React.createElement(window.GridExplainer, {
      pair: agent.pair || "BNB / USDT",
      protocol: agent.protocol,
      budget: agent.dailyCap || "500 USDT"
    }) : agent.explainer === "compound" && window.CompoundExplainer ? /*#__PURE__*/React.createElement(window.CompoundExplainer, {
      pair: agent.pair || "BNB / USDT",
      protocol: agent.protocol
    }) : agent.explainer === "smart" && window.SmartExplainer ? /*#__PURE__*/React.createElement(window.SmartExplainer, {
      protocol: agent.protocol
    }) : agent.explainer === "dca" && window.DcaExplainer ? /*#__PURE__*/React.createElement(window.DcaExplainer, {
      protocol: agent.protocol
    }) : agent.explainer === "schedule" && window.ScheduleExplainer ? /*#__PURE__*/React.createElement(window.ScheduleExplainer, {
      protocol: agent.protocol
    }) : agent.explainer === "trade" && window.TradeExplainer ? /*#__PURE__*/React.createElement(window.TradeExplainer, {
      pair: agent.pair || "BNB / USDT",
      protocol: agent.protocol
    }) : agent.explainer === "lending" && window.LendingExplainer ? /*#__PURE__*/React.createElement(window.LendingExplainer, {
      protocol: agent.protocol
    }) : agent.categoryId === "lp" && window.RangeExplainer ? /*#__PURE__*/React.createElement(window.RangeExplainer, {
      pair: agent.pair || "BNB / USDT",
      protocol: agent.protocol
    }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(ChartFrame, {
      title: "Cumulative PnL",
      value: agent.metricValue,
      valueTone: "profit",
      height: 180,
      right: /*#__PURE__*/React.createElement(SegmentedToggle, {
        value: range,
        onChange: setRange,
        options: ["7d", "30d", "90d"]
      }),
      series: agent.series || [0, 12, 9, 30, 26, 48, 62, 58, 84, 96, 92, 118],
      axis: ["12 Jun", "27 Jun", "Today"]
    }), /*#__PURE__*/React.createElement(Panel, {
      title: "On-chain activity",
      pad: false,
      action: /*#__PURE__*/React.createElement("a", {
        href: "https://bscscan.com",
        target: "_blank",
        rel: "noreferrer",
        style: {
          font: "var(--type-mono-xs)",
          display: "flex",
          gap: 5,
          alignItems: "center"
        }
      }, "BscScan", /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 12
      }))
    }, /*#__PURE__*/React.createElement("div", null, (agent.activity || []).map((r, i) => /*#__PURE__*/React.createElement(ActivityRow, _extends({
      key: i
    }, r, {
      href: "https://bscscan.com"
    }))), !agent.activity && /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 20,
        font: "var(--type-body-md)",
        color: "var(--text-subtle)"
      }
    }, "No public activity in the last 24 hours."))))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(Panel, {
      title: "What this agent is allowed to do"
    }, agent.explainer === "lending" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Watch the health factor on your ", agent.protocol, " account \u2014 no other protocol, no other wallet."), /*#__PURE__*/React.createElement(PermissionItem, null, "Repay your largest debt market first when your health factor crosses your trigger line."), /*#__PURE__*/React.createElement(PermissionItem, null, "Use only the wallet balance held for this \u2014 never a new borrow, never your other assets."), /*#__PURE__*/React.createElement(PermissionItem, null, "Re-read the health factor on-chain after repaying, and stop once it clears your target."), /*#__PURE__*/React.createElement(PermissionItem, null, "Log every repay, with the transaction and the before/after health factor."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Supply new collateral or open new borrows on its own.")) : agent.explainer === "smart" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Hold only the bStocks in your basket, at the target weights you set."), /*#__PURE__*/React.createElement(PermissionItem, null, "Check on your schedule, and rebalance only when a weight drifts past your band."), /*#__PURE__*/React.createElement(PermissionItem, null, "Sell overweight stocks and buy underweight ones on ", agent.protocol, " inside your slippage cap."), /*#__PURE__*/React.createElement(PermissionItem, null, "Skip any leg smaller than your minimum rebalance trade."), /*#__PURE__*/React.createElement(PermissionItem, null, "Invest new deposits into the target weights, and trade only while markets are open, if you turn those on."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Add a stock, change your weights, or trade past the capital you delegate.")) : agent.explainer === "dca" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Buy only the one bStock you pick, at your fixed amount per cycle."), /*#__PURE__*/React.createElement(PermissionItem, null, "Buy on your interval, and add one extra buy when price drops your set % below the last fill."), /*#__PURE__*/React.createElement(PermissionItem, null, "Buy and sell on ", agent.protocol, " inside your slippage cap."), /*#__PURE__*/React.createElement(PermissionItem, null, "Sell at your take profit or stop loss, both measured from your average cost."), /*#__PURE__*/React.createElement(PermissionItem, null, "Restart the schedule after a take-profit fills, if you turn it on."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Spend past your total budget or max cycles, or raise its own limits.")) : agent.explainer === "schedule" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Buy only the one bStock you pick, at your fixed amount per buy."), /*#__PURE__*/React.createElement(PermissionItem, null, "Buy at most once per cycle, on the frequency you set (1 hour to daily)."), /*#__PURE__*/React.createElement(PermissionItem, null, "Postpone a cycle when the NAV premium is over your limit, or the US market is closed with market hours only on."), /*#__PURE__*/React.createElement(PermissionItem, null, "Buy on ", agent.protocol, " inside your slippage cap."), /*#__PURE__*/React.createElement(PermissionItem, null, "Stop when your budget, end date or number of runs is reached."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Sell your holdings. Bought tokens stay in your wallet, even after you revoke."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours, or spend past your total budget.")) : agent.explainer === "trade" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Enter only pairs that match the selected model."), /*#__PURE__*/React.createElement(PermissionItem, null, "Size each entry within your delegated capital and position limits."), /*#__PURE__*/React.createElement(PermissionItem, null, "Buy and sell on ", agent.protocol, " inside your slippage cap."), /*#__PURE__*/React.createElement(PermissionItem, null, "Take profit in stages and exit on stop loss."), /*#__PURE__*/React.createElement(PermissionItem, null, "Close on your stop loss or max holding time, whichever comes first."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Spend past the total capital you delegate, or raise its own limits.")) : agent.explainer === "compound" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Manage only the liquidity you delegate on ", agent.protocol, "."), /*#__PURE__*/React.createElement(PermissionItem, null, "Collect the swap fees that position has earned."), /*#__PURE__*/React.createElement(PermissionItem, null, "Swap the part of those fees needed to match the pool ratio."), /*#__PURE__*/React.createElement(PermissionItem, null, "Add the fees back into the same position."), /*#__PURE__*/React.createElement(PermissionItem, null, "Wait until unclaimed fees are worth more than gas to compound."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Move your range, or add capital beyond what you delegate.")) : agent.categoryId === "lp" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Manage only the liquidity you delegate on ", agent.protocol, "."), /*#__PURE__*/React.createElement(PermissionItem, null, "Move position to a new price range when price drifts outside band."), /*#__PURE__*/React.createElement(PermissionItem, null, "Collect the fees earns and put them back in your positions."), /*#__PURE__*/React.createElement(PermissionItem, null, "Swap between the two tokens only as much as re-ranging needs."), /*#__PURE__*/React.createElement(PermissionItem, null, "Wait out your drift trigger and cooldown before it moves anything."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Add liquidity beyond what you delegate.")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PermissionItem, null, "Minimum delegate capital is 0.0456 $BNB."), /*#__PURE__*/React.createElement(PermissionItem, null, "Choose any pair on Panckeswap v3 with $WBNB leg."), /*#__PURE__*/React.createElement(PermissionItem, null, "Place, settle and refill grid levels inside the price range you set."), /*#__PURE__*/React.createElement(PermissionItem, null, "Profit from Volatility. Capitalizes on small price fluctuations."), /*#__PURE__*/React.createElement(PermissionItem, null, "Close everything and stop at your take-profit or stop-loss."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Withdraw funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Widen your range, raise the budget, or add a pair on its own.")), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info",
      note: "Takes effect immediately, on-chain."
    }, "You can revoke this at any time.")), /*#__PURE__*/React.createElement(Panel, {
      title: "Pricing"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-3xl)/1 var(--font-mono)"
      }
    }, "0%"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-body)",
        color: "var(--text-muted)"
      }
    }, "performance fee")), /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 14
      }
    }, /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info"
    }, "Zero fees this month, include LLM model usage."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info"
    }, "Gas & CMC x402 data is paid by the agent operator."))), /*#__PURE__*/React.createElement(Panel, {
      title: "On-chain identity"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: ((window.__resources&&window.__resources["a_8004_png"])||"../../assets/8004.png"),
      alt: "ERC-8004",
      style: {
        width: 48,
        height: 48
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-body)",
        color: "var(--text-subtle)"
      }
    }, "Standard"), /*#__PURE__*/React.createElement("span", {
      className: "fl-num fl-num--flat",
      style: {
        color: "var(--ink-1)",
        font: "var(--type-body)"
      }
    }, "ERC-8004"))), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm",
      block: true,
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "View registry record")))));
  }
  Object.assign(window, {
    AgentDetailScreen,
    Panel
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/AgentDetailScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/AgenticDetails.jsx
try { (() => {
/* Agentic Wallet public detail pages, imported from the live app
   (web/components/agentic/AgenticPublicScreen.tsx, route /agentic/<wallet>):
   - shared: AgenticPreviewBar, AgenticHero, AgenticStatusLines, AgenticEarningTile, AgenticKeepAlive
   - AgenticScheduleDetail ← ScheduleSummary + ScheduleTabs (readOnly)
   - AgenticDcaDetail      ← DcaTiles + DcaDetail (readOnly) + CMC keep-alive panel under Holdings
   AI Trade lives in AgenticWallet.jsx (AgenticTradeDetail) and uses the shared pieces here. */
(function () {
  const {
    Icon,
    Button,
    StatusBadge,
    mono,
    kicker,
    card,
    Panel,
    Chip,
    MetricRow,
    RunFeed,
    SegmentedToggle
  } = window.TradeKit;
  const AGENTIC_WALLETS = [{
    wallet: "0xb258f9c10c5df49b13495e2abf6ed3286b5dfd93",
    kind: "ai",
    name: "TradFi AI Trade Agent",
    component: "AgenticTradeDetail"
  }, {
    wallet: "0xebebc695eabcf856ac8d86c1e54e9171212be148",
    kind: "schedule",
    name: "TradFi Schedule Agent",
    component: "AgenticScheduleDetail"
  }, {
    wallet: "0x7c3e51a0d94b2f86e1c0a7d35b9e24f61a8c0d72",
    kind: "dca",
    name: "TradFi Auto DCA Agent",
    component: "AgenticDcaDetail"
  }];
  const walletOf = kind => AGENTIC_WALLETS.find(w => w.kind === kind).wallet;
  const body = {
    font: "var(--weight-regular) var(--text-sm)/1.55 var(--font-sans)",
    color: "var(--text-muted)",
    margin: 0,
    textWrap: "pretty",
    maxWidth: "78ch"
  };
  const label = {
    font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
    color: "var(--ink-1)"
  };
  const budgetCard = {
    margin: "2px 0 24px",
    padding: "20px 24px",
    border: "1px solid var(--border-card)",
    borderTop: "2px solid var(--cat-yield)",
    borderRadius: "var(--radius-md)",
    background: "var(--surface-card)",
    display: "grid",
    gap: 14
  };
  const facts = {
    display: "flex",
    flexWrap: "wrap",
    gap: 16,
    font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-sans)",
    color: "var(--text-subtle)"
  };
  const b = {
    color: "var(--ink-1)",
    fontFamily: "var(--font-mono)",
    fontWeight: 600
  };

  /* ───────────── shared ───────────── */

  const STATE_OPTIONS = [{
    value: "none",
    label: "Running"
  }, {
    value: "hold",
    label: "Held"
  }, {
    value: "unreachable",
    label: "Unreachable"
  }, {
    value: "signedOut",
    label: "Ended"
  }];
  const MESSAGES = {
    none: null,
    hold: ["Settings hold: daily limit lowered.", "1 order is held for review."],
    signedOut: ["Ended: you signed 4lpha out in the Binance App."],
    unreachable: ["The Binance connection is unreachable; the figures below are the last verified ones."]
  };

  /** Back to Account + preview-only controls (agent state, earn add-on). Not part of the live page. */
  function AgenticPreviewBar({
    go,
    msg,
    setMsg,
    earn,
    setEarn
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: () => go && go("/my")
    }, "Account"), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: mono
    }, "PREVIEW STATE"), /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: msg,
      onChange: setMsg,
      options: STATE_OPTIONS
    }), setEarn ? /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: earn ? "on" : "off",
      onChange: v => setEarn(v === "on"),
      options: [{
        value: "on",
        label: "Earn on"
      }, {
        value: "off",
        label: "Earn off"
      }]
    }) : null));
  }
  function AgenticHero({
    name,
    wallet,
    msg = "none",
    session = "Session · 6d 19h",
    identity = "ERC-8004 registration pending",
    extra
  }) {
    const ended = msg === "signedOut";
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 24,
        flexWrap: "wrap",
        margin: "16px 0 22px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 16,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-card__glyph",
      style: {
        width: 44,
        height: 44,
        color: "var(--cat-yield)",
        borderColor: "var(--cat-yield)",
        background: "color-mix(in oklab, var(--cat-yield) 12%, transparent)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "yield",
      size: 22
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 9,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        rowGap: 8,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)",
        lineHeight: 1.15,
        margin: 0
      }
    }, name), /*#__PURE__*/React.createElement(StatusBadge, {
      status: ended ? "danger" : msg === "hold" ? "paused" : "live",
      pill: true,
      label: ended ? "Ended" : msg === "hold" ? "Held" : undefined
    }), ended ? null : /*#__PURE__*/React.createElement(Chip, null, session)), /*#__PURE__*/React.createElement("span", {
      style: {
        ...kicker,
        letterSpacing: "0.08em",
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
        overflowWrap: "anywhere"
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: ((window.__resources&&window.__resources["a_protocols_agentic_wallet_png"])||"../../assets/protocols/agentic-wallet.png"),
      alt: "Agentic Wallet",
      style: {
        height: 14,
        width: "auto"
      }
    }), /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com/address/" + wallet,
      target: "_blank",
      rel: "noreferrer",
      style: {
        color: "inherit",
        textDecoration: "underline",
        textTransform: "none",
        letterSpacing: "normal"
      }
    }, wallet), extra ? /*#__PURE__*/React.createElement("span", {
      style: {
        textTransform: "none",
        letterSpacing: "normal"
      }
    }, extra) : null, identity ? /*#__PURE__*/React.createElement("span", {
      role: "status",
      style: {
        textTransform: "none",
        letterSpacing: "normal"
      }
    }, identity) : null))), /*#__PURE__*/React.createElement("span", {
      role: "note",
      title: "No owner actions after hire",
      "aria-label": "Read-only: no owner actions after hire",
      className: "fl-btn fl-btn--secondary",
      style: {
        opacity: 0.4,
        cursor: "default",
        display: "inline-flex",
        alignItems: "center",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "eye",
      size: 15
    }), "Read-only"));
  }
  function AgenticStatusLines({
    msg,
    extra = []
  }) {
    const lines = (MESSAGES[msg] || []).concat(extra);
    if (!lines.length) return null;
    return /*#__PURE__*/React.createElement("div", {
      role: "status",
      style: {
        display: "grid",
        gap: 6,
        padding: "10px 12px",
        margin: "-10px 0 16px",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)"
      }
    }, lines.map(l => /*#__PURE__*/React.createElement("p", {
      key: l,
      style: {
        margin: 0,
        font: "var(--weight-regular) var(--text-xs)/1.5 var(--font-mono)",
        color: "var(--text-muted)"
      }
    }, l)));
  }

  /** AGENTIC-EARN 3.15: idle USDT supplied to Venus / Aave v3 while the strategy waits. */
  function AgenticEarningTile({
    venus = 60,
    aave = 0,
    last = {
      amount: 60,
      to: "Venus",
      apy: "3.45",
      other: "Aave v3",
      otherApy: "3.05"
    },
    held = false,
    withdrawing = false
  }) {
    const total = venus + aave;
    return /*#__PURE__*/React.createElement("section", {
      "aria-label": "Earning",
      style: budgetCard
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 20
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Earning on idle USDT"), /*#__PURE__*/React.createElement("p", {
      style: {
        ...body,
        margin: "8px 0 0",
        color: "var(--text-subtle)",
        maxWidth: "68ch"
      }
    }, "USDT this agent has supplied to Venus or Aave v3 while it waits; it withdraws it when the strategy needs cash and before 4lpha signs out.")), /*#__PURE__*/React.createElement("strong", {
      style: {
        color: "var(--cat-yield)",
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        whiteSpace: "nowrap"
      }
    }, total, " USDT")), /*#__PURE__*/React.createElement("div", {
      style: {
        ...facts,
        fontSize: "var(--text-sm)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Venus ", /*#__PURE__*/React.createElement("b", {
      style: b
    }, venus, " USDT")), /*#__PURE__*/React.createElement("span", null, "Aave v3 ", /*#__PURE__*/React.createElement("b", {
      style: b
    }, aave, " USDT")), last ? /*#__PURE__*/React.createElement("span", null, "Last supply ", /*#__PURE__*/React.createElement("b", {
      style: b
    }, last.amount, " USDT to ", last.to), " at ", last.apy, " % (other: ", last.other, " ", last.otherApy, " %)") : /*#__PURE__*/React.createElement("span", null, "Last supply ", /*#__PURE__*/React.createElement("b", {
      style: b
    }, "none yet"))), held ? /*#__PURE__*/React.createElement("p", {
      role: "status",
      style: {
        ...body,
        color: "var(--ink-1)"
      }
    }, "Held for review: a withdrawal did not confirm. The agent does nothing else with this wallet until it is resolved.") : null, withdrawing ? /*#__PURE__*/React.createElement("p", {
      role: "status",
      style: {
        ...body,
        color: "var(--ink-1)"
      }
    }, "Withdrawing everything before 4lpha signs out.") : null, /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", {
      style: {
        cursor: "pointer",
        ...label
      }
    }, "If you sign 4lpha out while USDT is supplied"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8,
        marginTop: 10
      }
    }, /*#__PURE__*/React.createElement("p", {
      style: body
    }, "4lpha can no longer withdraw it. Withdraw it yourself with the Binance Agentic Wallet CLI (signing in ends this agent):"), /*#__PURE__*/React.createElement("code", {
      style: {
        ...mono,
        letterSpacing: 0,
        color: "var(--ink-1)",
        padding: "6px 8px",
        border: "1px solid var(--line-1)",
        borderRadius: 4,
        overflowWrap: "anywhere",
        justifySelf: "start"
      }
    }, "agentic-wallet earn withdraw --protocol venus --asset USDT --all"))));
  }

  /* ───────────── Earn tab (AGENTIC-EARN 3.15) ───────────── */

  const LOGO = {
    usdt: ((window.__resources&&window.__resources["a_protocols_usdt_png"])||"../../assets/protocols/usdt.png"),
    venus: ((window.__resources&&window.__resources["a_protocols_venus_png"])||"../../assets/protocols/venus.png"),
    aave: ((window.__resources&&window.__resources["a_protocols_aave_png"])||"../../assets/protocols/aave.png")
  };
  const EARN_COLOR = {
    venus: "oklch(0.80 0.14 85)",
    aave: "oklch(0.72 0.12 300)",
    liquid: "var(--raised-3)"
  };
  const EARN_ACTIVITY = [{
    t: "Oct 06 · 19:19",
    action: "Withdraw",
    p: "venus",
    amount: 5,
    apy: "3.45",
    why: "Cash for cycle 2 buy",
    tx: "0x8a31…e0c4"
  }, {
    t: "Oct 06 · 15:31",
    action: "Withdraw",
    p: "venus",
    amount: 5,
    apy: "3.45",
    why: "Cash for cycle 1 buy",
    tx: "0x1f07…b2a9"
  }, {
    t: "Oct 06 · 15:30",
    action: "Supply",
    p: "venus",
    amount: 70,
    apy: "3.45",
    why: "Best rate (Aave v3 3.05%)",
    tx: "0xc4d2…9f13"
  }];
  const f2e = n => n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  function Logo({
    src,
    size = 24
  }) {
    return /*#__PURE__*/React.createElement("img", {
      src: src,
      alt: "",
      style: {
        width: size,
        height: size,
        borderRadius: 999,
        flex: "0 0 auto",
        background: "var(--raised-3)",
        display: "block"
      }
    });
  }
  function EarnStat({
    label: l,
    value,
    note,
    tone
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8,
        alignContent: "start",
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, l), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-xl)/1 var(--font-mono)",
        color: tone === "profit" ? "var(--profit)" : "var(--ink-1)"
      }
    }, value), note ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, note) : null);
  }
  function AgenticEarnTab({
    venus = 60,
    aave = 0,
    liquid = 30,
    apy = {
      venus: 3.45,
      aave: 3.05
    },
    activity = EARN_ACTIVITY,
    held = false,
    withdrawing = false
  }) {
    const supplied = venus + aave,
      wallet = supplied + liquid;
    const active = venus >= aave ? "venus" : "aave";
    const daily = (venus * apy.venus + aave * apy.aave) / 100 / 365;
    const best = apy.venus >= apy.aave ? "venus" : "aave";
    const products = [{
      key: "venus",
      name: "Venus",
      supplied: venus,
      apy: apy.venus
    }, {
      key: "aave",
      name: "Aave v3",
      supplied: aave,
      apy: apy.aave
    }];
    const segs = [{
      key: "venus",
      name: "Venus",
      v: venus,
      logo: LOGO.venus
    }, {
      key: "aave",
      name: "Aave v3",
      v: aave,
      logo: LOGO.aave
    }, {
      key: "liquid",
      name: "Kept in wallet",
      v: liquid,
      logo: LOGO.usdt
    }];
    const pct = v => wallet ? v / wallet * 100 : 0;
    const AC = "104px minmax(0,1fr) minmax(0,1fr) minmax(0,0.8fr) minmax(0,0.7fr) minmax(0,1.3fr) 72px";
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 16
      }
    }, held || withdrawing ? /*#__PURE__*/React.createElement("div", {
      role: "status",
      style: {
        padding: "10px 12px",
        border: "1px solid var(--warn)",
        borderRadius: "var(--radius-sm)",
        font: "var(--weight-regular) var(--text-xs)/1.5 var(--font-mono)",
        color: "var(--warn)"
      }
    }, held ? "Held for review: a withdrawal did not confirm. The agent does nothing else with this wallet until it is resolved." : "Withdrawing everything before 4lpha signs out.") : null, /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        padding: "22px 24px",
        display: "grid",
        gap: 22
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1.3fr) repeat(3, minmax(0,1fr))",
        gap: 24,
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 14,
        alignItems: "center",
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement(Logo, {
      src: LOGO.usdt,
      size: 40
    }), /*#__PURE__*/React.createElement(EarnStat, {
      label: "Earning on idle USDT",
      value: f2e(supplied) + " USDT",
      note: "Supplied from " + f2e(wallet) + " USDT in the Agentic Wallet"
    })), /*#__PURE__*/React.createElement(EarnStat, {
      label: "Earning now",
      value: apy[active].toFixed(2) + "% APY",
      note: "On " + (active === "venus" ? "Venus" : "Aave v3")
    }), /*#__PURE__*/React.createElement(EarnStat, {
      label: "Est. per day",
      value: "+" + daily.toFixed(4) + " USDT",
      tone: "profit",
      note: "At current rates, before gas"
    }), /*#__PURE__*/React.createElement(EarnStat, {
      label: "Kept liquid",
      value: f2e(liquid) + " USDT",
      note: "Ready for the next buys"
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        height: 12,
        borderRadius: 999,
        overflow: "hidden",
        gap: 2,
        background: "var(--surface-sunken)"
      }
    }, segs.filter(s => s.v > 0).map(s => /*#__PURE__*/React.createElement("i", {
      key: s.key,
      title: s.name + " " + s.v + " USDT",
      style: {
        width: pct(s.v) + "%",
        background: EARN_COLOR[s.key]
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 22,
        flexWrap: "wrap"
      }
    }, segs.map(s => /*#__PURE__*/React.createElement("span", {
      key: s.key,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        ...label,
        opacity: s.v > 0 ? 1 : 0.5
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 999,
        background: EARN_COLOR[s.key],
        border: s.key === "liquid" ? "1px solid var(--line-3)" : "none"
      }
    }), /*#__PURE__*/React.createElement(Logo, {
      src: s.logo,
      size: 18
    }), s.name, /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: "var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, f2e(s.v), " USDT \xB7 ", pct(s.v).toFixed(0), "%")))))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0,1fr))",
        gap: 16
      }
    }, products.map(p => {
      const on = p.supplied > 0;
      return /*#__PURE__*/React.createElement("section", {
        key: p.key,
        style: {
          ...card,
          padding: "18px 20px",
          display: "grid",
          gap: 16,
          ...(on ? {
            borderColor: EARN_COLOR[p.key]
          } : {})
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          alignItems: "center",
          gap: 12
        }
      }, /*#__PURE__*/React.createElement(Logo, {
        src: LOGO[p.key],
        size: 32
      }), /*#__PURE__*/React.createElement("span", {
        style: {
          display: "grid",
          gap: 5
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-semibold) var(--text-base)/1 var(--font-sans)",
          color: "var(--ink-1)"
        }
      }, p.name), /*#__PURE__*/React.createElement("span", {
        style: {
          display: "flex",
          alignItems: "center",
          gap: 6,
          ...mono
        }
      }, /*#__PURE__*/React.createElement(Logo, {
        src: LOGO.usdt,
        size: 12
      }), "USDT SUPPLY MARKET")), /*#__PURE__*/React.createElement("span", {
        style: {
          marginLeft: "auto",
          display: "flex",
          gap: 6
        }
      }, p.key === best ? /*#__PURE__*/React.createElement("span", {
        style: {
          ...mono,
          padding: "4px 8px",
          borderRadius: 999,
          border: "1px solid var(--profit)",
          color: "var(--profit)"
        }
      }, "BEST RATE") : null, /*#__PURE__*/React.createElement("span", {
        style: {
          ...mono,
          padding: "4px 8px",
          borderRadius: 999,
          border: "1px solid var(--line-2)",
          color: on ? "var(--ink-1)" : "var(--text-subtle)"
        }
      }, on ? "SUPPLYING" : "STANDBY"))), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0,1fr))",
          gap: 16,
          paddingTop: 14,
          borderTop: "1px solid var(--line-1)"
        }
      }, /*#__PURE__*/React.createElement(EarnStat, {
        label: "Supply APY",
        value: p.apy.toFixed(2) + "%"
      }), /*#__PURE__*/React.createElement(EarnStat, {
        label: "Supplied",
        value: f2e(p.supplied),
        note: "USDT"
      }), /*#__PURE__*/React.createElement(EarnStat, {
        label: "Share",
        value: (supplied ? p.supplied / supplied * 100 : 0).toFixed(0) + "%",
        note: "of supplied USDT"
      })));
    })), /*#__PURE__*/React.createElement(Panel, {
      title: "Earn activity",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: AC,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Action"), /*#__PURE__*/React.createElement("span", null, "Protocol"), /*#__PURE__*/React.createElement("span", null, "Time"), /*#__PURE__*/React.createElement("span", null, "Amount"), /*#__PURE__*/React.createElement("span", null, "APY"), /*#__PURE__*/React.createElement("span", null, "Reason"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Tx")), activity.map(r => /*#__PURE__*/React.createElement("div", {
      key: r.tx,
      className: "fl-row",
      style: {
        gridTemplateColumns: AC,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        ...label,
        color: r.action === "Supply" ? "var(--profit)" : "var(--ink-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 20,
        height: 20,
        borderRadius: 999,
        display: "grid",
        placeItems: "center",
        border: "1px solid currentColor",
        font: "var(--weight-semibold) 11px/1 var(--font-sans)"
      }
    }, r.action === "Supply" ? "↑" : "↓"), r.action), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        ...label
      }
    }, /*#__PURE__*/React.createElement(Logo, {
      src: LOGO[r.p],
      size: 20
    }), r.p === "venus" ? "Venus" : "Aave v3"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, r.t), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 6,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, /*#__PURE__*/React.createElement(Logo, {
      src: LOGO.usdt,
      size: 14
    }), r.amount, " USDT"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-mono)",
        color: "var(--text-muted)"
      }
    }, r.apy, "%"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, r.why), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx"))))), /*#__PURE__*/React.createElement("details", {
      style: {
        ...card,
        padding: "14px 18px"
      }
    }, /*#__PURE__*/React.createElement("summary", {
      style: {
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 10,
        ...label
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "key",
      size: 14
    }), "If you sign 4lpha out while USDT is supplied"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10,
        marginTop: 12
      }
    }, /*#__PURE__*/React.createElement("p", {
      style: body
    }, "4lpha withdraws everything before it signs out. If you sign it out first, 4lpha can no longer withdraw. Withdraw it yourself with the Binance Agentic Wallet CLI (signing in ends this agent):"), /*#__PURE__*/React.createElement("code", {
      style: {
        ...mono,
        letterSpacing: 0,
        color: "var(--ink-1)",
        padding: "8px 10px",
        border: "1px solid var(--line-1)",
        borderRadius: 4,
        background: "var(--surface-sunken)",
        overflowWrap: "anywhere",
        justifySelf: "start"
      }
    }, "agentic-wallet earn withdraw --protocol venus --asset USDT --all"))));
  }

  /** CMC keep-alive (x402), shown under the DCA Holdings tab. */
  function AgenticKeepAlive() {
    return /*#__PURE__*/React.createElement("section", {
      style: budgetCard
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 20
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "CMC keep-alive (x402)"), /*#__PURE__*/React.createElement("p", {
      style: {
        ...body,
        margin: "8px 0 0",
        color: "var(--text-subtle)",
        maxWidth: "68ch"
      }
    }, "Paid from a fixed USDT budget. After 12 hours without an order the agent makes one 0.01 USDT data call, only to keep the Binance session active. The agent never trades on that data.")), /*#__PURE__*/React.createElement("strong", {
      style: {
        color: "var(--cat-yield)",
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        textTransform: "uppercase",
        letterSpacing: "0.08em"
      }
    }, "Ready")), /*#__PURE__*/React.createElement("div", {
      style: {
        ...facts,
        fontSize: "var(--text-sm)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Remaining ", /*#__PURE__*/React.createElement("b", {
      style: b
    }, "1.97 USDT")), /*#__PURE__*/React.createElement("span", null, "Settled ", /*#__PURE__*/React.createElement("b", {
      style: b
    }, "0.03 USDT")), /*#__PURE__*/React.createElement("span", null, "Total ", /*#__PURE__*/React.createElement("b", {
      style: b
    }, "2 USDT")), /*#__PURE__*/React.createElement("span", null, "Last paid ", /*#__PURE__*/React.createElement("b", {
      style: b
    }, "06/10/2026, 07:14:02"))));
  }
  function useCountdown(startSec) {
    const [left, setLeft] = React.useState(startSec);
    React.useEffect(() => {
      const t = setInterval(() => setLeft(s => s > 0 ? s - 1 : startSec), 1000);
      return () => clearInterval(t);
    }, []);
    const h = Math.floor(left / 3600),
      m = Math.floor(left % 3600 / 60),
      s = left % 60;
    return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  }

  /* ───────────── Schedule buy ───────────── */

  const S_TOKEN = "NVDAB";
  const S_LOGO = window.__resources && window.__resources.pBstocks || ((window.__resources&&window.__resources["a_protocols_bstocks_png"])||"../../assets/protocols/bstocks.png");
  const S_COLS = "68px minmax(0,1.15fr) minmax(0,1.15fr) minmax(0,1.05fr) minmax(0,1fr) 92px";
  const S_CFG = {
    spent: 10,
    budget: 100,
    perBuy: 5,
    every: "4 HOURS",
    done: 2,
    planned: 20
  };
  const S_BUYS = [{
    cycle: 2,
    id: "0x02Fc…7436",
    when: "Oct 06 · 19:20",
    age: "56m",
    tokens: "0.020676",
    spent: "5 USDT",
    price: "241.83"
  }, {
    cycle: 1,
    id: "0x02Fc…7436",
    when: "Oct 06 · 15:32",
    age: "4h 44m",
    tokens: "0.020782",
    spent: "5 USDT",
    price: "240.6"
  }];
  const S_PRICE = [240.1, 240.6, 240.9, 240.4, 240.2, 240.8, 241.3, 241.6, 241.83, 241.4, 241.1, 241.5, 241.9, 241.66];
  const S_RUNS = [{
    id: "as-0412",
    tone: "ok",
    label: "Buy execution committed",
    counts: "Cycle 2 of 20 · 1 buy committed",
    time: "56 minutes ago",
    meta: "06 Oct 2026, 19:20:04 · Run as-0412",
    raw: "entered;cycle=2",
    events: [{
      stage: "earn",
      t: "0.6",
      code: "withdrawn",
      reason: "5 USDT withdrawn from Venus for this cycle."
    }, {
      stage: "schedule gate",
      t: "0.9",
      code: "cycle due",
      reason: "Cycle 2 of 20 · market open · NAV premium +0.21% inside the 1.5% limit."
    }, {
      stage: "buy",
      t: "3.4",
      code: "committed",
      token: S_TOKEN,
      reason: "5 USDT filled for 0.020676 " + S_TOKEN + " through the Binance Agentic Wallet."
    }]
  }, {
    id: "as-0411",
    tone: "ok",
    label: "CMC data paid",
    counts: "x402 · 0.01 USDT settled · session kept active",
    time: "3 hours ago",
    meta: "06 Oct 2026, 17:02:11 · Run as-0411",
    raw: "cmc-settled;cost=0.01",
    events: [{
      stage: "cmc x402",
      t: "0.8",
      code: "settled",
      reason: "Paid from the fixed data budget; the paid call also keeps the Binance session active."
    }]
  }, {
    id: "as-0410",
    tone: "ok",
    label: "Buy execution committed",
    counts: "Cycle 1 of 20 · 1 buy committed",
    time: "4 hours ago",
    meta: "06 Oct 2026, 15:32:02 · Run as-0410",
    raw: "entered;cycle=1",
    events: [{
      stage: "buy",
      t: "3.1",
      code: "committed",
      token: S_TOKEN,
      reason: "5 USDT filled for 0.020782 " + S_TOKEN + "."
    }]
  }];
  function SToken({
    small
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: S_LOGO,
      alt: "",
      style: {
        width: 26,
        height: 26,
        borderRadius: 999,
        flex: "0 0 auto",
        background: "var(--raised-3)"
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, S_TOKEN, " / USDT"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, small)));
  }
  function ScheduleProgress({
    ended
  }) {
    const next = useCountdown(3 * 3600 + 2 * 60 + 45);
    const c = S_CFG;
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        display: "grid",
        gridTemplateColumns: "minmax(0,1.9fr) minmax(240px,0.9fr)",
        marginBottom: 18
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 1,
        gridRow: 1,
        padding: "20px 24px 16px",
        display: "grid",
        gap: 16,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-3xl)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, c.spent), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-lg)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "/ ", c.budget, " USDT spent"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        marginLeft: "auto"
      }
    }, c.perBuy, " USDT PER BUY \xB7 ", c.every, " \xB7 UNTIL BUDGET IS SPENT")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 3,
        height: 10
      }
    }, Array.from({
      length: c.planned
    }, (_, i) => /*#__PURE__*/React.createElement("i", {
      key: i,
      style: {
        flex: 1,
        borderRadius: 2,
        background: i < c.done ? "var(--brand)" : "var(--raised-3)"
      }
    }))), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, c.done, " OF ", c.planned, " BUYS DONE"))), /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 1,
        gridRow: 2,
        padding: "14px 24px 18px",
        borderTop: "1px solid var(--line-1)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: mono
    }, "SCHEDULE BUY \xB7 ", S_TOKEN), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, "REMAINING ", c.budget - c.spent, " USDT")), /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 2,
        gridRow: 1,
        borderLeft: "1px solid var(--line-1)",
        background: "var(--surface-sunken)",
        padding: "20px 24px 16px",
        display: "grid",
        gap: 8,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Next buy"), /*#__PURE__*/React.createElement("strong", {
      style: {
        font: "var(--weight-semibold) var(--text-xl)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, ended ? "—" : "in " + next)), /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 2,
        gridRow: 2,
        borderLeft: "1px solid var(--line-1)",
        borderTop: "1px solid var(--line-1)",
        background: "var(--surface-sunken)",
        padding: "14px 24px 18px",
        display: "grid",
        gap: 7,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Execution model"), /*#__PURE__*/React.createElement("strong", {
      style: {
        font: "var(--weight-medium) var(--text-lg)/1.2 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "TradFi \xB7 Schedule Buy")));
  }
  function SchedulePriceChart() {
    const {
      PositionChart
    } = window.TradeKit;
    return /*#__PURE__*/React.createElement(Panel, {
      title: S_TOKEN + " / USDT venue price",
      right: /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, "241.66 USDT"),
      style: {
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "14px 16px 12px"
      }
    }, PositionChart ? /*#__PURE__*/React.createElement(PositionChart, {
      curve: S_PRICE,
      marks: [{
        i: 1,
        kind: "entry"
      }, {
        i: 8,
        kind: "entry"
      }],
      stop: 0,
      min: 239.5,
      max: 242.5
    }) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginTop: 8,
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "15:32 \xB7 BUY"), /*#__PURE__*/React.createElement("span", null, "19:20 \xB7 BUY"), /*#__PURE__*/React.createElement("span", null, "NOW")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 18,
        flexWrap: "wrap",
        marginTop: 12,
        paddingTop: 10,
        borderTop: "1px solid var(--line-1)",
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "AVERAGE PRICE PAID 241.21 USDT"), /*#__PURE__*/React.createElement("span", null, "NAV PREMIUM +0.21%"), /*#__PURE__*/React.createElement("span", null, "PREMIUM LIMIT 1.5%"), /*#__PURE__*/React.createElement("span", null, "MARKET HOURS ONLY"))));
  }
  function ScheduleBuys() {
    return /*#__PURE__*/React.createElement(Panel, {
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 14
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: S_COLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Cycle"), /*#__PURE__*/React.createElement("span", null, "Token"), /*#__PURE__*/React.createElement("span", null, "Time"), /*#__PURE__*/React.createElement("span", null, "Size"), /*#__PURE__*/React.createElement("span", null, "Fill price"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Tx")), S_BUYS.map(p => /*#__PURE__*/React.createElement("div", {
      key: p.cycle,
      className: "fl-row",
      style: {
        gridTemplateColumns: S_COLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.cycle, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, "/ ", S_CFG.planned)), /*#__PURE__*/React.createElement(SToken, {
      small: p.id
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: label
    }, p.when), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, p.age, " AGO")), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.tokens, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, S_TOKEN)), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, p.spent)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.price, " USDT"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx")))));
  }
  function AgenticScheduleDetail({
    go,
    wallet = walletOf("schedule")
  }) {
    const [msg, setMsg] = React.useState("none");
    const [earn, setEarn] = React.useState(true);
    const [tab, setTab] = React.useState("Buys");
    const [showChart, setShowChart] = React.useState(false);
    const ended = msg === "signedOut";
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(AgenticPreviewBar, {
      go: go,
      msg: msg,
      setMsg: setMsg,
      earn: earn,
      setEarn: setEarn
    }), /*#__PURE__*/React.createElement(AgenticHero, {
      name: "TradFi Schedule Agent",
      wallet: wallet,
      msg: msg
    }), /*#__PURE__*/React.createElement(AgenticStatusLines, {
      msg: msg,
      extra: ended ? ["The agent is idle and makes no calls. Your " + S_TOKEN + " and any leftover USDT stay in your Agentic Wallet; sell them in the Binance App."] : []
    }), /*#__PURE__*/React.createElement(ScheduleProgress, {
      ended: ended
    }), /*#__PURE__*/React.createElement(MetricRow, {
      items: [{
        label: "Delegated",
        value: "100 USDT"
      }, {
        label: "Holdings",
        value: "0.041457 " + S_TOKEN,
        note: "≈ 10.02 USDT"
      }, {
        label: "PnL since hire",
        value: "+0.02 USDT",
        tone: "profit",
        note: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "var(--profit)"
          }
        }, "+0.01%")
      }, {
        label: "Average price",
        value: "241.21 USDT"
      }, {
        label: "Market price",
        value: "241.66 USDT"
      }]
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: earn || tab !== "Earn" ? tab : "Buys",
      onChange: setTab,
      options: earn ? ["Buys", "Run log", "Earn"] : ["Buys", "Run log"]
    })), tab === "Earn" && earn ? /*#__PURE__*/React.createElement(AgenticEarnTab, {
      withdrawing: ended
    }) : tab === "Buys" || tab === "Earn" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        marginBottom: 12
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: showChart ? "secondary" : "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "yield",
        size: 14
      }),
      onClick: () => setShowChart(!showChart)
    }, showChart ? "Hide chart" : "Show chart")), showChart ? /*#__PURE__*/React.createElement(SchedulePriceChart, null) : null, /*#__PURE__*/React.createElement(ScheduleBuys, null)) : /*#__PURE__*/React.createElement(Panel, {
      title: "Run log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement(RunFeed, {
      runs: S_RUNS,
      filters: ["All cycles", "Succeeded", "Postponed", "Buys"]
    })));
  }

  /* ───────────── Auto DCA ───────────── */

  const DCA_NOTES = {
    none: [],
    hold: ["1 order(s) are held for review; the agent places nothing new until an operator resolves them."],
    unreachable: [],
    signedOut: ["Ended: you signed 4lpha out in the Binance App. 4lpha places no more orders; your holdings stay in your Agentic Wallet."]
  };
  function Donut({
    share,
    centerLabel,
    centerValue,
    stockColor,
    usdtColor
  }) {
    const r = 38,
      c = 2 * Math.PI * r,
      len = Math.max(0, Math.min(1, share)) * c;
    return /*#__PURE__*/React.createElement("svg", {
      width: "96",
      height: "96",
      viewBox: "0 0 96 96",
      role: "img",
      "aria-label": centerLabel + " " + centerValue
    }, /*#__PURE__*/React.createElement("circle", {
      cx: "48",
      cy: "48",
      r: r,
      fill: "none",
      stroke: usdtColor,
      strokeWidth: "8"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "48",
      cy: "48",
      r: r,
      fill: "none",
      stroke: stockColor,
      strokeWidth: "8",
      strokeDasharray: `${len} ${c - len}`,
      transform: "rotate(-90 48 48)"
    }), /*#__PURE__*/React.createElement("text", {
      x: "48",
      y: "44",
      textAnchor: "middle",
      style: {
        font: "var(--weight-regular) 10px/1 var(--font-sans)",
        fill: "var(--text-subtle)"
      }
    }, centerLabel), /*#__PURE__*/React.createElement("text", {
      x: "48",
      y: "60",
      textAnchor: "middle",
      style: {
        font: "var(--weight-medium) 12px/1 var(--font-mono)",
        fill: "var(--ink-1)"
      }
    }, centerValue));
  }
  function DcaHoldings() {
    const P = window.DcaParts;
    const stockValue = P.QTY * P.PRICE_NOW,
      usdtValue = 612.48;
    const share = stockValue / (stockValue + usdtValue);
    const STOCK = "var(--cat-yield)",
      USDT = "var(--brand)";
    const pct = s => (s * 100).toFixed(2) + "%";
    const bigger = share >= 0.5 ? {
      l: P.TOKEN,
      s: share
    } : {
      l: "USDT",
      s: 1 - share
    };
    const stat = (lbl, val, note) => /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, lbl), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, val), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, note));
    const usdtMark = /*#__PURE__*/React.createElement("span", {
      style: {
        width: 28,
        height: 28,
        borderRadius: 999,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "var(--raised-3)",
        font: "var(--weight-semibold) 13px/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "\u20AE");
    const legend = (color, lbl, s) => /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        ...label
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 999,
        background: color
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        minWidth: 56
      }
    }, lbl), /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: "var(--font-mono)"
      }
    }, pct(s)));
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Holdings",
      style: {
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "18px 22px",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr) auto auto",
        gap: 28,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: P.TOKEN_LOGO,
      alt: "",
      style: {
        width: 28,
        height: 28,
        borderRadius: 999,
        background: "var(--raised-3)"
      }
    }), stat(P.TOKEN + " holdings", P.f6(P.QTY) + " " + P.TOKEN, "≈ " + P.f2(stockValue) + " USDT · in your Agentic Wallet")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        minWidth: 0
      }
    }, usdtMark, stat("USDT holdings", P.f2(usdtValue) + " USDT", "in your Agentic Wallet")), /*#__PURE__*/React.createElement(Donut, {
      share: share,
      centerLabel: bigger.l,
      centerValue: pct(bigger.s),
      stockColor: STOCK,
      usdtColor: USDT
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12
      }
    }, legend(STOCK, P.TOKEN, share), legend(USDT, "USDT", 1 - share))));
  }
  function AgenticDcaDetail({
    go,
    wallet = walletOf("dca")
  }) {
    const P = window.DcaParts;
    const [msg, setMsg] = React.useState("none");
    const [earn, setEarn] = React.useState(false);
    const [tab, setTab] = React.useState("Orders");
    const [showChart, setShowChart] = React.useState(false);
    const ended = msg === "signedOut";
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(AgenticPreviewBar, {
      go: go,
      msg: msg,
      setMsg: setMsg,
      earn: earn,
      setEarn: setEarn
    }), /*#__PURE__*/React.createElement(AgenticHero, {
      name: "TradFi Auto DCA Agent",
      wallet: wallet,
      msg: msg,
      extra: "Auto DCA · " + P.TOKEN
    }), /*#__PURE__*/React.createElement(AgenticStatusLines, {
      msg: msg,
      extra: DCA_NOTES[msg]
    }), /*#__PURE__*/React.createElement(MetricRow, {
      items: [{
        label: "Delegated",
        value: "900 USDT"
      }, {
        label: "Execution model",
        value: "TradFi · Auto DCA"
      }, {
        label: "PnL since hire",
        value: "+11.85 USDT",
        tone: "profit",
        note: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "var(--profit)"
          }
        }, "+1.32%")
      }, {
        label: "Average price",
        value: P.f2(P.SPENT / P.QTY) + " USDT",
        note: P.f6(P.QTY) + " " + P.TOKEN
      }, {
        label: "Market price",
        value: P.f2(P.PRICE_NOW) + " USDT"
      }]
    }), /*#__PURE__*/React.createElement(P.CurrentRound, {
      onOpen: () => setTab("Ongoing")
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        marginBottom: 16,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tab,
      onChange: setTab,
      options: ["Orders", "Ongoing", "Rounds", "Order history", "Holdings", "Run log"].concat(earn ? ["Earn"] : [])
    }), tab !== "Run log" && tab !== "Earn" ? /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: showChart ? "secondary" : "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "yield",
        size: 14
      }),
      onClick: () => setShowChart(!showChart)
    }, showChart ? "Hide chart" : "Show chart")) : null), tab !== "Run log" && tab !== "Earn" && showChart ? /*#__PURE__*/React.createElement(P.LadderChart, null) : null, tab === "Earn" && earn ? /*#__PURE__*/React.createElement(AgenticEarnTab, {
      venus: 0,
      aave: 180,
      liquid: 432.48,
      activity: [{
        t: "Oct 06 · 11:02",
        action: "Supply",
        p: "aave",
        amount: 180,
        apy: "3.62",
        why: "Best rate (Venus 3.41%)",
        tx: "0x6b0e…3d71"
      }, {
        t: "Oct 06 · 11:01",
        action: "Withdraw",
        p: "venus",
        amount: 200,
        apy: "3.41",
        why: "Cash for DCA order #2",
        tx: "0x09ac…f5e2"
      }],
      apy: {
        venus: 3.41,
        aave: 3.62
      },
      withdrawing: ended
    }) : null, tab === "Orders" ? /*#__PURE__*/React.createElement(P.OrdersTable, null) : null, tab === "Ongoing" ? /*#__PURE__*/React.createElement(P.OngoingOrders, null) : null, tab === "Rounds" ? /*#__PURE__*/React.createElement(P.RoundHistory, null) : null, tab === "Order history" ? /*#__PURE__*/React.createElement(P.OrderHistory, null) : null, tab === "Holdings" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(DcaHoldings, null), /*#__PURE__*/React.createElement(AgenticKeepAlive, null)) : null, tab === "Run log" ? /*#__PURE__*/React.createElement(Panel, {
      title: "Run log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement(RunFeed, {
      runs: P.RUNS,
      filters: ["All cycles", "Succeeded", "Buys", "Sells"]
    })) : null);
  }
  Object.assign(window, {
    AGENTIC_WALLETS,
    AgenticPreviewBar,
    AgenticHero,
    AgenticStatusLines,
    AgenticEarningTile,
    AgenticEarnTab,
    AgenticKeepAlive,
    AgenticScheduleDetail,
    AgenticDcaDetail
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/AgenticDetails.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/AgenticWallet.jsx
try { (() => {
/* Binance Agentic Wallet surfaces, imported from the 4lpha-wt-agentic repo:
   - AgenticTradeDetail   ← web/components/agentic/AgenticPublicScreen.tsx   (route /agentic/<wallet>)
   - AgenticCustody       ← DeployAgentScreen.tsx "Wallet custody" + deploy/HireAgenticTradeDeploy.tsx
   - ObserveAgenticWallet ← MyAgentsScreen.tsx "Observe an Agentic Wallet" (Account) */
(function () {
  const {
    NS,
    Icon,
    Button,
    Num,
    StatusBadge,
    mono,
    kicker,
    card,
    Panel,
    Chip,
    MetricRow,
    RunFeed,
    SegmentedToggle
  } = window.TradeKit;
  const D = name => p => {
    const C = NS()[name];
    return C ? React.createElement(C, p) : null;
  };
  const Checkbox = D("Checkbox"),
    AgenticWalletBadge = D("AgenticWalletBadge"),
    Input = D("Input");
  const WALLET = "0xb258f9c10c5df49b13495e2abf6ed3286b5dfd93";
  const GOLD = "var(--integration-gold)";
  const short = a => a.slice(0, 6) + "…" + a.slice(-4);
  const body = {
    font: "var(--weight-regular) var(--text-sm)/1.55 var(--font-sans)",
    color: "var(--text-muted)",
    margin: 0,
    textWrap: "pretty",
    maxWidth: "78ch"
  };
  const label = {
    font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
    color: "var(--ink-1)"
  };

  /* ───────────────────────── Detail: /agentic/<wallet> ───────────────────────── */

  const CLOSED_COLS = "minmax(0,1.3fr) minmax(0,1.1fr) minmax(0,0.7fr) minmax(0,1fr) minmax(0,1.2fr) minmax(0,0.95fr) minmax(0,1fr)";
  const OPEN_COLS = "minmax(0,1.35fr) minmax(0,0.7fr) minmax(0,1.25fr) minmax(0,1.15fr) 64px minmax(0,0.95fr) 118px";
  const CLOSED = [{
    id: "0x4e1a…9c0",
    sym: "NVDAx",
    reason: "take profit",
    held: "1d 4h",
    tokens: "0.0281",
    entry: "5 USDT",
    exit: "5.41 USDT",
    pnl: "+0.41 USDT",
    pct: "+8.20%",
    tone: "profit"
  }, {
    id: "0x77c2…b14",
    sym: "TSLAx",
    reason: "stop loss",
    held: "6h 12m",
    tokens: "0.0119",
    entry: "5 USDT",
    exit: "4.62 USDT",
    pnl: "-0.38 USDT",
    pct: "-7.60%",
    tone: "loss"
  }];
  const RUNS = [{
    id: "a-112",
    tone: "quiet",
    label: "LLM chose to wait",
    counts: "5 shortlisted · 0 buy attempts · 0 closed · 5 skipped/refused",
    time: "3 minutes ago",
    meta: "03 Oct 2026, 19:42:10 · Run a-112",
    raw: "llm-hold;candidates=5;refusals=5",
    events: [{
      stage: "entry llm",
      t: "2.6",
      code: "hold",
      confidence: 41,
      model: "qwen3.7-flash",
      reason: "US market closed; no candidate cleared the confidence floor."
    }]
  }, {
    id: "a-111",
    tone: "ok",
    label: "CMC data paid",
    counts: "x402 · 0.004 USDT settled · session kept active",
    time: "18 minutes ago",
    meta: "03 Oct 2026, 19:27:04 · Run a-111",
    raw: "cmc-settled;cost=0.004",
    events: [{
      stage: "cmc x402",
      t: "0.9",
      code: "settled",
      reason: "Paid from the fixed data budget; the paid call also keeps the Binance session active."
    }]
  }];
  const CMC_LOG = [{
    time: "19:27:04",
    op: "op_7f21…a0",
    cost: "0.004 USDT",
    status: "settled"
  }, {
    time: "19:12:01",
    op: "op_6c90…1e",
    cost: "0.004 USDT",
    status: "settled"
  }, {
    time: "18:57:03",
    op: "op_5b44…d7",
    cost: "—",
    status: "refused"
  }];
  function Dot({
    color,
    size = 7
  }) {
    return /*#__PURE__*/React.createElement("i", {
      style: {
        width: size,
        height: size,
        borderRadius: 999,
        flex: "0 0 auto",
        background: color
      }
    });
  }
  function ReadOnlyNote() {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      disabled: true,
      title: "No owner actions after hire",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "eye",
        size: 15
      })
    }, "Read-only"));
  }
  function OpenEmpty() {
    return /*#__PURE__*/React.createElement(Panel, {
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: OPEN_COLS
      }
    }, /*#__PURE__*/React.createElement("span", null, "Position"), /*#__PURE__*/React.createElement("span", null, "Age"), /*#__PURE__*/React.createElement("span", null, "Size"), /*#__PURE__*/React.createElement("span", null, "Exit plan"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "center"
      }
    }, "Chart"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Unrealised"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Actions")), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "26px 16px",
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, "No open positions."));
  }
  function ClosedTable() {
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Closed Positions",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: CLOSED_COLS
      }
    }, /*#__PURE__*/React.createElement("span", null, "Position"), /*#__PURE__*/React.createElement("span", null, "Exit reason"), /*#__PURE__*/React.createElement("span", null, "Held"), /*#__PURE__*/React.createElement("span", null, "Size"), /*#__PURE__*/React.createElement("span", null, "Entry / exit"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Realised"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Transactions")), CLOSED.map(c => /*#__PURE__*/React.createElement("div", {
      key: c.id,
      className: "fl-row",
      style: {
        gridTemplateColumns: CLOSED_COLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: label
    }, c.sym, " / USDT"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, c.id)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--ink-1)",
        letterSpacing: "0.04em"
      }
    }, /*#__PURE__*/React.createElement(Dot, {
      color: c.tone === "loss" ? "var(--loss)" : window.TradeKit.YELLOW
    }), c.reason.toUpperCase()), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0
      }
    }, c.held), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, c.tokens, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, c.sym)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 5
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, c.entry), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, "\u2192 ", c.exit)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        justifyItems: "end"
      }
    }, /*#__PURE__*/React.createElement(Num, {
      value: c.pnl,
      tone: c.tone,
      size: "sm"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: c.tone === "loss" ? "var(--loss)" : "var(--profit)"
      }
    }, c.pct)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        gap: 10,
        justifySelf: "end",
        ...mono
      }
    }, /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com",
      target: "_blank",
      rel: "noreferrer",
      style: {
        display: "flex",
        gap: 4,
        alignItems: "center"
      }
    }, "Buy", /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 11
    })), /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com",
      target: "_blank",
      rel: "noreferrer",
      style: {
        display: "flex",
        gap: 4,
        alignItems: "center"
      }
    }, "Sell", /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 11
    }))))));
  }
  function CmcPanel() {
    const cols = "110px minmax(0,1fr) 130px 110px";
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(Panel, {
      title: "CMC data (x402)",
      right: /*#__PURE__*/React.createElement("span", {
        style: mono
      }, "READY")
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "16px 20px 20px",
        display: "grid",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("p", {
      style: body
    }, "Required market data for Agentic Wallet agents, paid from a fixed USDT budget; the paid calls also keep the Binance session active. Never blocks exits."), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 22,
        flexWrap: "wrap",
        ...mono,
        letterSpacing: 0
      }
    }, /*#__PURE__*/React.createElement("span", null, "Remaining ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, "1.98 USDT")), /*#__PURE__*/React.createElement("span", null, "Settled ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, "0.02 USDT")), /*#__PURE__*/React.createElement("span", null, "Total ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, "2 USDT"))))), /*#__PURE__*/React.createElement(Panel, {
      title: "CMC log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: cols
      }
    }, /*#__PURE__*/React.createElement("span", null, "Time"), /*#__PURE__*/React.createElement("span", null, "Operation"), /*#__PURE__*/React.createElement("span", null, "Cost"), /*#__PURE__*/React.createElement("span", null, "Status")), CMC_LOG.map(r => /*#__PURE__*/React.createElement("div", {
      key: r.op,
      className: "fl-row",
      style: {
        gridTemplateColumns: cols,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: mono
    }, r.time), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, r.op), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, r.cost), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        ...mono,
        textTransform: "uppercase"
      }
    }, /*#__PURE__*/React.createElement(Dot, {
      color: r.status === "settled" ? "var(--brand)" : "var(--warn)"
    }), r.status)))));
  }
  const MESSAGES = {
    none: null,
    hold: ["Settings hold: daily limit lowered.", "1 order is held for review."],
    signedOut: ["Ended: you signed 4lpha out in the Binance App."],
    unreachable: ["The Binance connection is unreachable; the figures below are the last verified ones."]
  };
  function AgenticTradeDetail({
    go,
    wallet = WALLET
  }) {
    const [tab, setTab] = React.useState("Open Positions");
    const [msg, setMsg] = React.useState("none");
    const [earn, setEarn] = React.useState(false);
    const ended = msg === "signedOut";
    const lines = MESSAGES[msg];
    const W = window;
    if (W.AgenticHero) return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(W.AgenticPreviewBar, {
      go: go,
      msg: msg,
      setMsg: setMsg,
      earn: earn,
      setEarn: setEarn
    }), /*#__PURE__*/React.createElement(W.AgenticHero, {
      name: "TradFi AI Trade Agent",
      wallet: wallet,
      msg: msg,
      session: "Session \xB7 6d 17h"
    }), /*#__PURE__*/React.createElement(W.AgenticStatusLines, {
      msg: msg
    }), /*#__PURE__*/React.createElement(MetricRow, {
      items: [{
        label: "Total delegated",
        value: "10 USDT"
      }, {
        label: "Execution model",
        value: "Tradfi",
        note: "LLM model: Qwen3.7 Flash · AI models by 0G"
      }, {
        label: "PnL since hire",
        value: "0 USDT",
        tone: "profit",
        note: "0%"
      }, {
        label: "Win rate",
        value: "-",
        note: "0/0 wins · gross"
      }, {
        label: "Open positions",
        value: "0 / 2"
      }]
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tab,
      onChange: setTab,
      options: earn ? ["Open Positions", "Closed Positions", "Run log", "Earn", "CMC x402"] : ["Open Positions", "Closed Positions", "Run log", "CMC x402"]
    })), tab === "Open Positions" || tab === "Earn" && !earn ? /*#__PURE__*/React.createElement(OpenEmpty, null) : null, tab === "Closed Positions" ? /*#__PURE__*/React.createElement(ClosedTable, null) : null, tab === "Run log" ? /*#__PURE__*/React.createElement(Panel, {
      title: "Run log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement(RunFeed, {
      runs: RUNS
    })) : null, tab === "Earn" && earn ? /*#__PURE__*/React.createElement(W.AgenticEarnTab, {
      venus: 6,
      liquid: 4,
      activity: [{
        t: "Oct 06 · 09:14",
        action: "Supply",
        p: "venus",
        amount: 6,
        apy: "3.45",
        why: "Best rate (Aave v3 3.05%)",
        tx: "0x3e19…a8d0"
      }],
      withdrawing: ended
    }) : null, tab === "CMC x402" ? /*#__PURE__*/React.createElement(CmcPanel, null) : null);
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: () => go("/my")
    }, "Account"), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        display: "flex",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: mono
    }, "PREVIEW STATE"), /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: msg,
      onChange: setMsg,
      options: [{
        value: "none",
        label: "Running"
      }, {
        value: "hold",
        label: "Held"
      }, {
        value: "unreachable",
        label: "Unreachable"
      }, {
        value: "signedOut",
        label: "Ended"
      }]
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 24,
        flexWrap: "wrap",
        margin: "16px 0 10px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 16,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-card__glyph",
      style: {
        width: 44,
        height: 44,
        color: "var(--cat-lp)",
        borderColor: "var(--cat-lp)",
        background: "color-mix(in oklab, var(--cat-lp) 12%, transparent)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "yield",
      size: 22
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 9,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        rowGap: 8,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)",
        lineHeight: 1.15,
        margin: 0
      }
    }, "Agentic Trade Agent"), /*#__PURE__*/React.createElement(StatusBadge, {
      status: ended ? "danger" : msg === "hold" ? "paused" : "live",
      pill: true,
      label: ended ? "Ended" : msg === "hold" ? "Held" : undefined
    }), ended ? null : /*#__PURE__*/React.createElement(Chip, null, "Session \xB7 6d 17h")), /*#__PURE__*/React.createElement("span", {
      style: {
        ...kicker,
        letterSpacing: "0.08em",
        overflowWrap: "anywhere"
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: ((window.__resources&&window.__resources["a_protocols_agentic_wallet_png"])||"../../assets/protocols/agentic-wallet.png"),
      alt: "Agentic Wallet",
      style: {
        height: 14,
        width: "auto",
        verticalAlign: "middle",
        marginRight: 8
      }
    }), /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com/address/" + wallet,
      target: "_blank",
      rel: "noreferrer",
      style: {
        color: "inherit",
        textDecoration: "underline",
        textTransform: "none",
        letterSpacing: "normal"
      }
    }, wallet)))), /*#__PURE__*/React.createElement(ReadOnlyNote, null)), lines ? /*#__PURE__*/React.createElement("div", {
      role: "status",
      style: {
        display: "grid",
        gap: 6,
        padding: "12px 16px",
        margin: "6px 0 4px",
        border: "1px solid var(--line-2)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)"
      }
    }, lines.map(l => /*#__PURE__*/React.createElement("p", {
      key: l,
      style: {
        ...body,
        color: "var(--ink-1)",
        display: "flex",
        gap: 8,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "warning",
      size: 14
    }), l))) : null, /*#__PURE__*/React.createElement(MetricRow, {
      items: [{
        label: "Total delegated",
        value: "10 USDT"
      }, {
        label: "Execution model",
        value: "Tradfi",
        note: "LLM model: Qwen3.7 Flash · AI models by 0G"
      }, {
        label: "PnL since hire",
        value: "0 USDT",
        tone: "profit",
        note: "0%"
      }, {
        label: "Win rate",
        value: "-",
        note: "0/0 wins · gross"
      }, {
        label: "Open positions",
        value: "0 / 2"
      }]
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tab,
      onChange: setTab,
      options: ["Open Positions", "Closed Positions", "Run log", "CMC x402"]
    })), tab === "Open Positions" ? /*#__PURE__*/React.createElement(OpenEmpty, null) : null, tab === "Closed Positions" ? /*#__PURE__*/React.createElement(ClosedTable, null) : null, tab === "Run log" ? /*#__PURE__*/React.createElement(Panel, {
      title: "Run log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement(RunFeed, {
      runs: RUNS
    })) : null, tab === "CMC x402" ? /*#__PURE__*/React.createElement(CmcPanel, null) : null);
  }

  /* ───────────────────────── Deploy: wallet custody + Agentic hire ───────────────────────── */

  function OptionCard({
    on,
    onClick,
    title,
    note,
    badge,
    color
  }) {
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: onClick,
      "aria-pressed": on,
      style: {
        textAlign: "left",
        cursor: "pointer",
        display: "grid",
        gridTemplateColumns: "auto minmax(0,1fr)",
        gap: "6px 10px",
        alignItems: "center",
        padding: "12px 14px",
        borderRadius: "var(--radius-sm)",
        background: on ? "var(--raised-3)" : "var(--surface-sunken)",
        border: "1px solid " + (on ? color || "var(--line-3)" : "var(--line-1)")
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 14,
        height: 14,
        borderRadius: 999,
        border: "1px solid " + (on ? color || "var(--ink-1)" : "var(--line-3)"),
        display: "grid",
        placeItems: "center"
      }
    }, on ? /*#__PURE__*/React.createElement(Dot, {
      color: color || "var(--ink-1)"
    }) : null), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap"
      }
    }, typeof title === "string" ? /*#__PURE__*/React.createElement("span", {
      style: label
    }, title) : title, badge), note ? /*#__PURE__*/React.createElement("span", {
      style: {
        gridColumn: 2,
        font: "var(--weight-regular) var(--text-xs)/1.45 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, note) : null);
  }
  const GATE_FAIL = [{
    code: "status",
    state: "PASS",
    label: "Connected",
    fix: "Connect in the Binance App."
  }, {
    code: "trade-all-tokens",
    state: "PASS",
    label: "Trade all tokens",
    fix: "Enable Trade all tokens in the Binance App."
  }, {
    code: "abnormal-handling",
    state: "PASS",
    label: "Abnormal transactions: AutoReject",
    fix: "Choose AutoReject in the Binance App."
  }, {
    code: "sign-in-time",
    state: "PASS",
    label: "Max sign-in duration covers the term",
    fix: "Raise Max sign-in duration in the Binance App, or choose 7 days."
  }, {
    code: "daily-limit",
    state: "FAIL",
    label: "Daily limit",
    fix: "Raise Daily limit to 100 USDT."
  }, {
    code: "x402-limit",
    state: "PASS",
    label: "x402 daily limit",
    fix: "Raise x402 Daily limit to 0.50 USDT."
  }, {
    code: "usdt",
    state: "FAIL",
    label: "USDT balance",
    fix: "Have 4 USDT, need 12 USDT: add 8 USDT to " + short(WALLET) + "."
  }, {
    code: "bnb",
    state: "PASS",
    label: "BNB for gas",
    fix: "Have 0.004 BNB, need 0.0016 BNB."
  }, {
    code: "quota-today",
    state: "WARN",
    label: "Binance quota today",
    fix: "Wait for the Binance daily quota to reset."
  }, {
    code: "sizing",
    state: "PASS",
    label: "Capital covers position sizes",
    fix: "Capital 10 USDT is below 2 positions x 5 USDT; raise capital or lower the entry size."
  }];
  const GATE_OK = GATE_FAIL.map(r => ({
    ...r,
    state: r.code === "quota-today" ? "WARN" : "PASS"
  }));
  const STATE_COLOR = {
    PASS: "var(--profit)",
    FAIL: "var(--loss)",
    WARN: "var(--warn)"
  };
  function GateList({
    rows
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        ...card,
        background: "var(--surface-sunken)"
      }
    }, rows.map((r, i) => /*#__PURE__*/React.createElement("div", {
      key: r.code,
      style: {
        display: "grid",
        gridTemplateColumns: "56px minmax(0,1fr)",
        gap: 12,
        padding: "10px 14px",
        borderTop: i ? "1px solid var(--line-1)" : "none",
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 6,
        font: "var(--weight-medium) var(--text-xs)/18px var(--font-mono)",
        color: STATE_COLOR[r.state]
      }
    }, /*#__PURE__*/React.createElement(Dot, {
      color: STATE_COLOR[r.state]
    }), r.state), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        gap: 10,
        alignItems: "baseline",
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: label
    }, r.label), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, r.code)), r.state === "PASS" ? null : /*#__PURE__*/React.createElement("span", {
      style: {
        ...body,
        fontSize: "var(--text-xs)"
      }
    }, r.fix)))));
  }
  function QrSlot() {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        width: 168,
        height: 168,
        borderRadius: "var(--radius-sm)",
        border: "1px solid var(--line-2)",
        display: "grid",
        placeItems: "center",
        flex: "0 0 auto",
        background: "repeating-linear-gradient(45deg, var(--surface-sunken) 0 6px, var(--raised) 6px 12px)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        background: "var(--surface-card)",
        padding: "4px 8px",
        borderRadius: 4
      }
    }, "PAIRING QR"));
  }
  const outlineBtn = color => ({
    cursor: "pointer",
    flex: 1,
    padding: "12px 16px",
    borderRadius: "var(--radius-sm)",
    background: "transparent",
    border: "1px solid " + color,
    color,
    font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)"
  });
  const solidBtn = (color, disabled) => ({
    ...outlineBtn(color),
    background: color,
    color: "var(--surface-card)",
    opacity: disabled ? 0.4 : 1,
    cursor: disabled ? "not-allowed" : "pointer"
  });
  const STEP_TITLES = ["Choose a wallet", "Agentic Wallet term", "Pair in the Binance App", "Fund the Agentic Wallet", "Binance checks"];

  /** Side-by-side choice tile: radio, mark, one line of context. */
  function ChoiceTile({
    on,
    onClick,
    color,
    children,
    note
  }) {
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: onClick,
      "aria-pressed": on,
      style: {
        textAlign: "left",
        cursor: "pointer",
        display: "grid",
        alignContent: "start",
        gap: 12,
        padding: 14,
        minHeight: 112,
        borderRadius: "var(--radius-sm)",
        background: on ? "var(--raised-3)" : "var(--surface-sunken)",
        border: "1px solid " + (on ? color || "var(--line-3)" : "var(--line-1)")
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 14,
        height: 14,
        borderRadius: 999,
        border: "1px solid " + (on ? color || "var(--ink-1)" : "var(--line-3)"),
        display: "grid",
        placeItems: "center"
      }
    }, on ? /*#__PURE__*/React.createElement(Dot, {
      color: color || "var(--ink-1)"
    }) : null), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        minHeight: 26
      }
    }, children), note ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.45 var(--font-sans)",
        color: "var(--text-subtle)",
        fontWeight: 500
      }
    }, note) : null);
  }
  function gateRows(funded, refreshed) {
    return GATE_FAIL.map(r => {
      if (r.code === "usdt") return funded ? {
        ...r,
        state: "PASS",
        fix: "Have 12 USDT, need 12 USDT."
      } : r;
      if (r.code === "daily-limit") return refreshed ? {
        ...r,
        state: "PASS"
      } : r;
      return r;
    });
  }
  if (!document.getElementById("fl-aw-kf")) {
    const s = document.createElement("style");
    s.id = "fl-aw-kf";
    s.textContent = "@keyframes flAwSpin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.fl-aw-spin{animation:none!important}}";
    document.head.appendChild(s);
  }
  function Spinner({
    size = 13,
    color = "var(--warn)"
  }) {
    return /*#__PURE__*/React.createElement("span", {
      className: "fl-aw-spin",
      "aria-hidden": "true",
      style: {
        width: size,
        height: size,
        borderRadius: 999,
        border: "1.5px solid var(--line-2)",
        borderTopColor: color,
        display: "inline-block",
        flex: "0 0 auto",
        animation: "flAwSpin 0.9s linear infinite"
      }
    });
  }

  /** 6-character pairing code: one hidden input drives six cells. */
  function CodeCells({
    value,
    onChange,
    disabled
  }) {
    const [focus, setFocus] = React.useState(false);
    const chars = value.replace(/\s/g, "").slice(0, 6).split("");
    const active = Math.min(chars.length, 5);
    return /*#__PURE__*/React.createElement("label", {
      style: {
        position: "relative",
        display: "grid",
        gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
        gap: 6,
        maxWidth: 264,
        cursor: disabled ? "default" : "text"
      }
    }, Array.from({
      length: 6
    }, (_, i) => {
      const on = focus && !disabled && i === active;
      return /*#__PURE__*/React.createElement("span", {
        key: i,
        style: {
          height: 42,
          display: "grid",
          placeItems: "center",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: "1px solid " + (on ? "var(--ink-2, var(--line-3))" : chars[i] ? "var(--line-3)" : "var(--line-2)"),
          font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
          color: disabled ? "var(--text-muted)" : "var(--ink-1)",
          textTransform: "lowercase"
        }
      }, chars[i] || "");
    }), /*#__PURE__*/React.createElement("input", {
      "aria-label": "App code",
      value: value,
      maxLength: 6,
      autoComplete: "off",
      spellCheck: false,
      disabled: disabled,
      onChange: e => onChange(e.target.value.replace(/[^0-9a-f]/gi, "").slice(0, 6)),
      onFocus: () => setFocus(true),
      onBlur: () => setFocus(false),
      style: {
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity: 0,
        border: "none",
        background: "transparent",
        color: "transparent",
        caretColor: "transparent"
      }
    }));
  }
  function FundRow({
    asset,
    have,
    need,
    ok
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) auto",
        gap: 12,
        alignItems: "center",
        padding: "12px 14px",
        borderTop: asset === "BNB" ? "1px solid var(--line-1)" : "none"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 5
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement(Dot, {
      color: ok ? "var(--profit)" : "var(--loss)"
    }), /*#__PURE__*/React.createElement("span", {
      style: label
    }, asset)), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0
      }
    }, "Balance: ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, have, " ", asset), " \xB7 need ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, need, " ", asset))), ok ? /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 6,
        ...mono,
        color: "var(--profit)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "success",
      size: 13
    }), "FUNDED") : /*#__PURE__*/React.createElement("span", {
      role: "status",
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        ...mono,
        color: "var(--warn)"
      }
    }, /*#__PURE__*/React.createElement(Spinner, null), "WAITING"));
  }

  /** Deploy pop-up for TradFi AI Trade:
      1 wallet custody → 2 term + term end + dedicated wallet → 3 QR pairing → 4 fund USDT/BNB → 5 Binance checks + deploy. */
  function AgenticDeployModal({
    label: agentLabel = "Trading Agent",
    color = "var(--cat-yield)",
    go,
    onClose,
    onAltana
  }) {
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
    const blocked = gate.some(r => r.state === "FAIL");
    const codeOk = /^[0-9a-f]{6}$/i.test(code.replace(/ /g, ""));
    const LP = window.LinearProgress;
    const NEXT = [{
      text: "Next",
      disabled: custody === null,
      run: () => custody === "altana" ? onAltana() : setStep(1)
    }, {
      text: "Next",
      disabled: !action,
      run: () => setStep(2)
    }, {
      text: "Finalize pairing",
      disabled: !matched,
      run: () => setStep(3)
    }, {
      text: "Next",
      disabled: !funded,
      run: () => setStep(4)
    }, {
      text: "Deploy Agentic AI Trade",
      disabled: blocked,
      run: () => setStarted(true)
    }];
    const next = started ? {
      text: "Observe your Agentic Wallet",
      disabled: false,
      run: () => go("/agentic/" + WALLET)
    } : NEXT[step];
    const copyBtn = /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "copy",
        size: 13
      }),
      onClick: () => {
        if (navigator.clipboard) navigator.clipboard.writeText(WALLET).catch(() => {});
        setCopied(true);
      }
    }, copied ? "Address copied" : "Copy");
    return /*#__PURE__*/React.createElement("div", {
      onClick: e => {
        if (e.target === e.currentTarget) onClose();
      },
      style: {
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "grid",
        placeItems: "center",
        padding: 16,
        background: "rgba(6,8,10,0.62)",
        backdropFilter: "blur(3px)",
        fontWeight: 500
      }
    }, /*#__PURE__*/React.createElement("div", {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Deploy " + agentLabel,
      style: {
        width: "100%",
        maxWidth: 520,
        display: "grid",
        gap: 16,
        padding: 20,
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        border: "1px solid var(--border-card)",
        boxShadow: "0 24px 60px rgba(0,0,0,0.45)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-md)/1.2 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, started ? "Agent deployed" : "Deploy " + agentLabel), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, started ? 5 : step + 1, "/5")), LP ? /*#__PURE__*/React.createElement(LP, {
      base: started ? 1 : (step + 0.5) / 5,
      span: 0,
      color: color,
      running: false,
      failed: false
    }) : null, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, started ? "Started" : STEP_TITLES[step])), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 14,
        alignContent: "start",
        gridAutoRows: "max-content",
        maxHeight: "min(600px, 68vh)",
        overflowY: "auto",
        paddingRight: 2,
        paddingBottom: 1
      }
    }, step === 0 ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0,1fr))",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement(ChoiceTile, {
      on: custody === "altana",
      onClick: () => setCustody("altana"),
      note: "Session key signed with your passkey."
    }, /*#__PURE__*/React.createElement("img", {
      src: ((window.__resources&&window.__resources["a_protocols_altana_png"])||"../../assets/protocols/altana.png"),
      alt: "",
      style: {
        height: 22,
        width: "auto",
        display: "block"
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-base)/1 var(--font-sans)",
        color: "var(--ink-1)",
        letterSpacing: "-0.01em"
      }
    }, "Altana")), /*#__PURE__*/React.createElement(ChoiceTile, {
      on: agentic,
      onClick: () => setCustody("agentic"),
      color: GOLD,
      note: "Pair once in the Binance Web 3 Wallet."
    }, /*#__PURE__*/React.createElement(AgenticWalletBadge, null))) : null, step === 1 ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-field__label"
    }, "Term"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0,1fr))",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement(OptionCard, {
      on: term === 7,
      onClick: () => setTerm(7),
      title: "7 days"
    }), /*#__PURE__*/React.createElement(OptionCard, {
      on: term === 30,
      onClick: () => setTerm(30),
      title: "30 days"
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap",
        padding: "9px 12px",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "key",
      size: 14
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        ...body,
        color: "var(--ink-1)"
      }
    }, "CMC Agent Hub x402 is required and locked on."), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        marginLeft: "auto",
        letterSpacing: 0
      }
    }, "Total budget ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, term === 7 ? "2" : "8", " USDT"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-field__label"
    }, "At term end"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0,1fr))",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement(OptionCard, {
      on: action === "sell-all",
      onClick: () => setAction("sell-all"),
      title: "Sell all to USDT at term end"
    }), /*#__PURE__*/React.createElement(OptionCard, {
      on: action === "keep",
      onClick: () => setAction("keep"),
      title: "Keep holdings at term end"
    })), /*#__PURE__*/React.createElement("p", {
      style: {
        ...body,
        fontSize: "var(--text-xs)",
        color: "var(--text-subtle)"
      }
    }))) : null, step === 2 ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 18,
        flexWrap: "wrap",
        alignItems: "flex-start"
      }
    }, /*#__PURE__*/React.createElement(QrSlot, null), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12,
        flex: "1 1 220px",
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("p", {
      style: {
        ...body,
        color: "var(--ink-1)"
      }
    }, "Scan the QR with the Binance App and tap Confirm, then type the 6-character code the App shows."), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0
      }
    }, "QR expires 19:52:10 \xB7 Attempts left: 5"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-field__label"
    }, "App code"), /*#__PURE__*/React.createElement(CodeCells, {
      value: matched ? "a3f9c1" : code,
      onChange: setCode,
      disabled: matched
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      disabled: matched || !codeOk,
      onClick: () => setMatched(true)
    }, "Check code")), matched ? /*#__PURE__*/React.createElement("span", {
      role: "status",
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        ...body,
        color: "var(--profit)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "success",
      size: 14
    }), "Code matched. Finalize pairing to continue.") : null)) : null, step === 3 ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: label
    }, "Agentic Wallet Address"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("code", {
      style: {
        ...mono,
        letterSpacing: 0,
        color: "var(--ink-1)",
        padding: "5px 8px",
        border: "1px solid var(--line-1)",
        borderRadius: 4,
        overflowWrap: "anywhere"
      }
    }, WALLET), copyBtn)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "wallet",
        size: 13
      }),
      disabled: funded,
      onClick: () => setSent(true)
    }, sent && !funded ? "Sent — check funds" : "Send from extension wallet"), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "refresh",
        size: 13
      }),
      disabled: funded,
      onClick: () => {
        if (sent) setFunded(true);
      }
    }, "Check Funds")), /*#__PURE__*/React.createElement("div", {
      style: {
        ...card,
        background: "var(--surface-sunken)"
      }
    }, /*#__PURE__*/React.createElement(FundRow, {
      asset: "USDT",
      have: funded ? "12" : "4",
      need: "12",
      ok: funded,
      onSend: () => setFunded(true)
    }), /*#__PURE__*/React.createElement(FundRow, {
      asset: "BNB",
      have: "0.004",
      need: "0.0016",
      ok: true
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0
      }
    }, "Send funds from any wallet, exchanges or extension wallet.")) : null, step === 4 && !started ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(GateList, {
      rows: gate
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0
      }
    }, "Checks read 19:44:02; checks can refresh once a minute."), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "refresh",
        size: 13
      }),
      onClick: () => setRefreshed(true)
    }, "Refresh checks")), /*#__PURE__*/React.createElement("p", {
      style: {
        ...body,
        fontSize: "var(--text-xs)",
        color: "var(--text-subtle)"
      }
    }, "Preview end if you deploy now: ", /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: "var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "2026-10-10T19:44:02Z"), ". The stored end uses the acceptance time and may differ by a few seconds.")) : null, started ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        ...label,
        color: "var(--profit)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "success",
      size: 16
    }), "Started"), /*#__PURE__*/React.createElement("p", {
      style: body
    }, "Hire ends ", /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: "var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "2026-10-10T19:44:02Z"), ".")) : null), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      style: outlineBtn("var(--line-1)"),
      onClick: () => started || step === 0 ? onClose() : setStep(step - 1)
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--ink-1)"
      }
    }, started ? "Close" : step === 0 ? "Cancel" : "Back")), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: next.disabled,
      style: solidBtn(color, next.disabled),
      onClick: next.disabled ? undefined : next.run
    }, next.text))));
  }

  /* ───────────────────────── Account: observe an Agentic Wallet ───────────────────────── */

  function ObserveAgenticWallet({
    go
  }) {
    const [addr, setAddr] = React.useState("");
    const valid = /^0x[0-9a-f]{40}$/i.test(addr);
    const remembered = window.AGENTIC_WALLETS || [{
      wallet: WALLET,
      name: "Agentic Trade Agent"
    }];
    return /*#__PURE__*/React.createElement("section", {
      "aria-label": "Observe an Agentic Wallet",
      style: {
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-lg)",
        background: "var(--raised)",
        padding: "16px 20px",
        marginBottom: 20,
        display: "grid",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(AgenticWalletBadge, null), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0,
        marginLeft: "auto"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontWeight: 500,
        fontSize: 12,
        color: "#F6F8F9"
      }
    }, "Read-only"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 10,
        alignItems: "flex-end",
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        flex: "1 1 360px",
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement(Input, {
      mono: true,
      placeholder: "0x...",
      value: addr,
      onChange: e => setAddr(e.target.value)
    })), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      disabled: !valid,
      onClick: () => go("/agentic/" + addr.toLowerCase())
    }, "Observe Agentic Wallet")), remembered.length ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: "#F6F8F9"
      }
    }, "Your Agentic Wallets")), remembered.map(({
      wallet: w,
      name
    }) => /*#__PURE__*/React.createElement("button", {
      key: w,
      type: "button",
      onClick: () => go("/agentic/" + w),
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 12px",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        cursor: "pointer",
        textAlign: "left"
      }
    }, /*#__PURE__*/React.createElement(StatusBadge, {
      status: "live",
      pill: true
    }), /*#__PURE__*/React.createElement("span", {
      style: label
    }, name), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0
      }
    }, short(w)), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        color: "var(--text-subtle)",
        display: "grid"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-right",
      size: 14
    }))))) : null);
  }
  Object.assign(window, {
    AgenticTradeDetail,
    AgenticDeployModal,
    ObserveAgenticWallet
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/AgenticWallet.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/AiTradeDetail.jsx
try { (() => {
/* AI Trade agent detail — imported from the live app (web/components/trade/TradeAgentDetail.tsx),
   USDT-settled (v2) variant: hero, 5 metrics, Open / Closed / Run log / CMC x402 tabs, edit panel. */
(function () {
  const {
    Icon,
    Button,
    Num,
    mono,
    kicker,
    card,
    Panel,
    Stepper,
    Field,
    EditGrid,
    Select,
    Amount,
    EditFooter,
    Hero,
    ExpandedChart,
    RunFeed,
    MetricRow,
    SegmentedToggle
  } = window.TradeKit;
  const COLS = "minmax(0,1.35fr) minmax(0,0.7fr) minmax(0,1.25fr) minmax(0,1.15fr) 64px minmax(0,0.95fr) 118px";
  const CLOSED_COLS = "minmax(0,1.3fr) minmax(0,1.1fr) minmax(0,0.7fr) minmax(0,1fr) minmax(0,1.2fr) minmax(0,0.95fr) minmax(0,1fr)";
  const OPEN = [{
    id: "0x9cb1e…4444",
    sym: "ASTER",
    age: "2h 48m",
    tokens: "1,284.312",
    total: "21 USDT",
    price: "0.0164 USDT",
    plan: ["TP +100% pending", "Stop -50%"],
    pnl: "+6.01 USDT",
    pct: "+28.62%",
    tone: "profit",
    tx: true,
    curve: [0, 1.4, -2.1, 3.6, 2.2, 6.4, 9.1, 7.8, 12.4, 16, 15.1, 19, 24.4, 31.2, 40.6, 36.4, 30.8, 27.2, 22.1, 19.6, 17.4, 21, 19.2, 23.4, 21.8, 25.9, 24.2, 27.4, 25.1, 28.6],
    marks: [{
      i: 0,
      kind: "entry"
    }],
    stop: -50,
    foot: ["ENTRY 16:34", "HOLD 168 / 480 MIN"]
  }, {
    id: "0x7a41…c8e2",
    sym: "LUMI",
    age: "41m",
    tokens: "8,912.440",
    total: "21 USDT",
    price: "0.0024 USDT",
    plan: ["LLM decides"],
    pnl: "-1.01 USDT",
    pct: "-4.81%",
    tone: "loss",
    tx: true,
    curve: [0, -1.2, 2.4, 4.1, 2.8, -0.6, -3.4, -1.1, 1.8, 3.2, 1.4, -2.2, -5.1, -3.8, -6.4, -8.1, -6.2, -3.4, -1.8, -4.8],
    marks: [{
      i: 0,
      kind: "entry"
    }],
    stop: -50,
    foot: ["ENTRY 18:41", "HOLD 41 / 480 MIN"]
  }];
  const CLOSED = [{
    id: "0x11be…7a2",
    sym: "BLOOM",
    reason: "take profit",
    note: "verified fill",
    held: "3h 41m",
    tokens: "14,208.10",
    entry: "21 USDT",
    exit: "40.19 USDT",
    pnl: "+19.19 USDT",
    pct: "+91.38%",
    tone: "profit"
  }, {
    id: "0xc730…5aa",
    sym: "LIRA",
    reason: "stop loss",
    note: "verified fill",
    held: "1h 12m",
    tokens: "2,441.62",
    entry: "21 USDT",
    exit: "15.79 USDT",
    pnl: "-5.21 USDT",
    pct: "-24.81%",
    tone: "loss"
  }, {
    id: "0x62d1…f09",
    sym: "NOVA",
    reason: "crash stop",
    note: "two confirmations",
    held: "2h 05m",
    tokens: "962.04",
    entry: "21 USDT",
    exit: "22.14 USDT",
    pnl: "+1.14 USDT",
    pct: "+5.43%",
    tone: "profit"
  }, {
    id: "0xab84…331",
    sym: "KITE",
    reason: "max hold",
    held: "8h 00m",
    tokens: "509.88",
    entry: "21 USDT",
    exit: "—",
    pnl: "—",
    pct: "—",
    tone: "flat"
  }];
  const RUNS = [{
    id: "r-4821",
    tone: "ok",
    label: "Buy execution committed",
    counts: "6 shortlisted · 1 buy attempts · 0 closed · 2 skipped/refused",
    time: "4 minutes ago",
    meta: "21 Sep 2026, 19:18:02 · Run r-4821",
    raw: "entered;candidates=6;refusals=2",
    events: [{
      stage: "screen",
      t: "0.8",
      code: "shortlisted",
      reason: "6 of 41 candidates passed liquidity, age and holder filters."
    }, {
      stage: "entry llm",
      t: "3.4",
      code: "buy",
      token: "ASTER",
      confidence: 72,
      model: "0gm-1.0-35b-a3b",
      reason: "Volume expansion with a reclaimed range high; risk sized to the min entry."
    }, {
      stage: "route",
      t: "4.1",
      code: "route selected",
      reason: "PancakeSwap V3 · USDT → ASTER · 0.3% pool · 1.4% price impact."
    }, {
      stage: "buy",
      t: "6.9",
      code: "committed",
      token: "ASTER",
      reason: "21 USDT filled, verified against the recorded position amount."
    }]
  }, {
    id: "r-4820",
    tone: "quiet",
    label: "LLM chose to wait",
    counts: "4 shortlisted · 0 buy attempts · 0 closed · 4 skipped/refused",
    time: "19 minutes ago",
    meta: "21 Sep 2026, 19:03:11 · Run r-4820",
    raw: "llm-hold;candidates=4;refusals=4",
    events: [{
      stage: "entry llm",
      t: "2.9",
      code: "hold",
      confidence: 38,
      model: "0gm-1.0-35b-a3b",
      reason: "No candidate cleared the confidence floor; two were inside a post-listing blackout."
    }]
  }, {
    id: "r-4819",
    tone: "failed",
    label: "No usable buy route",
    counts: "3 shortlisted · 1 buy attempts · 0 closed · 1 skipped/refused",
    time: "34 minutes ago",
    meta: "21 Sep 2026, 18:48:44 · Run r-4819",
    raw: "no-route;candidates=3",
    events: [{
      stage: "entry llm",
      t: "3.1",
      code: "buy",
      token: "VELO",
      confidence: 64,
      model: "0gm-1.0-35b-a3b"
    }, {
      stage: "route",
      t: "4.4",
      code: "no route",
      token: "VELO",
      reason: "Quoted impact above the 3% slippage tolerance on every candidate pool."
    }]
  }];
  const CMC_LOG = [{
    time: "19:18:04",
    endpoint: "/v1/news/latest",
    cost: "0.004 USDT",
    status: "settled",
    note: "12 articles · ASTER, LUMI"
  }, {
    time: "19:03:12",
    endpoint: "/v1/news/latest",
    cost: "0.004 USDT",
    status: "settled",
    note: "9 articles"
  }, {
    time: "18:48:46",
    endpoint: "/v1/news/latest",
    cost: "0.004 USDT",
    status: "settled",
    note: "11 articles"
  }, {
    time: "18:33:09",
    endpoint: "/v1/news/latest",
    cost: "—",
    status: "refused",
    note: "quote meter unreadable — cycle continued without news"
  }];
  function TabBar({
    tab,
    setTab
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tab,
      onChange: setTab,
      options: ["Open Positions", "Closed Positions", "Run log", "CMC x402"]
    }));
  }
  function OpenTable({
    rows
  }) {
    const [open, setOpen] = React.useState(null);
    return /*#__PURE__*/React.createElement(Panel, {
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 14
        })
      }, "Refresh"),
      title: "Open Positions"
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: COLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Position"), /*#__PURE__*/React.createElement("span", null, "Age"), /*#__PURE__*/React.createElement("span", null, "Size"), /*#__PURE__*/React.createElement("span", null, "Exit plan"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "center"
      }
    }, "Chart"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Unrealised"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Actions")), rows.map(p => /*#__PURE__*/React.createElement(React.Fragment, {
      key: p.id
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row",
      style: {
        gridTemplateColumns: COLS,
        cursor: "default",
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, p.sym, " / USDT"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, p.id)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.1 var(--font-mono)",
        color: "var(--text-muted)"
      }
    }, p.age), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 6,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.tokens, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, p.sym)), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, p.total, " total"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, "@ ", p.price, " / ", p.sym)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 5,
        alignContent: "start"
      }
    }, p.plan.map((line, i) => /*#__PURE__*/React.createElement("span", {
      key: line,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: i === 0 ? "var(--ink-1)" : "var(--text-subtle)",
        letterSpacing: "0.04em",
        whiteSpace: "nowrap"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 7,
        height: 7,
        borderRadius: 999,
        flex: "0 0 auto",
        background: i === 0 ? window.TradeKit.YELLOW : "var(--line-3)"
      }
    }), line.toUpperCase()))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => setOpen(open === p.id ? null : p.id),
      "aria-label": "Chart for " + p.sym,
      "aria-pressed": open === p.id,
      style: {
        display: "grid",
        placeItems: "center",
        justifySelf: "center",
        width: 32,
        height: 32,
        padding: 0,
        borderRadius: "var(--radius-sm)",
        cursor: "pointer",
        background: open === p.id ? "var(--raised-3)" : "transparent",
        border: "1px solid " + (open === p.id ? "var(--line-3)" : "transparent"),
        color: open === p.id ? "var(--ink-1)" : "var(--text-muted)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "yield",
      size: 22
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        justifyItems: "end",
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement(Num, {
      value: p.pnl,
      tone: p.tone,
      size: "sm"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: p.tone === "loss" ? "var(--loss)" : "var(--profit)"
      }
    }, p.pct)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        gap: 8,
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "danger",
      size: "sm"
    }, "Sell"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx"))), open === p.id ? /*#__PURE__*/React.createElement(ExpandedChart, {
      title: `${p.sym} / USDT open position`,
      pct: p.pct,
      tone: p.tone,
      curve: p.curve,
      marks: p.marks,
      stop: p.stop,
      foot: p.foot
    }) : null)));
  }
  function ClosedTable() {
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Closed Positions",
      right: /*#__PURE__*/React.createElement("span", {
        style: mono
      }, "38 CLOSED \xB7 64% WIN RATE \xB7 NET +126.40 USDT")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: CLOSED_COLS
      }
    }, /*#__PURE__*/React.createElement("span", null, "Position"), /*#__PURE__*/React.createElement("span", null, "Exit reason"), /*#__PURE__*/React.createElement("span", null, "Held"), /*#__PURE__*/React.createElement("span", null, "Size"), /*#__PURE__*/React.createElement("span", null, "Entry / exit"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Realised"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Transactions")), CLOSED.map(c => /*#__PURE__*/React.createElement("div", {
      key: c.id,
      className: "fl-row",
      style: {
        gridTemplateColumns: CLOSED_COLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, c.sym, " / USDT"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, c.id)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--ink-1)",
        letterSpacing: "0.04em",
        whiteSpace: "nowrap"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 7,
        height: 7,
        borderRadius: 999,
        flex: "0 0 auto",
        background: c.tone === "loss" ? "var(--loss)" : c.tone === "flat" ? "var(--line-3)" : window.TradeKit.YELLOW
      }
    }), c.reason.toUpperCase()), c.note ? /*#__PURE__*/React.createElement("span", {
      style: mono
    }, c.note) : null), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-muted)"
      }
    }, c.held), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, c.tokens, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, c.sym)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 5
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, c.entry), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, "\u2192 ", c.exit)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        justifyItems: "end"
      }
    }, /*#__PURE__*/React.createElement(Num, {
      value: c.pnl,
      tone: c.tone,
      size: "sm"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: c.tone === "loss" ? "var(--loss)" : c.tone === "flat" ? "var(--text-subtle)" : "var(--profit)"
      }
    }, c.pct)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        gap: 10,
        justifySelf: "end",
        ...mono
      }
    }, /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com",
      target: "_blank",
      rel: "noreferrer",
      style: {
        display: "flex",
        gap: 4,
        alignItems: "center"
      }
    }, "Buy", /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 11
    })), c.exit === "—" ? /*#__PURE__*/React.createElement("span", null, "Sell \u2014") : /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com",
      target: "_blank",
      rel: "noreferrer",
      style: {
        display: "flex",
        gap: 4,
        alignItems: "center"
      }
    }, "Sell", /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 11
    }))))));
  }
  function CmcPanel() {
    const [amount, setAmount] = React.useState("2");
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(Panel, {
      title: "CMC Agent Hub x402",
      right: /*#__PURE__*/React.createElement("span", {
        style: mono
      }, "READY")
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "16px 20px 20px",
        display: "grid",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 22,
        flexWrap: "wrap",
        ...mono,
        letterSpacing: 0
      }
    }, /*#__PURE__*/React.createElement("span", null, "Remaining ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, "1.42 USDT")), /*#__PURE__*/React.createElement("span", null, "Authorized ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, "2 USDT")), /*#__PURE__*/React.createElement("span", null, "Spent this session ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, "0.58 USDT"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "220px max-content",
        gap: 12,
        alignItems: "end"
      }
    }, /*#__PURE__*/React.createElement(Field, {
      label: "Renew data budget"
    }, /*#__PURE__*/React.createElement(Amount, {
      value: amount,
      onChange: setAmount,
      unit: "USDT"
    })), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary"
    }, "Renew data budget")), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)",
        color: "var(--text-muted)",
        margin: 0,
        maxWidth: 640,
        textWrap: "pretty"
      }
    }, "A separate finite USDT data allowance in the agent wallet. It does not give the trading session authority over that allowance. A compromised trading key could clear (not spend) this allowance; top it up again if that happens."))), /*#__PURE__*/React.createElement(Panel, {
      title: "CMC log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: "110px minmax(0,1fr) 130px 110px minmax(0,1.4fr)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Time"), /*#__PURE__*/React.createElement("span", null, "Endpoint"), /*#__PURE__*/React.createElement("span", null, "Cost"), /*#__PURE__*/React.createElement("span", null, "Status"), /*#__PURE__*/React.createElement("span", null, "Result")), CMC_LOG.map((r, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "fl-row",
      style: {
        gridTemplateColumns: "110px minmax(0,1fr) 130px 110px minmax(0,1.4fr)",
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: mono
    }, r.time), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, r.endpoint), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, r.cost), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        ...mono,
        textTransform: "uppercase"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 7,
        height: 7,
        borderRadius: 999,
        background: r.status === "settled" ? "var(--brand)" : "var(--warn)"
      }
    }), r.status), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, r.note)))));
  }
  function EditPanel({
    onCancel
  }) {
    const [tp, setTp] = React.useState(100);
    const [sl, setSl] = React.useState(-50);
    const [hold, setHold] = React.useState(480);
    const [holdOn, setHoldOn] = React.useState(true);
    const [slip, setSlip] = React.useState(3);
    const [news, setNews] = React.useState(true);
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        padding: "20px 22px 22px",
        display: "grid",
        gap: 20
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-start",
        gap: 20,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Execution model"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)",
        color: "var(--text-muted)",
        margin: 0
      }
    }, "Live deployment settings. Only the controls enabled below can change.")), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: onCancel,
      style: {
        marginLeft: "auto",
        background: "transparent",
        border: "none",
        cursor: "pointer",
        ...mono,
        textDecoration: "underline",
        textUnderlineOffset: 3
      }
    }, "Reset parameters to defaults")), /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Settlement"), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 4
    }, /*#__PURE__*/React.createElement(Field, {
      label: "Settlement asset"
    }, /*#__PURE__*/React.createElement(Amount, {
      value: "USDT",
      readOnly: true,
      unit: "v2"
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Min entry"
    }, /*#__PURE__*/React.createElement(Amount, {
      value: "10",
      unit: "USDT",
      onChange: () => {}
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Max entry"
    }, /*#__PURE__*/React.createElement(Amount, {
      value: "21",
      unit: "USDT",
      onChange: () => {}
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Principal capital",
      note: "Signed principal ceiling; change requires the hire authority path."
    }, /*#__PURE__*/React.createElement(Amount, {
      value: "500",
      readOnly: true,
      unit: "USDT"
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14,
        flexWrap: "wrap",
        padding: "14px 16px",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)"
      }
    }, /*#__PURE__*/React.createElement("label", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 9,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      checked: news,
      onChange: e => setNews(e.target.checked),
      style: {
        accentColor: "var(--brand)",
        width: 14,
        height: 14
      }
    }), "CMC Agent Hub x402"), news ? /*#__PURE__*/React.createElement("span", {
      style: {
        width: 170
      }
    }, /*#__PURE__*/React.createElement(Amount, {
      value: "2",
      readOnly: true,
      unit: "USDT"
    })) : null, /*#__PURE__*/React.createElement("small", {
      style: {
        ...mono,
        letterSpacing: 0,
        maxWidth: 420,
        lineHeight: 1.45
      }
    }, news ? "Budget top-ups use the owner action on the CMC x402 tab; the signed total stays 2 USDT." : "Off — no paid data request.")), /*#__PURE__*/React.createElement("label", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 9,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      defaultChecked: true,
      style: {
        accentColor: "var(--brand)",
        width: 14,
        height: 14
      }
    }), "No re-entry"), /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Exit"), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 3
    }, /*#__PURE__*/React.createElement(Field, {
      label: "Take profit",
      check: true,
      checked: true,
      onCheck: () => {}
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: tp,
      suffix: "%",
      min: 1,
      max: 100,
      onChange: setTp
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Stop loss",
      check: true,
      checked: true,
      onCheck: () => {}
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: sl,
      suffix: "%",
      min: -100,
      max: -1,
      onChange: setSl
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Max holding time",
      check: true,
      checked: holdOn,
      onCheck: setHoldOn,
      note: holdOn ? undefined : "No time limit — the model decides when to exit; take profit or stop loss still apply."
    }, holdOn ? /*#__PURE__*/React.createElement(Stepper, {
      value: hold,
      suffix: "min",
      min: 1,
      max: 10080,
      onChange: setHold
    }) : null), /*#__PURE__*/React.createElement(Field, {
      label: "Crash protection",
      check: true,
      checked: true,
      onCheck: () => {},
      note: "Two comparable price observations confirm a protective exit."
    })), /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Risk and execution"), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 3
    }, /*#__PURE__*/React.createElement(Field, {
      label: "Slippage tolerance",
      note: "Between 0.5% and 5%."
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: slip,
      suffix: "%",
      min: 0.5,
      max: 5,
      step: 0.5,
      onChange: setSlip
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Primary model"
    }, /*#__PURE__*/React.createElement(Select, {
      value: "0gm",
      onChange: () => {},
      options: [{
        value: "0gm",
        label: "0gm-1.0-35b-a3b"
      }, {
        value: "glm",
        label: "glm-5.3-flash"
      }]
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Fallback model"
    }, /*#__PURE__*/React.createElement(Select, {
      value: "glm",
      onChange: () => {},
      options: [{
        value: "glm",
        label: "glm-5.3-flash"
      }, {
        value: "0gm",
        label: "0gm-1.0-35b-a3b"
      }]
    }))), /*#__PURE__*/React.createElement(EditFooter, {
      onCancel: onCancel
    }));
  }
  function AiTradeDetail({
    go
  }) {
    const [tab, setTab] = React.useState("Open Positions");
    const [editing, setEditing] = React.useState(false);
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: go
    }, "My agents"), /*#__PURE__*/React.createElement(Hero, {
      name: "AI Stocks Trader",
      glyph: "yield",
      color: "var(--cat-yield)",
      tint: "color-mix(in oklab, var(--cat-yield) 12%, transparent)",
      status: "live",
      session: "SESSION 6D 4H LEFT",
      editing: editing,
      onEdit: () => setEditing(v => !v),
      sub: "trade-agent-04-7 \xB7 ERC-8004 #340612 \xB7 session key 0x7a41\u2026c8e2",
      extraAction: /*#__PURE__*/React.createElement(Button, {
        variant: "secondary",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "key",
          size: 15
        })
      }, "Renew session")
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        ...mono,
        letterSpacing: 0,
        marginBottom: 4
      }
    }, "New entries stop 12 hours before the session ends; open positions still exit."), /*#__PURE__*/React.createElement(MetricRow, {
      items: [{
        label: "Delegated",
        value: "500 USDT"
      }, {
        label: "Execution model",
        value: "Runner hunter",
        note: "LLM model: 0gm-1.0-35b-a3b · 0G Compute"
      }, {
        label: "PnL since hire",
        value: "+12.84 USDT",
        tone: "profit",
        note: "+2.57%"
      }, {
        label: "Win rate",
        value: "64%",
        note: "24/38 wins · gross"
      }, {
        label: "Open positions",
        value: "2 / 3",
        note: "1 slot free"
      }]
    }), editing ? /*#__PURE__*/React.createElement(EditPanel, {
      onCancel: () => setEditing(false)
    }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(TabBar, {
      tab: tab,
      setTab: setTab
    }), tab === "Open Positions" ? /*#__PURE__*/React.createElement(OpenTable, {
      rows: OPEN
    }) : null, tab === "Closed Positions" ? /*#__PURE__*/React.createElement(ClosedTable, null) : null, tab === "Run log" ? /*#__PURE__*/React.createElement(Panel, {
      title: "Run log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement(RunFeed, {
      runs: RUNS
    })) : null, tab === "CMC x402" ? /*#__PURE__*/React.createElement(CmcPanel, null) : null));
  }
  Object.assign(window, {
    AiTradeDetail
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/AiTradeDetail.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/App.jsx
try { (() => {
(function () {
  function App() {
    const [route, setRoute] = React.useState(location.hash ? location.hash.slice(1) : "/");
    const [connected, setConnected] = React.useState(true);
    const [hiring, setHiring] = React.useState(null);
    const [hired, setHired] = React.useState(window.HIRED);
    const [empty, setEmpty] = React.useState(false);
    const [sheet, setSheet] = React.useState(false);
    React.useEffect(() => {
      const onResize = () => setSheet(window.innerWidth < 720);
      onResize();
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }, []);
    const go = r => {
      setRoute(r);
      history.replaceState(null, "", "#" + r);
      window.scrollTo(0, 0);
    };
    const agentFrom = prefix => (window.AGENTS || []).find(a => a.id === route.slice(prefix.length)) || (window.AGENTS || [])[0];
    let screen = null;
    const detailScreen = route.startsWith("/my/") ? (hired.find(h => h.id === route.slice(4)) || {}).detail : null;
    if (detailScreen) {
      const C = window[detailScreen];
      screen = C ? /*#__PURE__*/React.createElement(C, {
        go: () => go("/my")
      }) : null;
    } else if (route.startsWith("/agentic/")) {
      const w = route.slice(9),
        e = (window.AGENTIC_WALLETS || []).find(x => x.wallet === w.toLowerCase());
      const C = window[e ? e.component : "AgenticTradeDetail"];
      screen = /*#__PURE__*/React.createElement(C, {
        key: w,
        go: go,
        wallet: w
      });
    } else if (route.startsWith("/agent/")) screen = /*#__PURE__*/React.createElement(window.AgentDetailScreen, {
      agent: agentFrom("/agent/"),
      go: go,
      onHire: setHiring
    });else if (route.startsWith("/my/")) screen = /*#__PURE__*/React.createElement(window.HiredAgentScreen, {
      agent: {
        ...agentFrom("/my/"),
        ...(hired.find(h => h.id === route.slice(4)) || {})
      },
      go: go
    });else if (route === "/my") screen = /*#__PURE__*/React.createElement(window.MyAgentsScreen, {
      go: go,
      hired: hired,
      empty: empty,
      setEmpty: setEmpty,
      onRevoke: id => setHired(hired.filter(h => h.id !== id))
    });else if (route.startsWith("/deploy/")) screen = /*#__PURE__*/React.createElement(window.DeployAgentScreen, {
      key: route,
      kind: route.slice(8),
      go: go
    });else if (route === "/list-your-agent") screen = /*#__PURE__*/React.createElement(window.ListAgentScreen, {
      go: go
    });else screen = /*#__PURE__*/React.createElement(window.MarketplaceScreen, {
      go: go,
      onHire: setHiring
    });
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-page"
    }, /*#__PURE__*/React.createElement(window.KitHeader, {
      route: route,
      go: go,
      connected: connected,
      onConnect: () => setConnected(true)
    }), screen, hiring && /*#__PURE__*/React.createElement(window.HireFlow, {
      agent: hiring,
      sheet: sheet,
      onClose: () => setHiring(null),
      onDone: () => {
        setHiring(null);
        setEmpty(false);
        go("/my");
      }
    }));
  }
  class KitBoundary extends React.Component {
    constructor(p) {
      super(p);
      this.state = {
        failed: false
      };
    }
    static getDerivedStateFromError() {
      return {
        failed: true
      };
    }
    componentDidCatch() {}
    render() {
      return this.state.failed ? null : this.props.children;
    }
  }
  const rootEl = document.getElementById("root");
  const KIT_DEPS = ["KitHeader", "MarketplaceScreen", "DeployAgentSection", "DeployAgentScreen", "AgentDetailScreen", "HireFlow", "MyAgentsScreen", "HiredAgentScreen", "ListAgentScreen", "AiTradeDetail", "AgenticTradeDetail", "AgenticDeployModal", "ObserveAgenticWallet", "AgenticScheduleDetail", "AgenticDcaDetail", "ScheduleDetail", "DcaDetail", "SmartPortfolioDetail", "AGENTS", "HIRED"];
  const DS_DEPS = ["Icon", "Button", "Input", "IconButton", "AgentCard", "CATEGORY_LIST", "Category", "Modal", "Select", "Toast", "Checkbox", "SegmentedToggle"];
  function kitReady() {
    const ns = window.Ds4lphaMarketplaceDesignSystem_2fcb39;
    if (!ns) return false;
    if (DS_DEPS.some(n => ns[n] === undefined)) return false;
    return !KIT_DEPS.some(n => window[n] === undefined);
  }
  function mountKit() {
    const el = document.getElementById("root");
    if (!el) return;
    if (!kitReady()) {
      setTimeout(mountKit, 16);
      return;
    }
    if (!el.__kitRoot) el.__kitRoot = ReactDOM.createRoot(el);
    el.__kitRoot.render(/*#__PURE__*/React.createElement(KitBoundary, null, /*#__PURE__*/React.createElement(App, null)));
  }
  window.__mountKit = mountKit;
  mountKit();
})();
if (window.__mountKit) window.__mountKit();
document.addEventListener("DOMContentLoaded", function () {
  if (window.__mountKit) window.__mountKit();
});
window.addEventListener("load", function () {
  if (window.__mountKit) window.__mountKit();
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/App.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/CompoundExplainer.jsx
try { (() => {
(function () {
  const SCENES = [{
    t: 0,
    title: "Your position stays exactly where it is",
    body: "One position on the pool, between a lower and an upper price. This agent never moves that range."
  }, {
    t: 1600,
    title: "Swap fees pile up outside the position",
    body: "Fees the pool pays you sit uncollected next to the position. Uncollected fees earn nothing."
  }, {
    t: 3300,
    title: "It waits until the fees beat the gas",
    body: "Compounding costs three on-chain submissions, so nothing happens until the unclaimed fees clear your floor."
  }, {
    t: 4900,
    title: "Floor cleared",
    body: "Fees are now worth more than the cost of putting them to work."
  }, {
    t: 6400,
    title: "Collect, balance, add back in",
    body: "One pass: collect the fees, swap only the part needed to match the pool ratio, then add them into the same position."
  }, {
    t: 8200,
    title: "Same range, more liquidity",
    body: "Your range is untouched and your position is now larger, so the next fees are bigger. Then it starts over."
  }];
  const TOTAL = 10000;
  const CLEAR_AT = 4900,
    RUN_AT = 6400,
    DONE_AT = 7900;
  const X0 = 96,
    X1 = 560,
    N = 170,
    VW = 700,
    VH = 292;
  const y = p => 246 - (p - 598) * (196 / 40);
  const LP = "var(--cat-lp)";
  const LO = 606,
    HI = 626,
    FLOOR = 0.002,
    PEAK = 0.0021;
  const STEPS3 = [{
    t: RUN_AT,
    l: "COLLECT"
  }, {
    t: RUN_AT + 500,
    l: "BALANCE"
  }, {
    t: RUN_AT + 1000,
    l: "ADD"
  }];
  function CompoundExplainer({
    pair = "BNB / USDT",
    protocol = "Thena"
  }) {
    const [e, setE] = React.useState(0);
    const [playing, setPlaying] = React.useState(true);
    const [pts, setPts] = React.useState(() => new Array(N).fill(y(616)));
    const st = React.useRef({
      e: 0,
      cur: y(616),
      last: 0,
      playing: true,
      seed: 0
    });
    st.current.playing = playing;
    React.useEffect(() => {
      let raf;
      const loop = ts => {
        const s = st.current;
        const dt = s.last ? Math.min(64, ts - s.last) : 16;
        s.last = ts;
        if (s.playing) s.e = (s.e + dt) % TOTAL;
        s.seed += dt / 1000;
        const jitter = Math.sin(s.seed * 2.2) * 2.6 + Math.sin(s.seed * 5.9) * 1.3 + Math.sin(s.seed * 15.1) * 0.5;
        s.cur += (y(616 + jitter) - s.cur) * 0.12;
        setPts(prev => {
          const nx = prev.slice(1);
          nx.push(s.cur);
          return nx;
        });
        setE(s.e);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    }, []);
    const sceneIdx = SCENES.reduce((acc, s, i) => e >= s.t ? i : acc, 0);
    const scene = SCENES[sceneIdx];
    const jump = i => {
      const t = SCENES[i].t + 1;
      st.current.e = t;
      setE(t);
    };
    const drain = e >= RUN_AT ? Math.min(1, (e - RUN_AT) / 900) : 0;
    const accrue = e < CLEAR_AT ? FLOOR * e / CLEAR_AT : FLOOR + (PEAK - FLOOR) * (e - CLEAR_AT) / (RUN_AT - CLEAR_AT);
    const fees = e < RUN_AT ? accrue : PEAK * (1 - drain) + 0.00028 * Math.max(0, (e - DONE_AT) / (TOTAL - DONE_AT));
    const cleared = fees >= FLOOR;
    const liq = e >= RUN_AT + 900 ? 1.014 : 1.0;
    const barH = 150,
      barY = 62,
      barX = 34,
      barW = 18;
    const fh = Math.min(1, fees / 0.0026) * barH;
    const floorY = barY + barH - FLOOR / 0.0026 * barH;
    const path = pts.map((py, i) => `${(X0 + i * (X1 - X0) / (N - 1)).toFixed(1)},${py.toFixed(1)}`).join(" ");
    const headY = pts[pts.length - 1];
    const FILLS = [{
      t: CLEAR_AT,
      tone: "warn",
      text: "Unclaimed fees 0.0020 BNB",
      sub: "floor cleared · compound queued"
    }, {
      t: RUN_AT + 1000,
      tone: "lp",
      text: "Compounded 0.0021 BNB",
      sub: "same range · liquidity +1.4%"
    }];
    const pulse = FILLS.find(f => e >= f.t && e < f.t + 650);
    const feed = FILLS.filter(f => e >= f.t);
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 20px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, "How this agent works"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, pair, " \xB7 ", protocol), /*#__PURE__*/React.createElement("button", {
      onClick: () => setPlaying(p => !p),
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-muted)",
        background: "none",
        border: "1px solid var(--line-2)",
        borderRadius: 999,
        padding: "3px 10px",
        cursor: "pointer"
      }
    }, playing ? "Pause" : "Play"))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "8px 12px 0"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${VW} ${VH}`,
      style: {
        display: "block",
        width: "100%",
        height: "auto"
      }
    }, /*#__PURE__*/React.createElement("text", {
      x: X0,
      y: 26,
      style: {
        font: "var(--type-mono-xs)",
        fill: "var(--profit)"
      }
    }, "IN RANGE \xB7 LIQUIDITY \xD7", liq.toFixed(3)), /*#__PURE__*/React.createElement("rect", {
      x: barX,
      y: barY,
      width: barW,
      height: barH,
      rx: "3",
      fill: "var(--surface-sunken)",
      stroke: "var(--line-1)"
    }), /*#__PURE__*/React.createElement("rect", {
      x: barX,
      y: barY + barH - fh,
      width: barW,
      height: fh,
      rx: "3",
      fill: cleared ? "var(--warn)" : LP,
      opacity: cleared ? 0.9 : 0.65,
      style: {
        transition: "fill .4s ease"
      }
    }), /*#__PURE__*/React.createElement("line", {
      x1: barX - 6,
      y1: floorY,
      x2: barX + barW + 6,
      y2: floorY,
      stroke: "var(--ink-3)",
      strokeWidth: "1",
      strokeDasharray: "3 3"
    }), /*#__PURE__*/React.createElement("text", {
      x: barX + barW + 10,
      y: floorY + 4,
      style: {
        font: "var(--type-mono-xs)",
        fill: "var(--text-subtle)"
      }
    }, "FLOOR"), /*#__PURE__*/React.createElement("text", {
      x: barX,
      y: barY - 10,
      style: {
        font: "var(--type-mono-xs)",
        fill: cleared ? "var(--warn)" : "var(--text-muted)"
      }
    }, fees.toFixed(4)), /*#__PURE__*/React.createElement("text", {
      x: barX,
      y: barY + barH + 18,
      style: {
        font: "var(--type-mono-xs)",
        fill: "var(--text-subtle)"
      }
    }, "FEES"), /*#__PURE__*/React.createElement("rect", {
      x: X0,
      y: y(HI),
      width: X1 - X0,
      height: y(LO) - y(HI),
      fill: "var(--cat-lp-tint)"
    }), /*#__PURE__*/React.createElement("line", {
      x1: X0,
      y1: y(HI),
      x2: X1,
      y2: y(HI),
      stroke: LP,
      strokeWidth: "2",
      strokeLinecap: "round"
    }), /*#__PURE__*/React.createElement("line", {
      x1: X0,
      y1: y(LO),
      x2: X1,
      y2: y(LO),
      stroke: LP,
      strokeWidth: "2",
      strokeLinecap: "round"
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 + 12,
      y: y(HI) + 4,
      style: {
        font: "var(--type-mono-xs)",
        fill: LP
      }
    }, "$", HI), /*#__PURE__*/React.createElement("text", {
      x: X1 + 12,
      y: y(LO) + 4,
      style: {
        font: "var(--type-mono-xs)",
        fill: LP
      }
    }, "$", LO), /*#__PURE__*/React.createElement("text", {
      x: X0 + 8,
      y: y(LO) - 8,
      style: {
        font: "var(--type-mono-xs)",
        fill: LP
      }
    }, "YOUR RANGE \xB7 UNCHANGED"), /*#__PURE__*/React.createElement("polyline", {
      points: path,
      fill: "none",
      stroke: "var(--brand)",
      strokeWidth: "1.8",
      strokeLinejoin: "round"
    }), pulse && /*#__PURE__*/React.createElement("circle", {
      cx: barX + barW / 2,
      cy: barY + barH - fh,
      r: 8 + (e - pulse.t) / 650 * 26,
      fill: "none",
      stroke: pulse.tone === "warn" ? "var(--warn)" : LP,
      strokeWidth: "1.5",
      opacity: 1 - (e - pulse.t) / 650
    }), /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: "4.5",
      fill: "var(--brand)"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: "11",
      fill: "none",
      stroke: "var(--brand-line)"
    }), /*#__PURE__*/React.createElement("g", null, STEPS3.map((s, i) => {
      const on = e >= s.t && e < DONE_AT + 400;
      return /*#__PURE__*/React.createElement("g", {
        key: s.l,
        style: {
          opacity: on ? 1 : 0.22,
          transition: "opacity .3s ease"
        }
      }, /*#__PURE__*/React.createElement("rect", {
        x: X0 + i * 118,
        y: 272 - 22,
        width: 104,
        height: 20,
        rx: "4",
        fill: on ? "var(--cat-lp-tint)" : "none",
        stroke: on ? LP : "var(--line-1)"
      }), /*#__PURE__*/React.createElement("text", {
        x: X0 + i * 118 + 52,
        y: 272 - 8,
        textAnchor: "middle",
        style: {
          font: "var(--type-mono-xs)",
          fill: on ? LP : "var(--text-subtle)"
        }
      }, s.l));
    })))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        padding: "4px 20px 0",
        flexWrap: "wrap"
      }
    }, feed.map(f => /*#__PURE__*/React.createElement("span", {
      key: f.t,
      style: {
        display: "inline-flex",
        gap: 8,
        alignItems: "baseline",
        font: "var(--type-mono-xs)",
        padding: "5px 10px",
        borderRadius: "var(--radius-sm)",
        border: `1px solid ${f.tone === "warn" ? "var(--warn-tint)" : "var(--cat-lp-tint)"}`,
        background: f.tone === "warn" ? "var(--warn-tint)" : "var(--cat-lp-tint)",
        color: "var(--ink-1)"
      }
    }, f.text, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, f.sub)))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 20,
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "STEP ", sceneIdx + 1, " / ", SCENES.length), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, scene.title), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "70ch",
        textWrap: "pretty"
      }
    }, scene.body)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${SCENES.length},1fr)`,
        gap: 6,
        padding: "0 20px 20px"
      }
    }, SCENES.map((s, i) => /*#__PURE__*/React.createElement("button", {
      key: s.t,
      onClick: () => jump(i),
      title: s.title,
      style: {
        height: 3,
        borderRadius: 999,
        border: "none",
        padding: 0,
        cursor: "pointer",
        background: i === sceneIdx ? "var(--brand)" : "var(--line-2)",
        transition: "background .3s ease"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "1px solid var(--line-1)",
        padding: "14px 20px",
        display: "flex",
        gap: 24,
        flexWrap: "wrap",
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "FEE FLOOR 0.002 BNB"), /*#__PURE__*/React.createElement("span", null, "NEVER MOVES YOUR RANGE"), /*#__PURE__*/React.createElement("span", null, "PAUSES WHILE OUT OF RANGE")));
  }
  Object.assign(window, {
    CompoundExplainer
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/CompoundExplainer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/DcaDetail-standalone.jsx
try { (() => {
/* TradFi · Auto DCA agent detail. Round-based: a base order opens each round, DCA orders
   fill one price-drop step below the previous fill, and a take-profit on the average cost
   closes the round. Current round + ongoing-orders ladder, round history, order history, chart. */
(function () {
  const {
    Icon,
    Button,
    mono,
    kicker,
    card,
    Panel,
    Stepper,
    Field,
    EditGrid,
    EditFooter,
    Hero,
    RunFeed,
    MetricRow,
    SegmentedToggle
  } = window.TradeKit;
  const TOKEN = "SPCXB";
  const TOKEN_LOGO = window.__resources && window.__resources.pBstocks || ((window.__resources&&window.__resources["a_protocols_bstocks_png"])||"../../assets/protocols/bstocks.png");
  const CFG = {
    base: 100,
    dca: 100,
    max: 8,
    step: 1,
    tp: 1.5,
    sl: null
  };
  const PRICE_NOW = 117.64;
  const FILLED = 3; // base + DCA #1, #2
  const FIRST = 120.40;
  const f2 = n => n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const f6 = n => n.toFixed(6);
  const pct = (a, b) => {
    const p = (a - b) / b * 100;
    return (p >= 0 ? "+" : "") + p.toFixed(2) + "%";
  };

  /* Ladder: base at FIRST, each DCA one step below the previous fill. */
  const LADDER = Array.from({
    length: CFG.max + 1
  }, (_, i) => {
    const price = FIRST * Math.pow(1 - CFG.step / 100, i);
    const usdt = i === 0 ? CFG.base : CFG.dca;
    return {
      i,
      label: i === 0 ? "Base order" : "DCA order #" + i,
      price,
      usdt,
      qty: usdt / price,
      filled: i < FILLED
    };
  });
  const filled = LADDER.filter(o => o.filled);
  const SPENT = filled.reduce((a, o) => a + o.usdt, 0);
  const QTY = filled.reduce((a, o) => a + o.qty, 0);
  const AVG = SPENT / QTY;
  const TP_PRICE = AVG * (1 + CFG.tp / 100);
  const TOTAL = CFG.base + CFG.dca * CFG.max;
  const ROUNDS = [{
    n: 6,
    closed: "2026-09-23 18:42:10",
    dur: "6h 12m",
    filled: 4,
    pnl: 6.12,
    exit: "TP"
  }, {
    n: 5,
    closed: "2026-09-22 21:05:33",
    dur: "1d 2h",
    filled: 7,
    pnl: 11.84,
    exit: "TP"
  }, {
    n: 4,
    closed: "2026-09-21 15:30:02",
    dur: "3h 48m",
    filled: 1,
    pnl: 1.51,
    exit: "TP"
  }, {
    n: 3,
    closed: "2026-09-21 09:12:47",
    dur: "9h 20m",
    filled: 5,
    pnl: 8.94,
    exit: "TP"
  }, {
    n: 2,
    closed: "2026-09-20 22:40:18",
    dur: "2d 4h",
    filled: 8,
    pnl: -18.06,
    exit: "SL"
  }, {
    n: 1,
    closed: "2026-09-18 16:02:55",
    dur: "1h 31m",
    filled: 0,
    pnl: 1.50,
    exit: "TP"
  }];
  const REALISED = ROUNDS.reduce((a, r) => a + r.pnl, 0);
  const PER_PAGE = 3;
  const ORDERS = [{
    t: "2026-09-24 11:08:41",
    round: 7,
    kind: "DCA #2",
    side: "Buy",
    price: LADDER[2].price,
    qty: LADDER[2].qty,
    usdt: 100,
    tx: "0x5e1a…c902"
  }, {
    t: "2026-09-24 07:52:19",
    round: 7,
    kind: "DCA #1",
    side: "Buy",
    price: LADDER[1].price,
    qty: LADDER[1].qty,
    usdt: 100,
    tx: "0x91bd…04e7"
  }, {
    t: "2026-09-24 02:15:06",
    round: 7,
    kind: "Base",
    side: "Buy",
    price: LADDER[0].price,
    qty: LADDER[0].qty,
    usdt: 100,
    tx: "0x2c74…ab31"
  }, {
    t: "2026-09-23 18:42:10",
    round: 6,
    kind: "Take profit",
    side: "Sell",
    price: 122.31,
    qty: 4.139210,
    usdt: 506.25,
    tx: "0xd3f0…7c18"
  }, {
    t: "2026-09-23 16:20:44",
    round: 6,
    kind: "DCA #4",
    side: "Buy",
    price: 116.94,
    qty: 0.855139,
    usdt: 100,
    tx: "0x7a02…e5d9"
  }, {
    t: "2026-09-23 15:02:31",
    round: 6,
    kind: "DCA #3",
    side: "Buy",
    price: 118.12,
    qty: 0.846597,
    usdt: 100,
    tx: "0x04c9…3fa2"
  }];
  const PRICE = [120.4, 120.9, 120.2, 119.6, 119.2, 119.5, 119.0, 118.4, 118.0, 118.3, 117.9, 117.5, 117.8, 117.64];
  const FILL_AT = {
    0: 0,
    4: 1,
    8: 2
  };
  const RUNS = [{
    id: "d-3120",
    tone: "ok",
    label: "DCA order #2 filled",
    counts: "Round 7 · 3 of 9 orders filled",
    time: "4 hours ago",
    meta: "24 Sep 2026, 11:08:41 · Run d-3120",
    raw: "dca-filled;index=2",
    events: [{
      stage: "ladder",
      t: "0.3",
      code: "step reached",
      token: TOKEN,
      reason: "Price fell 1.00% below DCA #1 fill. Next order due."
    }, {
      stage: "buy",
      t: "3.1",
      code: "committed",
      token: TOKEN,
      reason: "100 USDT filled for " + f6(LADDER[2].qty) + " " + TOKEN + " at " + f2(LADDER[2].price) + "."
    }, {
      stage: "take profit",
      t: "3.4",
      code: "re-quoted",
      token: TOKEN,
      reason: "Average cost now " + f2(AVG) + ". Take profit moved to " + f2(TP_PRICE) + " (+1.5%)."
    }]
  }, {
    id: "d-3102",
    tone: "ok",
    label: "Round 6 closed at take profit",
    counts: "+6.12 USDT · 4 DCA orders filled",
    time: "17 hours ago",
    meta: "23 Sep 2026, 18:42:10 · Run d-3102",
    raw: "round-closed;tp",
    events: [{
      stage: "take profit",
      t: "0.2",
      code: "tp hit",
      token: TOKEN,
      reason: "Price reached 122.31, +1.5% over the round average."
    }, {
      stage: "sell",
      t: "2.9",
      code: "committed",
      token: TOKEN,
      reason: "4.139210 " + TOKEN + " sold for 506.25 USDT."
    }]
  }];
  function TokenMark({
    size = 22
  }) {
    return /*#__PURE__*/React.createElement("img", {
      src: TOKEN_LOGO,
      alt: "",
      style: {
        width: size,
        height: size,
        borderRadius: 999,
        flex: "0 0 auto",
        background: "var(--raised-3)"
      }
    });
  }
  function Stat({
    label,
    value,
    align,
    tone
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8,
        justifyItems: align === "end" ? "end" : "start",
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, label), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-mono)",
        color: tone === "profit" ? "var(--profit)" : tone === "loss" ? "var(--loss)" : "var(--ink-1)",
        textAlign: align === "end" ? "right" : "left"
      }
    }, value));
  }
  function CurrentRound({
    onOpen
  }) {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        padding: "18px 22px 20px",
        display: "grid",
        gap: 18,
        marginBottom: 18
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-md, 15px)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "Current round"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        padding: "4px 8px",
        borderRadius: 999,
        border: "1px solid var(--line-1)"
      }
    }, "ROUND 7"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: onOpen,
      style: {
        marginLeft: "auto",
        cursor: "pointer",
        background: "none",
        border: "none",
        padding: 0,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--cat-yield)"
      }
    }, "Ongoing")), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: onOpen,
      style: {
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "none",
        border: "none",
        padding: 0,
        textAlign: "left"
      }
    }, /*#__PURE__*/React.createElement(TokenMark, null), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, TOKEN, " / USDT"), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        display: "flex",
        alignItems: "center",
        gap: 8,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f2(PRICE_NOW), /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-right",
      size: 13
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0,1fr))",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(Stat, {
      label: "Average entry price",
      value: f2(AVG) + " USDT"
    }), /*#__PURE__*/React.createElement(Stat, {
      label: "Take profit price",
      value: f2(TP_PRICE) + " USDT"
    }), /*#__PURE__*/React.createElement(Stat, {
      label: "Stop loss price",
      value: "-- USDT"
    }), /*#__PURE__*/React.createElement(Stat, {
      label: "Volume",
      align: "end",
      value: f6(QTY) + " " + TOKEN + " (≈ " + f2(QTY * PRICE_NOW) + " USDT)"
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8,
        paddingTop: 14,
        borderTop: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 3,
        height: 8
      }
    }, LADDER.map(o => /*#__PURE__*/React.createElement("i", {
      key: o.i,
      style: {
        flex: 1,
        borderRadius: 2,
        background: o.filled ? "var(--cat-yield)" : "var(--raised-3)"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap",
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "BASE + ", FILLED - 1, " OF ", CFG.max, " DCA ORDERS FILLED"))));
  }
  function OngoingOrders() {
    const rows = [{
      tp: true,
      price: TP_PRICE
    }, {
      entry: true,
      price: AVG
    }].concat(LADDER).sort((p, q) => q.price - p.price);
    const nowIdx = rows.findIndex(r => !r.tp && !r.entry && r.price < PRICE_NOW);
    const Dot = ({
      kind
    }) => /*#__PURE__*/React.createElement("span", {
      style: {
        width: 18,
        height: 18,
        borderRadius: 999,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "var(--surface-card)",
        border: "1.5px solid " + (kind === "tp" ? "var(--profit)" : kind === "entry" ? "var(--ink-2)" : kind === "done" ? "var(--text-subtle)" : "var(--line-2, var(--line-1))"),
        color: kind === "tp" ? "var(--profit)" : "var(--text-subtle)",
        font: "var(--weight-medium) 10px/1 var(--font-sans)"
      }
    }, kind === "done" ? "✓" : kind === "tp" ? "▲" : kind === "entry" ? "●" : "");
    const item = (r, k) => {
      if (r.entry) return /*#__PURE__*/React.createElement("div", {
        key: k,
        style: {
          display: "grid",
          gridTemplateColumns: "18px minmax(0,1fr)",
          gap: 12,
          alignItems: "center",
          paddingBottom: 18
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          borderTop: "1px dotted var(--cat-yield)",
          marginLeft: 9
        }
      }), /*#__PURE__*/React.createElement("span", {
        style: {
          justifySelf: "start",
          display: "grid",
          gap: 4,
          padding: "8px 12px",
          borderRadius: "var(--radius-sm)",
          background: "color-mix(in oklab, var(--cat-yield) 14%, var(--surface-card))",
          border: "1px solid var(--cat-yield)"
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)",
          color: "var(--ink-1)"
        }
      }, "Entry price"), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, f2(r.price), " USDT")));
      const kind = r.tp ? "tp" : r.entry ? "entry" : r.filled ? "done" : "pending";
      const title = r.tp ? "Take-profit order" : r.entry ? "Entry price" : r.label;
      const line = r.tp ? `Sell ${f6(QTY)} ${TOKEN} at ${f2(r.price)} USDT (${pct(r.price, PRICE_NOW)})` : r.entry ? `Average cost ${f2(r.price)} USDT (${pct(r.price, PRICE_NOW)})` : `Buy ${f6(r.qty)} ${TOKEN} at ${f2(r.price)} USDT (${pct(r.price, PRICE_NOW)})`;
      return /*#__PURE__*/React.createElement("div", {
        key: k,
        style: {
          display: "grid",
          gridTemplateColumns: "18px minmax(0,1fr)",
          gap: 12,
          paddingBottom: 18
        }
      }, /*#__PURE__*/React.createElement(Dot, {
        kind: kind
      }), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "grid",
          gap: 5
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: r.tp ? "var(--profit)" : kind === "pending" ? "var(--text-muted)" : "var(--ink-1)"
        }
      }, title, kind === "done" ? /*#__PURE__*/React.createElement("span", {
        style: {
          ...mono,
          marginLeft: 8
        }
      }, "FILLED") : null), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-mono)",
          color: r.tp ? "var(--profit)" : "var(--text-subtle)"
        }
      }, line)));
    };
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Ongoing",
      right: /*#__PURE__*/React.createElement("span", {
        style: mono
      }, "ROUND 7 \xB7 STEP ", CFG.step, "% \xB7 TP ", CFG.tp, "%")
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        padding: "18px 20px 2px"
      }
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        position: "absolute",
        left: 28,
        top: 28,
        bottom: 30,
        borderLeft: "1px dashed var(--line-2, var(--line-1))"
      }
    }), rows.map((r, k) => /*#__PURE__*/React.createElement(React.Fragment, {
      key: k
    }, k === nowIdx ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "18px minmax(0,1fr)",
        gap: 12,
        alignItems: "center",
        paddingBottom: 18
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        borderTop: "1px dotted var(--text-subtle)",
        marginLeft: 9
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "start",
        display: "grid",
        gap: 4,
        padding: "8px 12px",
        borderRadius: "var(--radius-sm)",
        background: "var(--raised-3, var(--surface-sunken))",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "Current price"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f2(PRICE_NOW), " USDT"))) : null, item(r, "r" + k)))));
  }
  const f4 = n => n.toFixed(4);
  const OR_COLS = "minmax(0,1.1fr) minmax(0,1fr) minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.2fr) 72px";
  function OrdersTable() {
    const rows = [{
      name: "Take profit",
      state: "resting",
      price: f4(TP_PRICE) + " – " + f4(TP_PRICE * 1.005) + " USDT",
      usdt: 0,
      qty: QTY,
      tx: true
    }].concat(LADDER.map(o => ({
      name: o.i === 0 ? "Base order" : "DCA #" + o.i,
      state: o.filled ? "filled" : "pending",
      price: f4(o.price) + " USDT",
      usdt: o.filled ? o.usdt : 0,
      qty: o.filled ? o.qty : 0,
      tx: o.filled
    })));
    const cell = {
      font: "var(--weight-medium) var(--text-sm)/1.4 var(--font-sans)",
      color: "var(--ink-1)"
    };
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Orders",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 14
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: OR_COLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Order"), /*#__PURE__*/React.createElement("span", null, "State"), /*#__PURE__*/React.createElement("span", null, "Price"), /*#__PURE__*/React.createElement("span", null, "USDT"), /*#__PURE__*/React.createElement("span", null, TOKEN), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Actions")), rows.map(r => /*#__PURE__*/React.createElement("div", {
      key: r.name,
      className: "fl-row",
      style: {
        gridTemplateColumns: OR_COLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...cell,
        fontWeight: "var(--weight-semibold)"
      }
    }, r.name), /*#__PURE__*/React.createElement("span", {
      style: {
        ...cell,
        fontWeight: "var(--weight-regular)",
        color: r.state === "filled" ? "var(--text-muted)" : "var(--ink-1)"
      }
    }, r.state), /*#__PURE__*/React.createElement("span", {
      style: cell
    }, r.price), /*#__PURE__*/React.createElement("span", {
      style: cell
    }, r.usdt ? f2(r.usdt) : 0, " USDT"), /*#__PURE__*/React.createElement("span", {
      style: cell
    }, r.qty ? f6(r.qty) : 0, " ", TOKEN), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, r.tx ? /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx") : /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, "\u2014")))));
  }
  function RoundHistory() {
    const [page, setPage] = React.useState(0);
    const [open, setOpen] = React.useState(null);
    const pages = Math.ceil(ROUNDS.length / PER_PAGE);
    const list = ROUNDS.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
    const pageBtn = on => ({
      cursor: "pointer",
      minWidth: 28,
      height: 28,
      borderRadius: 6,
      border: "none",
      background: on ? "var(--raised-3, var(--surface-sunken))" : "transparent",
      color: on ? "var(--ink-1)" : "var(--text-subtle)",
      font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)"
    });
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Round history",
      right: /*#__PURE__*/React.createElement("span", {
        style: mono
      }, ROUNDS.length, " COMPLETED \xB7 REALISED ", /*#__PURE__*/React.createElement("span", {
        style: {
          color: REALISED >= 0 ? "var(--profit)" : "var(--loss)"
        }
      }, REALISED >= 0 ? "+" : "", f2(REALISED), " USDT"))
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "0 20px"
      }
    }, list.map(r => {
      const isOpen = open === r.n;
      return /*#__PURE__*/React.createElement("div", {
        key: r.n,
        style: {
          borderBottom: "1px solid var(--line-1)",
          padding: "16px 0"
        }
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => setOpen(isOpen ? null : r.n),
        style: {
          cursor: "pointer",
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: "none",
          border: "none",
          padding: 0,
          marginBottom: 14
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-semibold) var(--text-sm)/1 var(--font-sans)",
          color: "var(--ink-1)"
        }
      }, "Round ", r.n), /*#__PURE__*/React.createElement("span", {
        style: {
          ...mono,
          padding: "3px 7px",
          borderRadius: 999,
          border: "1px solid " + (r.exit === "TP" ? "var(--profit)" : "var(--loss)"),
          color: r.exit === "TP" ? "var(--profit)" : "var(--loss)"
        }
      }, r.exit === "TP" ? "TAKE PROFIT" : "STOP LOSS"), /*#__PURE__*/React.createElement("span", {
        style: {
          marginLeft: "auto",
          display: "flex",
          alignItems: "center",
          gap: 8,
          ...mono
        }
      }, r.closed, /*#__PURE__*/React.createElement("span", {
        style: {
          display: "grid",
          placeItems: "center",
          transform: isOpen ? "rotate(90deg)" : "none",
          transition: "transform 120ms"
        }
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 12
      })))), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0,1fr))",
          gap: 16
        }
      }, /*#__PURE__*/React.createElement(Stat, {
        label: "Duration",
        value: r.dur
      }), /*#__PURE__*/React.createElement(Stat, {
        label: "Filled DCA orders",
        value: String(r.filled)
      }), /*#__PURE__*/React.createElement(Stat, {
        label: "Max DCA orders",
        value: String(CFG.max)
      }), /*#__PURE__*/React.createElement(Stat, {
        label: "Round PnL",
        align: "end",
        tone: r.pnl >= 0 ? "profit" : "loss",
        value: (r.pnl >= 0 ? "+" : "") + f2(r.pnl) + " USDT"
      })), isOpen ? /*#__PURE__*/React.createElement("div", {
        style: {
          marginTop: 14,
          padding: "12px 14px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: "1px solid var(--line-1)",
          display: "grid",
          gap: 8
        }
      }, Array.from({
        length: r.filled + 1
      }, (_, i) => /*#__PURE__*/React.createElement("div", {
        key: i,
        style: {
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)",
          color: "var(--text-muted)"
        }
      }, /*#__PURE__*/React.createElement("span", null, i === 0 ? "Base order" : "DCA order #" + i), /*#__PURE__*/React.createElement("span", null, "Buy ", CFG.dca, " USDT \xB7 filled"))), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          paddingTop: 8,
          borderTop: "1px solid var(--line-1)",
          font: "var(--weight-medium) var(--text-xs)/1.3 var(--font-mono)",
          color: r.pnl >= 0 ? "var(--profit)" : "var(--loss)"
        }
      }, /*#__PURE__*/React.createElement("span", null, r.exit === "TP" ? "Take-profit sell" : "Stop-loss sell"), /*#__PURE__*/React.createElement("span", null, (CFG.base + r.filled * CFG.dca + r.pnl).toFixed(2), " USDT"))) : null);
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 4,
        padding: "12px 16px"
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: page === 0,
      onClick: () => setPage(page - 1),
      style: {
        ...pageBtn(false),
        opacity: page === 0 ? 0.35 : 1
      }
    }, "\u2039"), Array.from({
      length: pages
    }, (_, i) => /*#__PURE__*/React.createElement("button", {
      key: i,
      type: "button",
      onClick: () => setPage(i),
      style: pageBtn(i === page)
    }, i + 1)), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: page === pages - 1,
      onClick: () => setPage(page + 1),
      style: {
        ...pageBtn(false),
        opacity: page === pages - 1 ? 0.35 : 1
      }
    }, "\u203A")));
  }
  const OCOLS = "minmax(0,1.3fr) 70px minmax(0,1fr) 64px minmax(0,1fr) minmax(0,1.2fr) minmax(0,1fr) 72px";
  function OrderHistory() {
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Order history",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 14
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: OCOLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Time"), /*#__PURE__*/React.createElement("span", null, "Round"), /*#__PURE__*/React.createElement("span", null, "Order"), /*#__PURE__*/React.createElement("span", null, "Side"), /*#__PURE__*/React.createElement("span", null, "Price"), /*#__PURE__*/React.createElement("span", null, "Amount"), /*#__PURE__*/React.createElement("span", null, "Value"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Tx")), ORDERS.map(o => /*#__PURE__*/React.createElement("div", {
      key: o.tx,
      className: "fl-row",
      style: {
        gridTemplateColumns: OCOLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)",
        color: "var(--text-muted)"
      }
    }, o.t), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, o.round), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, o.kind), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: o.side === "Buy" ? "var(--profit)" : "var(--loss)"
      }
    }, o.side), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f2(o.price)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f6(o.qty), " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, TOKEN)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f2(o.usdt), " USDT"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx")))));
  }

  /* Round price with the ladder drawn in: TP and average cost lines, pending DCA levels, fills. */
  function LadderChart() {
    const w = 720,
      h = 200;
    const pending = LADDER.filter(o => !o.filled).slice(0, 3);
    const lo = Math.min(...PRICE, ...pending.map(o => o.price)) - 0.4,
      hi = Math.max(...PRICE, TP_PRICE) + 0.4;
    const x = i => i / (PRICE.length - 1) * w;
    const y = v => h - (v - lo) / (hi - lo) * h;
    const d = PRICE.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const key = (c, t, dash) => /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 14,
        borderTop: `1.5px ${dash ? "dashed" : "solid"} ${c}`
      }
    }), t);
    return /*#__PURE__*/React.createElement(Panel, {
      title: TOKEN + " / USDT · round 7",
      right: /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, f2(PRICE_NOW), " USDT"),
      style: {
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "14px 16px 12px"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${w} ${h}`,
      preserveAspectRatio: "none",
      style: {
        width: "100%",
        height: 210,
        display: "block"
      }
    }, /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(TP_PRICE),
      y2: y(TP_PRICE),
      stroke: "var(--profit)",
      strokeDasharray: "5 4",
      vectorEffect: "non-scaling-stroke"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(AVG),
      y2: y(AVG),
      stroke: "var(--ink-2)",
      strokeDasharray: "5 4",
      vectorEffect: "non-scaling-stroke"
    }), pending.map(o => /*#__PURE__*/React.createElement("line", {
      key: o.i,
      x1: "0",
      x2: w,
      y1: y(o.price),
      y2: y(o.price),
      stroke: "var(--cat-yield)",
      strokeDasharray: "2 4",
      opacity: "0.7",
      vectorEffect: "non-scaling-stroke"
    })), /*#__PURE__*/React.createElement("path", {
      d: d,
      fill: "none",
      stroke: "var(--brand)",
      strokeWidth: "1.6",
      vectorEffect: "non-scaling-stroke"
    }), Object.keys(FILL_AT).map(k => /*#__PURE__*/React.createElement("circle", {
      key: k,
      cx: x(+k),
      cy: y(PRICE[+k]),
      r: "4",
      fill: "var(--cat-yield)",
      stroke: "var(--surface-card)",
      strokeWidth: "1.5"
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginTop: 8,
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "02:15 \xB7 BASE"), /*#__PURE__*/React.createElement("span", null, "07:52 \xB7 DCA #1"), /*#__PURE__*/React.createElement("span", null, "11:08 \xB7 DCA #2"), /*#__PURE__*/React.createElement("span", null, "NOW")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 18,
        flexWrap: "wrap",
        marginTop: 12,
        paddingTop: 10,
        borderTop: "1px solid var(--line-1)"
      }
    }, key("var(--profit)", "TAKE PROFIT " + f2(TP_PRICE), true), key("var(--ink-2)", "AVERAGE COST " + f2(AVG), true), key("var(--cat-yield)", "NEXT DCA " + f2(pending[0].price), true), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 999,
        background: "var(--cat-yield)"
      }
    }), "FILL"))));
  }
  function EditPanel({
    onCancel
  }) {
    const [step, setStep] = React.useState(CFG.step);
    const [tp, setTp] = React.useState(CFG.tp);
    const [slOn, setSlOn] = React.useState(false);
    const [sl, setSl] = React.useState(15);
    const [slip, setSlip] = React.useState(1);
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        padding: "20px 22px 22px",
        display: "grid",
        gap: 20
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Auto DCA"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)",
        color: "var(--text-muted)",
        margin: 0
      }
    }, "Changes apply from the next order. Order sizes and max DCA orders are locked while a round is open.")), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 4
    }, /*#__PURE__*/React.createElement(Field, {
      label: "Price drop steps"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: step,
      suffix: "%",
      min: 0.5,
      max: 20,
      step: 0.5,
      onChange: setStep
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Take profit"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: tp,
      suffix: "%",
      min: 0.5,
      max: 50,
      step: 0.5,
      onChange: setTp
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Stop loss",
      check: true,
      checked: slOn,
      onCheck: setSlOn
    }, slOn ? /*#__PURE__*/React.createElement(Stepper, {
      value: sl,
      suffix: "%",
      min: 1,
      max: 90,
      onChange: setSl
    }) : null), /*#__PURE__*/React.createElement(Field, {
      label: "Slippage tolerance"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: slip,
      suffix: "%",
      min: 0.5,
      max: 5,
      step: 0.5,
      onChange: setSlip
    }))), /*#__PURE__*/React.createElement(EditFooter, {
      onCancel: onCancel
    }));
  }
  function DcaDetail({
    go
  }) {
    const [tab, setTab] = React.useState("Orders");
    const [editing, setEditing] = React.useState(false);
    const [showChart, setShowChart] = React.useState(false);
    const unreal = QTY * PRICE_NOW - SPENT;
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: go
    }, "My agents"), /*#__PURE__*/React.createElement(Hero, {
      name: "Auto DCA · " + TOKEN,
      glyph: "yield",
      color: "var(--cat-yield)",
      tint: "color-mix(in oklab, var(--cat-yield) 12%, transparent)",
      status: "live",
      session: "SESSION 6D 02H LEFT",
      editing: editing,
      onEdit: () => setEditing(v => !v),
      sub: "dca-agent-01-4 \xB7 ERC-8004 #340712",
      extraAction: /*#__PURE__*/React.createElement(Button, {
        variant: "secondary",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "key",
          size: 15
        })
      }, "Renew session")
    }), /*#__PURE__*/React.createElement(MetricRow, {
      items: [{
        label: "Total capital",
        value: f2(TOTAL) + " USDT"
      }, {
        label: "Execution model",
        value: "TradFi - Auto DCA"
      }, {
        label: "PnL since hire",
        value: "+11.85 USDT",
        tone: "profit",
        note: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "var(--profit)"
          }
        }, "+10.5%")
      }, {
        label: "Average price",
        value: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "#A1A1A1"
          }
        }, "116.5 USDT"),
        tone: "loss",
        note: "10 " + TOKEN
      }, {
        label: "Market price",
        value: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "#A1A1A1"
          }
        }, f2(PRICE_NOW), " USDT")
      }]
    }), editing ? /*#__PURE__*/React.createElement(EditPanel, {
      onCancel: () => setEditing(false)
    }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(CurrentRound, {
      onOpen: () => setTab("Ongoing")
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        marginBottom: 16,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tab,
      onChange: setTab,
      options: ["Orders", "Ongoing", "Rounds", "Order history", "Run log"]
    }), tab !== "Run log" ? /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: showChart ? "secondary" : "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "yield",
        size: 14
      }),
      onClick: () => setShowChart(!showChart)
    }, showChart ? "Hide chart" : "Show chart")) : null), tab !== "Run log" && showChart ? /*#__PURE__*/React.createElement(LadderChart, null) : null, tab === "Orders" ? /*#__PURE__*/React.createElement(OrdersTable, null) : null, tab === "Ongoing" ? /*#__PURE__*/React.createElement(OngoingOrders, null) : null, tab === "Rounds" ? /*#__PURE__*/React.createElement(RoundHistory, null) : null, tab === "Order history" ? /*#__PURE__*/React.createElement(OrderHistory, null) : null, tab === "Run log" ? /*#__PURE__*/React.createElement(Panel, {
      title: "Run log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement(RunFeed, {
      runs: RUNS,
      filters: ["All cycles", "Succeeded", "Buys", "Sells"]
    })) : null));
  }
  Object.assign(window, {
    DcaDetail
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/DcaDetail-standalone.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/DcaDetail.jsx
try { (() => {
/* TradFi · Auto DCA agent detail. Round-based: a base order opens each round, DCA orders
   fill one price-drop step below the previous fill, and a take-profit on the average cost
   closes the round. Current round + ongoing-orders ladder, round history, order history, chart. */
(function () {
  const {
    Icon,
    Button,
    mono,
    kicker,
    card,
    Panel,
    Stepper,
    Field,
    EditGrid,
    EditFooter,
    Hero,
    RunFeed,
    MetricRow,
    SegmentedToggle
  } = window.TradeKit;
  const TOKEN = "SPCXB";
  const TOKEN_LOGO = window.__resources && window.__resources.pBstocks || ((window.__resources&&window.__resources["a_protocols_bstocks_png"])||"../../assets/protocols/bstocks.png");
  const CFG = {
    base: 100,
    dca: 100,
    max: 8,
    step: 1,
    tp: 1.5,
    sl: null
  };
  const PRICE_NOW = 117.64;
  const FILLED = 3; // base + DCA #1, #2
  const FIRST = 120.40;
  const f2 = n => n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const f6 = n => n.toFixed(6);
  const pct = (a, b) => {
    const p = (a - b) / b * 100;
    return (p >= 0 ? "+" : "") + p.toFixed(2) + "%";
  };

  /* Ladder: base at FIRST, each DCA one step below the previous fill. */
  const LADDER = Array.from({
    length: CFG.max + 1
  }, (_, i) => {
    const price = FIRST * Math.pow(1 - CFG.step / 100, i);
    const usdt = i === 0 ? CFG.base : CFG.dca;
    return {
      i,
      label: i === 0 ? "Base order" : "DCA order #" + i,
      price,
      usdt,
      qty: usdt / price,
      filled: i < FILLED
    };
  });
  const filled = LADDER.filter(o => o.filled);
  const SPENT = filled.reduce((a, o) => a + o.usdt, 0);
  const QTY = filled.reduce((a, o) => a + o.qty, 0);
  const AVG = SPENT / QTY;
  const TP_PRICE = AVG * (1 + CFG.tp / 100);
  const TOTAL = CFG.base + CFG.dca * CFG.max;
  const ROUNDS = [{
    n: 6,
    closed: "2026-09-23 18:42:10",
    dur: "6h 12m",
    filled: 4,
    pnl: 6.12,
    exit: "TP"
  }, {
    n: 5,
    closed: "2026-09-22 21:05:33",
    dur: "1d 2h",
    filled: 7,
    pnl: 11.84,
    exit: "TP"
  }, {
    n: 4,
    closed: "2026-09-21 15:30:02",
    dur: "3h 48m",
    filled: 1,
    pnl: 1.51,
    exit: "TP"
  }, {
    n: 3,
    closed: "2026-09-21 09:12:47",
    dur: "9h 20m",
    filled: 5,
    pnl: 8.94,
    exit: "TP"
  }, {
    n: 2,
    closed: "2026-09-20 22:40:18",
    dur: "2d 4h",
    filled: 8,
    pnl: -18.06,
    exit: "SL"
  }, {
    n: 1,
    closed: "2026-09-18 16:02:55",
    dur: "1h 31m",
    filled: 0,
    pnl: 1.50,
    exit: "TP"
  }];
  const REALISED = ROUNDS.reduce((a, r) => a + r.pnl, 0);
  const PER_PAGE = 3;
  const ORDERS = [{
    t: "2026-09-24 11:08:41",
    round: 7,
    kind: "DCA #2",
    side: "Buy",
    price: LADDER[2].price,
    qty: LADDER[2].qty,
    usdt: 100,
    tx: "0x5e1a…c902"
  }, {
    t: "2026-09-24 07:52:19",
    round: 7,
    kind: "DCA #1",
    side: "Buy",
    price: LADDER[1].price,
    qty: LADDER[1].qty,
    usdt: 100,
    tx: "0x91bd…04e7"
  }, {
    t: "2026-09-24 02:15:06",
    round: 7,
    kind: "Base",
    side: "Buy",
    price: LADDER[0].price,
    qty: LADDER[0].qty,
    usdt: 100,
    tx: "0x2c74…ab31"
  }, {
    t: "2026-09-23 18:42:10",
    round: 6,
    kind: "Take profit",
    side: "Sell",
    price: 122.31,
    qty: 4.139210,
    usdt: 506.25,
    tx: "0xd3f0…7c18"
  }, {
    t: "2026-09-23 16:20:44",
    round: 6,
    kind: "DCA #4",
    side: "Buy",
    price: 116.94,
    qty: 0.855139,
    usdt: 100,
    tx: "0x7a02…e5d9"
  }, {
    t: "2026-09-23 15:02:31",
    round: 6,
    kind: "DCA #3",
    side: "Buy",
    price: 118.12,
    qty: 0.846597,
    usdt: 100,
    tx: "0x04c9…3fa2"
  }];
  const PRICE = [120.4, 120.9, 120.2, 119.6, 119.2, 119.5, 119.0, 118.4, 118.0, 118.3, 117.9, 117.5, 117.8, 117.64];
  const FILL_AT = {
    0: 0,
    4: 1,
    8: 2
  };
  const RUNS = [{
    id: "d-3120",
    tone: "ok",
    label: "DCA order #2 filled",
    counts: "Round 7 · 3 of 9 orders filled",
    time: "4 hours ago",
    meta: "24 Sep 2026, 11:08:41 · Run d-3120",
    raw: "dca-filled;index=2",
    events: [{
      stage: "ladder",
      t: "0.3",
      code: "step reached",
      token: TOKEN,
      reason: "Price fell 1.00% below DCA #1 fill. Next order due."
    }, {
      stage: "buy",
      t: "3.1",
      code: "committed",
      token: TOKEN,
      reason: "100 USDT filled for " + f6(LADDER[2].qty) + " " + TOKEN + " at " + f2(LADDER[2].price) + "."
    }, {
      stage: "take profit",
      t: "3.4",
      code: "re-quoted",
      token: TOKEN,
      reason: "Average cost now " + f2(AVG) + ". Take profit moved to " + f2(TP_PRICE) + " (+1.5%)."
    }]
  }, {
    id: "d-3102",
    tone: "ok",
    label: "Round 6 closed at take profit",
    counts: "+6.12 USDT · 4 DCA orders filled",
    time: "17 hours ago",
    meta: "23 Sep 2026, 18:42:10 · Run d-3102",
    raw: "round-closed;tp",
    events: [{
      stage: "take profit",
      t: "0.2",
      code: "tp hit",
      token: TOKEN,
      reason: "Price reached 122.31, +1.5% over the round average."
    }, {
      stage: "sell",
      t: "2.9",
      code: "committed",
      token: TOKEN,
      reason: "4.139210 " + TOKEN + " sold for 506.25 USDT."
    }]
  }];
  function TokenMark({
    size = 22
  }) {
    return /*#__PURE__*/React.createElement("img", {
      src: TOKEN_LOGO,
      alt: "",
      style: {
        width: size,
        height: size,
        borderRadius: 999,
        flex: "0 0 auto",
        background: "var(--raised-3)"
      }
    });
  }
  function Stat({
    label,
    value,
    align,
    tone
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8,
        justifyItems: align === "end" ? "end" : "start",
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, label), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-mono)",
        color: tone === "profit" ? "var(--profit)" : tone === "loss" ? "var(--loss)" : "var(--ink-1)",
        textAlign: align === "end" ? "right" : "left"
      }
    }, value));
  }
  function CurrentRound({
    onOpen
  }) {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        padding: "18px 22px 20px",
        display: "grid",
        gap: 18,
        marginBottom: 18
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-md, 15px)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "Current round"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        padding: "4px 8px",
        borderRadius: 999,
        border: "1px solid var(--line-1)"
      }
    }, "ROUND 7"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: onOpen,
      style: {
        marginLeft: "auto",
        cursor: "pointer",
        background: "none",
        border: "none",
        padding: 0,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--cat-yield)"
      }
    }, "Ongoing")), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: onOpen,
      style: {
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "none",
        border: "none",
        padding: 0,
        textAlign: "left"
      }
    }, /*#__PURE__*/React.createElement(TokenMark, null), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, TOKEN, " / USDT"), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        display: "flex",
        alignItems: "center",
        gap: 8,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f2(PRICE_NOW), /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-right",
      size: 13
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0,1fr))",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(Stat, {
      label: "Average entry price",
      value: f2(AVG) + " USDT"
    }), /*#__PURE__*/React.createElement(Stat, {
      label: "Take profit price",
      value: f2(TP_PRICE) + " USDT"
    }), /*#__PURE__*/React.createElement(Stat, {
      label: "Stop loss price",
      value: "-- USDT"
    }), /*#__PURE__*/React.createElement(Stat, {
      label: "Volume",
      align: "end",
      value: f6(QTY) + " " + TOKEN + " (≈ " + f2(QTY * PRICE_NOW) + " USDT)"
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8,
        paddingTop: 14,
        borderTop: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 3,
        height: 8
      }
    }, LADDER.map(o => /*#__PURE__*/React.createElement("i", {
      key: o.i,
      style: {
        flex: 1,
        borderRadius: 2,
        background: o.filled ? "var(--cat-yield)" : "var(--raised-3)"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap",
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "BASE + ", FILLED - 1, " OF ", CFG.max, " DCA ORDERS FILLED"))));
  }
  function OngoingOrders() {
    const rows = [{
      tp: true,
      price: TP_PRICE
    }, {
      entry: true,
      price: AVG
    }].concat(LADDER).sort((p, q) => q.price - p.price);
    const nowIdx = rows.findIndex(r => !r.tp && !r.entry && r.price < PRICE_NOW);
    const Dot = ({
      kind
    }) => /*#__PURE__*/React.createElement("span", {
      style: {
        width: 18,
        height: 18,
        borderRadius: 999,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "var(--surface-card)",
        border: "1.5px solid " + (kind === "tp" ? "var(--profit)" : kind === "entry" ? "var(--ink-2)" : kind === "done" ? "var(--text-subtle)" : "var(--line-2, var(--line-1))"),
        color: kind === "tp" ? "var(--profit)" : "var(--text-subtle)",
        font: "var(--weight-medium) 10px/1 var(--font-sans)"
      }
    }, kind === "done" ? "✓" : kind === "tp" ? "▲" : kind === "entry" ? "●" : "");
    const item = (r, k) => {
      if (r.entry) return /*#__PURE__*/React.createElement("div", {
        key: k,
        style: {
          display: "grid",
          gridTemplateColumns: "18px minmax(0,1fr)",
          gap: 12,
          alignItems: "center",
          paddingBottom: 18
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          borderTop: "1px dotted var(--cat-yield)",
          marginLeft: 9
        }
      }), /*#__PURE__*/React.createElement("span", {
        style: {
          justifySelf: "start",
          display: "grid",
          gap: 4,
          padding: "8px 12px",
          borderRadius: "var(--radius-sm)",
          background: "color-mix(in oklab, var(--cat-yield) 14%, var(--surface-card))",
          border: "1px solid var(--cat-yield)"
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)",
          color: "var(--ink-1)"
        }
      }, "Entry price"), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, f2(r.price), " USDT")));
      const kind = r.tp ? "tp" : r.entry ? "entry" : r.filled ? "done" : "pending";
      const title = r.tp ? "Take-profit order" : r.entry ? "Entry price" : r.label;
      const line = r.tp ? `Sell ${f6(QTY)} ${TOKEN} at ${f2(r.price)} USDT (${pct(r.price, PRICE_NOW)})` : r.entry ? `Average cost ${f2(r.price)} USDT (${pct(r.price, PRICE_NOW)})` : `Buy ${f6(r.qty)} ${TOKEN} at ${f2(r.price)} USDT (${pct(r.price, PRICE_NOW)})`;
      return /*#__PURE__*/React.createElement("div", {
        key: k,
        style: {
          display: "grid",
          gridTemplateColumns: "18px minmax(0,1fr)",
          gap: 12,
          paddingBottom: 18
        }
      }, /*#__PURE__*/React.createElement(Dot, {
        kind: kind
      }), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "grid",
          gap: 5
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: r.tp ? "var(--profit)" : kind === "pending" ? "var(--text-muted)" : "var(--ink-1)"
        }
      }, title, kind === "done" ? /*#__PURE__*/React.createElement("span", {
        style: {
          ...mono,
          marginLeft: 8
        }
      }, "FILLED") : null), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-mono)",
          color: r.tp ? "var(--profit)" : "var(--text-subtle)"
        }
      }, line)));
    };
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Ongoing",
      right: /*#__PURE__*/React.createElement("span", {
        style: mono
      }, "ROUND 7 \xB7 STEP ", CFG.step, "% \xB7 TP ", CFG.tp, "%")
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        padding: "18px 20px 2px"
      }
    }, /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        position: "absolute",
        left: 28,
        top: 28,
        bottom: 30,
        borderLeft: "1px dashed var(--line-2, var(--line-1))"
      }
    }), rows.map((r, k) => /*#__PURE__*/React.createElement(React.Fragment, {
      key: k
    }, k === nowIdx ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "18px minmax(0,1fr)",
        gap: 12,
        alignItems: "center",
        paddingBottom: 18
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        borderTop: "1px dotted var(--text-subtle)",
        marginLeft: 9
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "start",
        display: "grid",
        gap: 4,
        padding: "8px 12px",
        borderRadius: "var(--radius-sm)",
        background: "var(--raised-3, var(--surface-sunken))",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "Current price"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f2(PRICE_NOW), " USDT"))) : null, item(r, "r" + k)))));
  }
  const f4 = n => n.toFixed(4);
  const OR_COLS = "minmax(0,1.1fr) minmax(0,1fr) minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.2fr) 72px";
  function OrdersTable() {
    const rows = [{
      name: "Take profit",
      state: "resting",
      price: f4(TP_PRICE) + " – " + f4(TP_PRICE * 1.005) + " USDT",
      usdt: 0,
      qty: QTY,
      tx: true
    }].concat(LADDER.map(o => ({
      name: o.i === 0 ? "Base order" : "DCA #" + o.i,
      state: o.filled ? "filled" : "pending",
      price: f4(o.price) + " USDT",
      usdt: o.filled ? o.usdt : 0,
      qty: o.filled ? o.qty : 0,
      tx: o.filled
    })));
    const cell = {
      font: "var(--weight-medium) var(--text-sm)/1.4 var(--font-sans)",
      color: "var(--ink-1)"
    };
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Orders",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 14
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: OR_COLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Order"), /*#__PURE__*/React.createElement("span", null, "State"), /*#__PURE__*/React.createElement("span", null, "Price"), /*#__PURE__*/React.createElement("span", null, "USDT"), /*#__PURE__*/React.createElement("span", null, TOKEN), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Actions")), rows.map(r => /*#__PURE__*/React.createElement("div", {
      key: r.name,
      className: "fl-row",
      style: {
        gridTemplateColumns: OR_COLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...cell,
        fontWeight: "var(--weight-semibold)"
      }
    }, r.name), /*#__PURE__*/React.createElement("span", {
      style: {
        ...cell,
        fontWeight: "var(--weight-regular)",
        color: r.state === "filled" ? "var(--text-muted)" : "var(--ink-1)"
      }
    }, r.state), /*#__PURE__*/React.createElement("span", {
      style: cell
    }, r.price), /*#__PURE__*/React.createElement("span", {
      style: cell
    }, r.usdt ? f2(r.usdt) : 0, " USDT"), /*#__PURE__*/React.createElement("span", {
      style: cell
    }, r.qty ? f6(r.qty) : 0, " ", TOKEN), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, r.tx ? /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx") : /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, "\u2014")))));
  }
  function RoundHistory() {
    const [page, setPage] = React.useState(0);
    const [open, setOpen] = React.useState(null);
    const pages = Math.ceil(ROUNDS.length / PER_PAGE);
    const list = ROUNDS.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
    const pageBtn = on => ({
      cursor: "pointer",
      minWidth: 28,
      height: 28,
      borderRadius: 6,
      border: "none",
      background: on ? "var(--raised-3, var(--surface-sunken))" : "transparent",
      color: on ? "var(--ink-1)" : "var(--text-subtle)",
      font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)"
    });
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Round history",
      right: /*#__PURE__*/React.createElement("span", {
        style: mono
      }, ROUNDS.length, " COMPLETED \xB7 REALISED ", /*#__PURE__*/React.createElement("span", {
        style: {
          color: REALISED >= 0 ? "var(--profit)" : "var(--loss)"
        }
      }, REALISED >= 0 ? "+" : "", f2(REALISED), " USDT"))
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "0 20px"
      }
    }, list.map(r => {
      const isOpen = open === r.n;
      return /*#__PURE__*/React.createElement("div", {
        key: r.n,
        style: {
          borderBottom: "1px solid var(--line-1)",
          padding: "16px 0"
        }
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => setOpen(isOpen ? null : r.n),
        style: {
          cursor: "pointer",
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: "none",
          border: "none",
          padding: 0,
          marginBottom: 14
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-semibold) var(--text-sm)/1 var(--font-sans)",
          color: "var(--ink-1)"
        }
      }, "Round ", r.n), /*#__PURE__*/React.createElement("span", {
        style: {
          ...mono,
          padding: "3px 7px",
          borderRadius: 999,
          border: "1px solid " + (r.exit === "TP" ? "var(--profit)" : "var(--loss)"),
          color: r.exit === "TP" ? "var(--profit)" : "var(--loss)"
        }
      }, r.exit === "TP" ? "TAKE PROFIT" : "STOP LOSS"), /*#__PURE__*/React.createElement("span", {
        style: {
          marginLeft: "auto",
          display: "flex",
          alignItems: "center",
          gap: 8,
          ...mono
        }
      }, r.closed, /*#__PURE__*/React.createElement("span", {
        style: {
          display: "grid",
          placeItems: "center",
          transform: isOpen ? "rotate(90deg)" : "none",
          transition: "transform 120ms"
        }
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 12
      })))), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0,1fr))",
          gap: 16
        }
      }, /*#__PURE__*/React.createElement(Stat, {
        label: "Duration",
        value: r.dur
      }), /*#__PURE__*/React.createElement(Stat, {
        label: "Filled DCA orders",
        value: String(r.filled)
      }), /*#__PURE__*/React.createElement(Stat, {
        label: "Max DCA orders",
        value: String(CFG.max)
      }), /*#__PURE__*/React.createElement(Stat, {
        label: "Round PnL",
        align: "end",
        tone: r.pnl >= 0 ? "profit" : "loss",
        value: (r.pnl >= 0 ? "+" : "") + f2(r.pnl) + " USDT"
      })), isOpen ? /*#__PURE__*/React.createElement("div", {
        style: {
          marginTop: 14,
          padding: "12px 14px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: "1px solid var(--line-1)",
          display: "grid",
          gap: 8
        }
      }, Array.from({
        length: r.filled + 1
      }, (_, i) => /*#__PURE__*/React.createElement("div", {
        key: i,
        style: {
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)",
          color: "var(--text-muted)"
        }
      }, /*#__PURE__*/React.createElement("span", null, i === 0 ? "Base order" : "DCA order #" + i), /*#__PURE__*/React.createElement("span", null, "Buy ", CFG.dca, " USDT \xB7 filled"))), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          paddingTop: 8,
          borderTop: "1px solid var(--line-1)",
          font: "var(--weight-medium) var(--text-xs)/1.3 var(--font-mono)",
          color: r.pnl >= 0 ? "var(--profit)" : "var(--loss)"
        }
      }, /*#__PURE__*/React.createElement("span", null, r.exit === "TP" ? "Take-profit sell" : "Stop-loss sell"), /*#__PURE__*/React.createElement("span", null, (CFG.base + r.filled * CFG.dca + r.pnl).toFixed(2), " USDT"))) : null);
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 4,
        padding: "12px 16px"
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: page === 0,
      onClick: () => setPage(page - 1),
      style: {
        ...pageBtn(false),
        opacity: page === 0 ? 0.35 : 1
      }
    }, "\u2039"), Array.from({
      length: pages
    }, (_, i) => /*#__PURE__*/React.createElement("button", {
      key: i,
      type: "button",
      onClick: () => setPage(i),
      style: pageBtn(i === page)
    }, i + 1)), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: page === pages - 1,
      onClick: () => setPage(page + 1),
      style: {
        ...pageBtn(false),
        opacity: page === pages - 1 ? 0.35 : 1
      }
    }, "\u203A")));
  }
  const OCOLS = "minmax(0,1.3fr) 70px minmax(0,1fr) 64px minmax(0,1fr) minmax(0,1.2fr) minmax(0,1fr) 72px";
  function OrderHistory() {
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Order history",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 14
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: OCOLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Time"), /*#__PURE__*/React.createElement("span", null, "Round"), /*#__PURE__*/React.createElement("span", null, "Order"), /*#__PURE__*/React.createElement("span", null, "Side"), /*#__PURE__*/React.createElement("span", null, "Price"), /*#__PURE__*/React.createElement("span", null, "Amount"), /*#__PURE__*/React.createElement("span", null, "Value"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Tx")), ORDERS.map(o => /*#__PURE__*/React.createElement("div", {
      key: o.tx,
      className: "fl-row",
      style: {
        gridTemplateColumns: OCOLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)",
        color: "var(--text-muted)"
      }
    }, o.t), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, o.round), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, o.kind), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: o.side === "Buy" ? "var(--profit)" : "var(--loss)"
      }
    }, o.side), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f2(o.price)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f6(o.qty), " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, TOKEN)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f2(o.usdt), " USDT"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx")))));
  }

  /* Round price with the ladder drawn in: TP and average cost lines, pending DCA levels, fills. */
  function LadderChart() {
    const w = 720,
      h = 200;
    const pending = LADDER.filter(o => !o.filled).slice(0, 3);
    const lo = Math.min(...PRICE, ...pending.map(o => o.price)) - 0.4,
      hi = Math.max(...PRICE, TP_PRICE) + 0.4;
    const x = i => i / (PRICE.length - 1) * w;
    const y = v => h - (v - lo) / (hi - lo) * h;
    const d = PRICE.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const key = (c, t, dash) => /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 14,
        borderTop: `1.5px ${dash ? "dashed" : "solid"} ${c}`
      }
    }), t);
    return /*#__PURE__*/React.createElement(Panel, {
      title: TOKEN + " / USDT · round 7",
      right: /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, f2(PRICE_NOW), " USDT"),
      style: {
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "14px 16px 12px"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${w} ${h}`,
      preserveAspectRatio: "none",
      style: {
        width: "100%",
        height: 210,
        display: "block"
      }
    }, /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(TP_PRICE),
      y2: y(TP_PRICE),
      stroke: "var(--profit)",
      strokeDasharray: "5 4",
      vectorEffect: "non-scaling-stroke"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(AVG),
      y2: y(AVG),
      stroke: "var(--ink-2)",
      strokeDasharray: "5 4",
      vectorEffect: "non-scaling-stroke"
    }), pending.map(o => /*#__PURE__*/React.createElement("line", {
      key: o.i,
      x1: "0",
      x2: w,
      y1: y(o.price),
      y2: y(o.price),
      stroke: "var(--cat-yield)",
      strokeDasharray: "2 4",
      opacity: "0.7",
      vectorEffect: "non-scaling-stroke"
    })), /*#__PURE__*/React.createElement("path", {
      d: d,
      fill: "none",
      stroke: "var(--brand)",
      strokeWidth: "1.6",
      vectorEffect: "non-scaling-stroke"
    }), Object.keys(FILL_AT).map(k => /*#__PURE__*/React.createElement("circle", {
      key: k,
      cx: x(+k),
      cy: y(PRICE[+k]),
      r: "4",
      fill: "var(--cat-yield)",
      stroke: "var(--surface-card)",
      strokeWidth: "1.5"
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginTop: 8,
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "02:15 \xB7 BASE"), /*#__PURE__*/React.createElement("span", null, "07:52 \xB7 DCA #1"), /*#__PURE__*/React.createElement("span", null, "11:08 \xB7 DCA #2"), /*#__PURE__*/React.createElement("span", null, "NOW")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 18,
        flexWrap: "wrap",
        marginTop: 12,
        paddingTop: 10,
        borderTop: "1px solid var(--line-1)"
      }
    }, key("var(--profit)", "TAKE PROFIT " + f2(TP_PRICE), true), key("var(--ink-2)", "AVERAGE COST " + f2(AVG), true), key("var(--cat-yield)", "NEXT DCA " + f2(pending[0].price), true), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 999,
        background: "var(--cat-yield)"
      }
    }), "FILL"))));
  }
  function EditPanel({
    onCancel
  }) {
    const [step, setStep] = React.useState(CFG.step);
    const [tp, setTp] = React.useState(CFG.tp);
    const [slOn, setSlOn] = React.useState(false);
    const [sl, setSl] = React.useState(15);
    const [slip, setSlip] = React.useState(1);
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        padding: "20px 22px 22px",
        display: "grid",
        gap: 20
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Auto DCA"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)",
        color: "var(--text-muted)",
        margin: 0
      }
    }, "Changes apply from the next order. Order sizes and max DCA orders are locked while a round is open.")), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 4
    }, /*#__PURE__*/React.createElement(Field, {
      label: "Price drop steps"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: step,
      suffix: "%",
      min: 0.5,
      max: 20,
      step: 0.5,
      onChange: setStep
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Take profit"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: tp,
      suffix: "%",
      min: 0.5,
      max: 50,
      step: 0.5,
      onChange: setTp
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Stop loss",
      check: true,
      checked: slOn,
      onCheck: setSlOn
    }, slOn ? /*#__PURE__*/React.createElement(Stepper, {
      value: sl,
      suffix: "%",
      min: 1,
      max: 90,
      onChange: setSl
    }) : null), /*#__PURE__*/React.createElement(Field, {
      label: "Slippage tolerance"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: slip,
      suffix: "%",
      min: 0.5,
      max: 5,
      step: 0.5,
      onChange: setSlip
    }))), /*#__PURE__*/React.createElement(EditFooter, {
      onCancel: onCancel
    }));
  }
  function DcaDetail({
    go
  }) {
    const [tab, setTab] = React.useState("Orders");
    const [editing, setEditing] = React.useState(false);
    const [showChart, setShowChart] = React.useState(false);
    const unreal = QTY * PRICE_NOW - SPENT;
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: go
    }, "My agents"), /*#__PURE__*/React.createElement(Hero, {
      name: "Auto DCA · " + TOKEN,
      glyph: "yield",
      color: "var(--cat-yield)",
      tint: "color-mix(in oklab, var(--cat-yield) 12%, transparent)",
      status: "live",
      session: "SESSION 6D 02H LEFT",
      editing: editing,
      onEdit: () => setEditing(v => !v),
      sub: "dca-agent-01-4 \xB7 ERC-8004 #340712",
      extraAction: /*#__PURE__*/React.createElement(Button, {
        variant: "secondary",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "key",
          size: 15
        })
      }, "Renew session")
    }), /*#__PURE__*/React.createElement(MetricRow, {
      items: [{
        label: "Total capital",
        value: f2(TOTAL) + " USDT"
      }, {
        label: "Execution model",
        value: "TradFi - Auto DCA"
      }, {
        label: "PnL since hire",
        value: "+11.85 USDT",
        tone: "profit",
        note: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "var(--profit)"
          }
        }, "+10.5%")
      }, {
        label: "Average price",
        value: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "#A1A1A1"
          }
        }, "116.5 USDT"),
        tone: "loss",
        note: "10 " + TOKEN
      }, {
        label: "Market price",
        value: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "#A1A1A1"
          }
        }, f2(PRICE_NOW), " USDT")
      }]
    }), editing ? /*#__PURE__*/React.createElement(EditPanel, {
      onCancel: () => setEditing(false)
    }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(CurrentRound, {
      onOpen: () => setTab("Ongoing")
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        marginBottom: 16,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tab,
      onChange: setTab,
      options: ["Orders", "Ongoing", "Rounds", "Order history", "Run log"]
    }), tab !== "Run log" ? /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: showChart ? "secondary" : "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "yield",
        size: 14
      }),
      onClick: () => setShowChart(!showChart)
    }, showChart ? "Hide chart" : "Show chart")) : null), tab !== "Run log" && showChart ? /*#__PURE__*/React.createElement(LadderChart, null) : null, tab === "Orders" ? /*#__PURE__*/React.createElement(OrdersTable, null) : null, tab === "Ongoing" ? /*#__PURE__*/React.createElement(OngoingOrders, null) : null, tab === "Rounds" ? /*#__PURE__*/React.createElement(RoundHistory, null) : null, tab === "Order history" ? /*#__PURE__*/React.createElement(OrderHistory, null) : null, tab === "Run log" ? /*#__PURE__*/React.createElement(Panel, {
      title: "Run log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement(RunFeed, {
      runs: RUNS,
      filters: ["All cycles", "Succeeded", "Buys", "Sells"]
    })) : null));
  }
  Object.assign(window, {
    DcaDetail,
    DcaParts: {
      CurrentRound,
      OngoingOrders,
      OrdersTable,
      RoundHistory,
      OrderHistory,
      LadderChart,
      RUNS,
      TOKEN,
      TOKEN_LOGO,
      QTY,
      SPENT,
      PRICE_NOW,
      f2,
      f6
    }
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/DcaDetail.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/DcaExplainer.jsx
try { (() => {
(function () {
  /* TradFi · Auto DCA explainer. Mirrors the deploy form's `dca` section: one bStock, total budget,
     buy trigger (interval / price drop / both), amount per cycle, extra buy on drop below the last fill,
     take profit + stop loss from the average cost, sell style, restart after take-profit. */
  const TOKEN = "SPCXB";
  const PER = 100,
    BUDGET = 1000,
    TP = 25,
    SL = 30,
    DIP = 5;
  const SCENES = [{
    t: 0,
    title: "You pick one bStock, a budget and a buy trigger",
    body: "100 USDT of " + TOKEN + " every day from a 1,000 USDT budget. The trigger can be a fixed interval, a price drop, or both."
  }, {
    t: 1200,
    title: "It buys a fixed amount every cycle",
    body: "Each cycle spends the same USDT inside your slippage cap, so more tokens come in when the price is lower."
  }, {
    t: 3050,
    title: "A drop below the last fill adds an extra buy",
    body: "When price falls 5% under the last fill, it adds one cycle right away instead of waiting for the next interval."
  }, {
    t: 4700,
    title: "Your average cost sets the exit lines",
    body: "Take profit sits 25% above your average cost and the stop 30% below it. Both lines move with every new buy."
  }, {
    t: 8100,
    title: "Take profit sells the position",
    body: "All at once, or in 4 tranches if you chose scale-out. The fill, the fees and the net result go in your log."
  }, {
    t: 9300,
    title: "Then the schedule starts again",
    body: "With restart on, a new cycle begins after the take-profit fills, and keeps going until the budget or your max cycles runs out."
  }];
  const TOTAL = 11800,
    SPAN = 10600;
  const KEYS = [[0, 101], [1200, 100], [2400, 97], [3100, 91.5], [3600, 92.2], [4800, 95], [6000, 104], [7200, 112], [8150, 123.1], [8700, 120.4], [9400, 119.5], [10600, 120.6]];
  const BUYS = [{
    t: 1200,
    kind: "interval"
  }, {
    t: 2400,
    kind: "interval"
  }, {
    t: 3100,
    kind: "dip"
  }, {
    t: 3600,
    kind: "interval"
  }, {
    t: 4800,
    kind: "interval"
  }, {
    t: 6000,
    kind: "interval"
  }, {
    t: 7200,
    kind: "interval"
  }].map(b => ({
    ...b,
    p: priceAt(b.t)
  }));
  const SELL_AT = 8150,
    RESTART_AT = 9400;
  const RESTART = {
    t: RESTART_AT,
    kind: "interval",
    p: priceAt(RESTART_AT)
  };
  function priceAt(t) {
    let k = 0;
    while (k < KEYS.length - 2 && t > KEYS[k + 1][0]) k++;
    const [t0, p0] = KEYS[k],
      [t1, p1] = KEYS[k + 1];
    const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    return p0 + (p1 - p0) * ((1 - Math.cos(u * Math.PI)) / 2) + Math.sin(t * 0.011) * 0.35 * Math.sin(u * Math.PI);
  }
  const VW = 700,
    VH = 292,
    X0 = 28,
    X1 = 452,
    RX = 492;
  const xT = t => X0 + Math.min(t, SPAN) / SPAN * (X1 - X0);
  const yP = p => 214 - (p - 86) * (170 / 44);
  const YELLOW = "var(--cat-yield)";
  const mono = {
    font: "var(--type-mono-xs)"
  };
  function DcaExplainer({
    protocol = "PancakeSwap v3"
  }) {
    const [e, setE] = React.useState(0);
    const [playing, setPlaying] = React.useState(true);
    const st = React.useRef({
      e: 0,
      last: 0,
      playing: true
    });
    st.current.playing = playing;
    React.useEffect(() => {
      let raf;
      const loop = ts => {
        const s = st.current;
        const dt = s.last ? Math.min(64, ts - s.last) : 16;
        s.last = ts;
        if (s.playing) s.e = (s.e + dt) % TOTAL;
        setE(s.e);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    }, []);
    const sceneIdx = SCENES.reduce((acc, s, i) => e >= s.t ? i : acc, 0);
    const scene = SCENES[sceneIdx];
    const jump = i => {
      const t = SCENES[i].t + 1;
      st.current.e = t;
      setE(t);
    };
    const sold = e >= SELL_AT;
    const restarted = e >= RESTART_AT;
    const cycle1 = BUYS.filter(b => e >= b.t);
    const open = sold ? restarted ? [RESTART] : [] : cycle1;
    const tokens = open.reduce((a, b) => a + PER / b.p, 0);
    const avg = open.length ? open.length * PER / tokens : null;
    const spent = (sold ? BUYS.length + (restarted ? 1 : 0) : cycle1.length) * PER;
    const c1Tokens = BUYS.reduce((a, b) => a + PER / b.p, 0);
    const c1Avg = BUYS.length * PER / c1Tokens;
    const proceeds = c1Tokens * priceAt(SELL_AT);
    const et = Math.min(e, SPAN);
    const pts = [];
    for (let t = 0; t <= et; t += 60) pts.push(`${xT(t).toFixed(1)},${yP(priceAt(t)).toFixed(1)}`);
    pts.push(`${xT(et).toFixed(1)},${yP(priceAt(et)).toFixed(1)}`);
    const hx = xT(et),
      hy = yP(priceAt(et));
    const FEED = [...BUYS.map((b, i) => ({
      t: b.t,
      tone: b.kind === "dip" ? "y" : "ok",
      text: b.kind === "dip" ? `Extra buy on −${DIP}% drop` : `Cycle ${i + 1 - (i > 2 ? 1 : 0)} · bought`,
      sub: `${PER} USDT at ${b.p.toFixed(2)} · ${(PER / b.p).toFixed(4)} ${TOKEN}`
    })), {
      t: SELL_AT,
      tone: "ok",
      text: `Take profit · sold ${c1Tokens.toFixed(4)} ${TOKEN}`,
      sub: `${proceeds.toFixed(0)} USDT back · +${TP}% on ${c1Avg.toFixed(2)} avg`
    }, {
      t: RESTART_AT,
      tone: "y",
      text: "Schedule restarted",
      sub: `cycle 1 · ${PER} USDT at ${RESTART.p.toFixed(2)}`
    }];
    const feed = FEED.filter(f => e >= f.t).slice(-2);
    const pulse = FEED.find(f => e >= f.t && e < f.t + 600);
    const tone = t => t === "ok" ? "var(--profit)" : YELLOW;
    const tint = t => t === "ok" ? "var(--live-tint)" : "var(--cat-yield-tint)";
    const lastFill = open.length ? open[open.length - 1].p : null;
    const tpP = avg ? avg * (1 + TP / 100) : null;
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 20px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, "How this agent works"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "TradFi \xB7 Auto DCA \xB7 ", protocol), /*#__PURE__*/React.createElement("button", {
      onClick: () => setPlaying(p => !p),
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-muted)",
        background: "none",
        border: "1px solid var(--line-2)",
        borderRadius: 999,
        padding: "3px 10px",
        cursor: "pointer"
      }
    }, playing ? "Pause" : "Play"))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "8px 12px 0"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${VW} ${VH}`,
      style: {
        display: "block",
        width: "100%",
        height: "auto"
      }
    }, /*#__PURE__*/React.createElement("text", {
      x: X0,
      y: 24,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, TOKEN, " / USDT"), BUYS.filter(b => b.kind === "interval").concat([RESTART]).map(b => /*#__PURE__*/React.createElement("line", {
      key: b.t,
      x1: xT(b.t),
      x2: xT(b.t),
      y1: 40,
      y2: 220,
      stroke: "var(--line-1)",
      strokeDasharray: "2 4"
    })), /*#__PURE__*/React.createElement("g", {
      style: {
        opacity: avg ? 1 : 0,
        transition: "opacity .4s ease"
      }
    }, /*#__PURE__*/React.createElement("g", {
      style: {
        transform: `translateY(${avg ? Math.max(yP(128) + 10, yP(tpP)) - yP(120) : 0}px)`,
        transition: "transform .6s var(--ease-out)"
      }
    }, /*#__PURE__*/React.createElement("line", {
      x1: X0,
      x2: X1,
      y1: yP(120),
      y2: yP(120),
      stroke: YELLOW,
      strokeWidth: "1.5",
      strokeDasharray: sold && !restarted ? "3 6" : undefined
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 - 2,
      y: yP(120) - 6,
      textAnchor: "end",
      style: {
        ...mono,
        fill: YELLOW
      }
    }, "TP +", TP, "%")), /*#__PURE__*/React.createElement("g", {
      style: {
        transform: `translateY(${avg ? yP(avg) - yP(96) : 0}px)`,
        transition: "transform .6s var(--ease-out)"
      }
    }, /*#__PURE__*/React.createElement("line", {
      x1: X0,
      x2: X1,
      y1: yP(96),
      y2: yP(96),
      stroke: "var(--line-3)",
      strokeWidth: "1",
      strokeDasharray: "4 4"
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 - 2,
      y: yP(96) - 6,
      textAnchor: "end",
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "AVG"))), lastFill && !sold && /*#__PURE__*/React.createElement("g", {
      style: {
        transform: `translateY(${yP(lastFill * (1 - DIP / 100)) - yP(90)}px)`,
        transition: "transform .6s var(--ease-out)"
      }
    }, /*#__PURE__*/React.createElement("line", {
      x1: X0,
      x2: X1,
      y1: yP(90),
      y2: yP(90),
      stroke: "var(--ink-4)",
      strokeWidth: "1",
      strokeDasharray: "1 4"
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 - 2,
      y: yP(90) + 14,
      textAnchor: "end",
      style: {
        ...mono,
        fill: "var(--ink-3)"
      }
    }, "\u2212", DIP, "% DIP")), /*#__PURE__*/React.createElement("polyline", {
      points: pts.join(" "),
      fill: "none",
      stroke: "var(--brand)",
      strokeWidth: "1.8",
      strokeLinejoin: "round"
    }), BUYS.concat([RESTART]).filter(b => e >= b.t).map(b => /*#__PURE__*/React.createElement("circle", {
      key: b.t,
      cx: xT(b.t),
      cy: yP(b.p),
      r: "4.5",
      fill: b.kind === "dip" ? YELLOW : "var(--ink-2)",
      stroke: "var(--surface-card)",
      strokeWidth: "1.5",
      opacity: sold && b.t < SELL_AT ? 0.45 : 1
    })), sold && /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("circle", {
      cx: xT(SELL_AT),
      cy: yP(priceAt(SELL_AT)),
      r: "5",
      fill: "var(--profit)",
      stroke: "var(--surface-card)",
      strokeWidth: "1.5"
    }), /*#__PURE__*/React.createElement("text", {
      x: xT(SELL_AT),
      y: yP(priceAt(SELL_AT)) - 12,
      textAnchor: "middle",
      style: {
        ...mono,
        fill: "var(--profit)"
      }
    }, "SELL")), pulse && /*#__PURE__*/React.createElement("circle", {
      cx: hx,
      cy: hy,
      r: 9 + (e - pulse.t) / 600 * 24,
      fill: "none",
      stroke: tone(pulse.tone),
      strokeWidth: "1.5",
      opacity: 1 - (e - pulse.t) / 600
    }), /*#__PURE__*/React.createElement("circle", {
      cx: hx,
      cy: hy,
      r: "4",
      fill: "var(--brand)"
    }), /*#__PURE__*/React.createElement("g", {
      style: mono
    }, /*#__PURE__*/React.createElement("circle", {
      cx: X0 + 4,
      cy: 250,
      r: "4",
      fill: "var(--ink-2)"
    }), /*#__PURE__*/React.createElement("text", {
      x: X0 + 14,
      y: 254,
      style: {
        fill: "var(--text-subtle)"
      }
    }, "INTERVAL BUY"), /*#__PURE__*/React.createElement("circle", {
      cx: X0 + 124,
      cy: 250,
      r: "4",
      fill: YELLOW
    }), /*#__PURE__*/React.createElement("text", {
      x: X0 + 134,
      y: 254,
      style: {
        fill: "var(--text-subtle)"
      }
    }, "DIP BUY"), /*#__PURE__*/React.createElement("circle", {
      cx: X0 + 214,
      cy: 250,
      r: "4",
      fill: "var(--profit)"
    }), /*#__PURE__*/React.createElement("text", {
      x: X0 + 224,
      y: 254,
      style: {
        fill: "var(--text-subtle)"
      }
    }, "TAKE PROFIT")), /*#__PURE__*/React.createElement("line", {
      x1: RX - 12,
      x2: RX - 12,
      y1: 14,
      y2: 268,
      stroke: "var(--line-1)"
    }), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 24,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "HOLDINGS"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 52,
      style: {
        font: "var(--weight-semibold) 20px/1 var(--font-mono)",
        fill: "var(--ink-1)"
      }
    }, tokens.toFixed(4)), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 70,
      style: {
        ...mono,
        fill: "var(--text-muted)"
      }
    }, TOKEN), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 102,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "AVERAGE COST"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 120,
      style: {
        ...mono,
        fill: "var(--ink-1)"
      }
    }, avg ? avg.toFixed(2) + " USDT" : "—"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 152,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "BUDGET"), /*#__PURE__*/React.createElement("rect", {
      x: RX,
      y: 162,
      width: 190,
      height: 8,
      rx: "2",
      fill: "var(--raised-3)"
    }), /*#__PURE__*/React.createElement("rect", {
      x: RX,
      y: 162,
      width: 190 * (spent / BUDGET),
      height: 8,
      rx: "2",
      fill: "var(--brand)",
      style: {
        transition: "width .4s var(--ease-out)"
      }
    }), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 188,
      style: {
        ...mono,
        fill: "var(--ink-1)"
      }
    }, spent.toLocaleString("en-US"), " / ", BUDGET.toLocaleString("en-US"), " USDT USED"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 220,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "EXIT"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 238,
      style: {
        ...mono,
        fill: sold && !restarted ? "var(--profit)" : "var(--ink-1)"
      }
    }, sold && !restarted ? `CLOSED · +${TP}% · ${proceeds.toFixed(0)} USDT` : avg ? `TP ${tpP.toFixed(2)} · STOP ${(avg * (1 - SL / 100)).toFixed(2)}` : `TP +${TP}% · STOP −${SL}%`), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 256,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, restarted ? "CYCLE 2 · RESTARTED" : "FROM YOUR AVERAGE COST"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        padding: "4px 20px 0",
        flexWrap: "wrap",
        minHeight: 62,
        alignContent: "flex-start"
      }
    }, feed.map(f => /*#__PURE__*/React.createElement("span", {
      key: f.t,
      style: {
        display: "inline-flex",
        gap: 8,
        alignItems: "baseline",
        font: "var(--type-mono-xs)",
        padding: "5px 10px",
        borderRadius: "var(--radius-sm)",
        border: `1px solid ${tint(f.tone)}`,
        background: tint(f.tone),
        color: "var(--ink-1)"
      }
    }, f.text, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, f.sub)))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 20,
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "STEP ", sceneIdx + 1, " / ", SCENES.length), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, scene.title), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "70ch",
        textWrap: "pretty"
      }
    }, scene.body)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${SCENES.length},1fr)`,
        gap: 6,
        padding: "0 20px 20px"
      }
    }, SCENES.map((s, i) => /*#__PURE__*/React.createElement("button", {
      key: s.t,
      onClick: () => jump(i),
      title: s.title,
      style: {
        height: 3,
        borderRadius: 999,
        border: "none",
        padding: 0,
        cursor: "pointer",
        background: i === sceneIdx ? "var(--brand)" : "var(--line-2)",
        transition: "background .3s ease"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "1px solid var(--line-1)",
        padding: "14px 20px",
        display: "flex",
        gap: 24,
        flexWrap: "wrap",
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "BSTOCKS ONLY"), /*#__PURE__*/React.createElement("span", null, "INTERVAL \xB7 PRICE DROP \xB7 BOTH"), /*#__PURE__*/React.createElement("span", null, "TP / STOP FROM AVG COST"), /*#__PURE__*/React.createElement("span", null, "SELL ALL OR 4 TRANCHES"), /*#__PURE__*/React.createElement("span", null, "RESTART AFTER TP")));
  }
  Object.assign(window, {
    DcaExplainer
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/DcaExplainer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/DeployAgentSection-standalone.jsx
try { (() => {
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const Input = p => {
    const C = NS().Input;
    return C ? React.createElement(C, p) : null;
  };
  const Select = p => {
    const C = NS().Select;
    return C ? React.createElement(C, p) : null;
  };
  const Checkbox = p => {
    const C = NS().Checkbox;
    return C ? React.createElement(C, p) : null;
  };
  const StatusBadge = p => {
    const C = NS().StatusBadge;
    return C ? React.createElement(C, p) : null;
  };
  const SegmentedToggle = p => {
    const C = NS().SegmentedToggle;
    return C ? React.createElement(C, p) : null;
  };
  const WORDS = [{
    word: "Trading",
    color: "var(--cat-yield)"
  }, {
    word: "LPing",
    color: "var(--cat-lp)"
  }, {
    word: "Lending",
    color: "var(--cat-health)"
  }];
  const KINDS = [{
    id: "grid",
    label: "Grid Agent",
    icon: "grid-trading",
    color: "var(--cat-grid)",
    tint: "var(--cat-grid-tint)",
    blurb: "Automated grid market making that buys low and sells high as market price moves.",
    simLabel: "Backtest window",
    simNote: "Replays the ladder against historical pair data before any capital moves."
  }, {
    id: "trading",
    label: "Trading Agent",
    icon: "yield",
    color: "var(--cat-yield)",
    tint: "var(--cat-yield-tint)",
    blurb: "Screens eligible markets, sizes entries, and automatically manages buys & exits 24/7.",
    simLabel: "Backtest window",
    simNote: "Replays the model against historical pair data before any capital moves."
  }, {
    id: "lp",
    label: "LP Agent",
    icon: "lp-rebalance",
    color: "var(--cat-lp)",
    tint: "var(--cat-lp-tint)",
    blurb: "Routes liquidity to the best APR or fees with auto rebalance, compound & risk exits.",
    simLabel: "Backtest window",
    simNote: "Replays range, rebalance and fee behaviour over the selected pool history."
  }, {
    id: "health",
    label: "Lending Agent",
    icon: "health-shield",
    color: "var(--cat-health)",
    tint: "var(--cat-health-tint)",
    blurb: "Monitors lending positions loan health and automatically repays before liquidation.",
    simLabel: "Stress window",
    simNote: "Replays the collateral drawdown of the window against your triggers."
  }];
  const GUIDE_LINKS = {
    grid: "https://docs.4lpha.tech/#grid",
    trading: "https://docs.4lpha.tech/#trading",
    lp: "https://docs.4lpha.tech/#lp",
    health: "https://docs.4lpha.tech/#lending"
  };
  const TUTORIAL_LINK = "https://www.youtube.com/watch?v=1uIeKGeg1no&list=PLOMsGmPsK-0Q";
  const VENUES = {
    grid: ["PancakeSwap"],
    trading: ["Four.meme", "Flap.sh", "bStocks", "Uniswap", "Ondo", "PancakeSwap"],
    lp: ["PancakeSwap"],
    health: ["Venus"]
  };
  const MODELS = ["GLM-4-32B", "Grok-4.3", "DeepSeek V4 Pro", "GPT-5.1", "Claude Sonnet 4.6", "Qwen3 Max"];
  const FALLBACKS = ["Gemini 2.5 Flash Lite", "DeepSeek Chat V3.1", "Qwen Flash"];

  /* Execution models — quant-tuned starting defaults per asset tier / posture.
     Picking one overwrites the primary controls it lists in `set`. */
  const PRESETS = {
    grid: [{
      id: "tight",
      label: "Tight Scalp",
      gap: "up to 0,45%",
      note: "Dense levels, highest fill rate.",
      set: {
        takeProfit: "3",
        stopLoss: "5"
      }
    }, {
      id: "balanced",
      label: "Balanced",
      gap: "up to 0,90%",
      note: "Standard ladder for BNB pairs.",
      set: {
        takeProfit: "6",
        stopLoss: "10"
      }
    }, {
      id: "wide",
      label: "Wide Band",
      gap: "up to 1,50%",
      note: "Fewer levels, lower churn.",
      set: {
        takeProfit: "12",
        stopLoss: "15"
      }
    }, {
      id: "volatile",
      label: "High Volatility",
      gap: "up to 3,00%",
      note: "Wide band for thin pairs.",
      set: {
        takeProfit: "25",
        stopLoss: "25"
      }
    }],
    trading: [{
      id: "tradfi",
      label: "TradFi",
      note: "Tokenized US stocks only (bStocks + Ondo)",
      set: {}
    }, {
      id: "blue",
      label: "Mid-Cap",
      note: "$10M – $1B. Balanced entry gate and sizing",
      set: {
        confidence: "80",
        minMcap: "10,000,000",
        maxMcap: "1,000,000,000",
        perTrade: "0.02",
        tp1: "40",
        stopLoss: "25",
        holdTime: "1,440",
        maxPositions: "3"
      }
    }, {
      id: "mid",
      label: "Degen",
      note: "Runners under $1M selected from Four.meme and Flap.sh",
      set: {
        confidence: "75",
        minMcap: "",
        maxMcap: "1,000,000",
        perTrade: "0.01",
        tp1: "60",
        stopLoss: "35",
        holdTime: "480",
        maxPositions: "4"
      }
    }, {
      id: "small",
      label: "Sigma",
      note: "Machine learning to spot daily runners by 4lpha",
      set: {
        confidence: "72",
        minMcap: "",
        maxMcap: "",
        perTrade: "0.005",
        tp1: "100",
        stopLoss: "50",
        holdTime: "120",
        maxPositions: "5"
      }
    }],
    lp: [{
      id: "wide",
      label: "Sigma",
      note: "Machine learning to route liquidity for the highest available Fee & APR.",
      set: {
        perTrade: "0.02",
        capital: "0.1",
        maxPositions: "3",
        routeBy: "fee",
        noReentry: true,
        tp1: "40",
        stopLoss: "25",
        holdTime: "1,440",
        moonbag: true,
        rebalanceOn: true,
        compoundOn: true,
        slippage: "3",
        gas: "Standard",
        primary: "GLM-4-32B",
        fallback: "Gemini 2.5 Flash Lite"
      }
    }, {
      id: "blue",
      label: "Custom",
      note: "Manually select a pool for the LP Agent to manage the position.",
      set: {
        width: "8",
        checkEvery: "60",
        outDelay: "300",
        rebalanceMode: "Both ways"
      }
    }],
    health: [{
      id: "conservative",
      label: "Conservative",
      note: "Acts early, restores a large buffer.",
      set: {
        trigger: "1.35",
        target: "1.90",
        reservePct: "30"
      }
    }, {
      id: "balanced",
      label: "Balanced",
      note: "Standard buffer for BNB collateral.",
      set: {
        trigger: "1.20",
        target: "1.50",
        reservePct: "20"
      }
    }, {
      id: "aggressive",
      label: "Aggressive",
      note: "Keeps capital deployed, thinner margin of safety.",
      set: {
        trigger: "1.10",
        target: "1.35",
        reservePct: "15"
      }
    }]
  };
  const DEFAULT_PRESET = {
    grid: "balanced",
    trading: "small",
    lp: "blue",
    health: "balanced"
  };
  const CONFIG = {
    grid: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "Grid Agent 01"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "0.02",
        step: 0.01,
        min: 0.02,
        suffix: "BNB"
      }, {
        k: "utilization",
        label: "Capital utilization",
        type: "stepper",
        hintInline: true,
        v: "50",
        step: 5,
        min: 30,
        max: 50,
        suffix: "%",
        hint: "Share of total capital held in live grid orders. Between 30% and 50%; the rest stays as idle inventory."
      }, {
        k: "requoteMode",
        type: "hidden",
        v: "limit"
      }, {
        k: "maxRequotes",
        label: "Max requotes daily",
        type: "limitNum",
        modeKey: "requoteMode",
        v: "10",
        step: 1,
        min: 1,
        hint: "How many times per day the agent may cancel and re-place the ladder. Toggle Unlimited to remove the daily cap."
      }]
    }, {
      title: "Pool",
      fields: [{
        k: "pool",
        label: "Pool",
        type: "pool",
        v: "WBNB-USDT-001"
      }]
    }, {
      title: "Exit",
      fields: [{
        k: "tpOn",
        type: "hidden",
        v: true
      }, {
        k: "takeProfit",
        label: "Take profit",
        type: "numToggle",
        on: "tpOn",
        v: "6",
        suffix: "%"
      }, {
        k: "slOn",
        type: "hidden",
        v: true
      }, {
        k: "stopLoss",
        label: "Stop loss",
        type: "numToggle",
        on: "slOn",
        v: "10",
        suffix: "%"
      }]
    }, {
      title: "Advanced settings",
      adv: true,
      fields: [{
        k: "gas",
        label: "Gas priority",
        type: "select",
        v: "Standard",
        options: ["Low", "Standard", "High"]
      }, {
        k: "quicknode",
        label: "QuickNode RPC x402",
        type: "toggle",
        v: false,
        text: "Pay per request for faster reads",
        exclusiveWith: "customRpc"
      }, {
        k: "customRpc",
        label: "Custom RPC",
        type: "toggle",
        v: false,
        text: "Use your own RPC endpoint",
        exclusiveWith: "quicknode",
        inputKey: "customRpcUrl",
        inputPlaceholder: "https://your-rpc-endpoint.com"
      }]
    }],
    trading: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "Trading Agent 01"
      }, {
        k: "perTrade",
        label: "BNB per entry",
        type: "stepper",
        v: "0.005",
        step: 0.002,
        min: 0.005,
        suffix: "BNB"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "0.02",
        step: 0.01,
        min: 0.02,
        suffix: "BNB"
      }, {
        k: "maxPositions",
        label: "Max open positions",
        type: "stepper",
        v: "3",
        step: 1,
        min: 1
      }]
    }, {
      title: "Entry filter",
      fields: [{
        k: "minMcap",
        label: "Min market cap",
        type: "num",
        v: "10,000,000",
        prefix: "$",
        lockedByPreset: ["small"]
      }, {
        k: "maxMcap",
        label: "Max market cap",
        type: "num",
        v: "",
        prefix: "$",
        hint: "Leave empty for no ceiling.",
        lockedByPreset: ["small"]
      }, {
        k: "noReentry",
        label: "check",
        type: "check",
        v: true,
        text: "No re-entry"
      }]
    }, {
      title: "Exit (if you do not make a choice, the LLM model will decide)",
      fields: [{
        k: "tp1On",
        type: "hidden",
        v: true
      }, {
        k: "tp1",
        label: "Take profit",
        type: "numToggle",
        on: "tp1On",
        v: "100",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "stopLossOn",
        type: "hidden",
        v: true
      }, {
        k: "stopLoss",
        label: "Stop loss",
        type: "numToggle",
        on: "stopLossOn",
        v: "50",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "holdTime",
        label: "Max holding time",
        type: "num",
        v: "480",
        suffix: "min",
        alignAsCheckbox: true,
        step: 60,
        noLimitAtMin: true
      }, {
        k: "moonbag",
        label: "check",
        type: "check",
        v: true,
        text: "Move the stop to break-even after the last take-profit target fills."
      }]
    }, {
      title: "Risk and execution",
      fields: [{
        k: "slippage",
        label: "Slippage tolerance",
        type: "stepper",
        v: "3",
        step: 0.5,
        min: 0.5,
        max: 5,
        suffix: "%",
        hint: "Between 0.5% and 5%."
      }, {
        k: "gas",
        label: "Gas priority",
        type: "select",
        v: "Standard",
        options: ["Low", "Standard", "High"]
      }, {
        k: "primary",
        label: "Primary model",
        type: "select",
        v: "GLM-4-32B",
        options: MODELS
      }, {
        k: "fallback",
        label: "Fallback model",
        type: "select",
        v: "Gemini 2.5 Flash Lite",
        options: FALLBACKS
      }]
    }, {
      title: "Advanced settings",
      adv: true,
      note: "Pay-per-call data feeds and optional trading guidance. These never override wallet controls, slippage, stop-loss, or rug protection.",
      fields: [{
        k: "quicknode",
        label: "QuickNode RPC x402",
        type: "toggle",
        v: false,
        text: "Pay per request for faster reads",
        exclusiveWith: "customRpc"
      }, {
        k: "customRpc",
        label: "Custom RPC",
        type: "toggle",
        v: false,
        text: "Use your own RPC endpoint",
        exclusiveWith: "quicknode",
        inputKey: "customRpcUrl",
        inputPlaceholder: "https://your-rpc-endpoint.com"
      }, {
        k: "cmcHub",
        label: "CMC Agent Hub x402",
        type: "toggle",
        v: false,
        text: "Pay per request for CoinMarketCap agent data"
      }, {
        k: "instructions",
        label: "Instructions",
        type: "textarea",
        v: "",
        placeholder: "Example: Prefer clean momentum reclaims with confirming volume. Avoid chasing vertical candles after the first impulse.",
        hint: "Soft preference layer only. Use plain English or Chinese to describe the setups this agent should favor or avoid. This is applied during entry timing only."
      }, {
        k: "skillFile",
        label: "Add Skill",
        type: "skillFile",
        v: null
      }]
    }],
    lp: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "LP Agent 01"
      }, {
        k: "perTrade",
        label: "Deposit per position",
        type: "stepper",
        v: "0.02",
        step: 0.01,
        min: 0.01,
        suffix: "BNB"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "0.1",
        step: 0.01,
        min: 0.02,
        suffix: "BNB"
      }, {
        k: "maxPositions",
        label: "Max open positions",
        type: "stepper",
        v: "3",
        step: 1,
        min: 1
      }]
    }, {
      title: "Entry filter",
      fields: [{
        k: "routeBy",
        type: "radioCheck",
        value: "fee",
        v: "fee",
        text: "Highest fee"
      }, {
        k: "routeBy",
        type: "radioCheck",
        value: "volume",
        v: "fee",
        text: "Highest volume"
      }, {
        k: "noReentry",
        label: "check",
        type: "check",
        v: true,
        text: "No re-entry"
      }]
    }, {
      title: "Exit (if you do not make a choice, the LLM model will decide)",
      fields: [{
        k: "tp1On",
        type: "hidden",
        v: true
      }, {
        k: "tp1",
        label: "Take profit",
        type: "numToggle",
        on: "tp1On",
        v: "40",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "stopLossOn",
        type: "hidden",
        v: true
      }, {
        k: "stopLoss",
        label: "Stop loss",
        type: "numToggle",
        on: "stopLossOn",
        v: "25",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "holdTime",
        label: "Max holding time",
        type: "num",
        v: "1,440",
        suffix: "min",
        alignAsCheckbox: true,
        step: 60,
        noLimitAtMin: true
      }, {
        k: "moonbag",
        label: "check",
        type: "check",
        v: true,
        text: "Move the stop to break-even after the last take-profit target fills."
      }]
    }, {
      title: "Position management",
      fields: [{
        k: "rebalanceOn",
        type: "codeToggle",
        code: "AR",
        v: true,
        text: "Auto-rebalance"
      }, {
        k: "compoundOn",
        type: "codeToggle",
        code: "AC",
        v: true,
        text: "Auto-compound"
      }]
    }, {
      title: "Risk and execution",
      fields: [{
        k: "slippage",
        label: "Slippage tolerance",
        type: "stepper",
        v: "3",
        step: 0.5,
        min: 0.5,
        max: 5,
        suffix: "%",
        hint: "Between 0.5% and 5%."
      }, {
        k: "gas",
        label: "Gas priority",
        type: "select",
        v: "Standard",
        options: ["Low", "Standard", "High"]
      }, {
        k: "primary",
        label: "Primary model",
        type: "select",
        v: "GLM-4-32B",
        options: MODELS
      }, {
        k: "fallback",
        label: "Fallback model",
        type: "select",
        v: "Gemini 2.5 Flash Lite",
        options: FALLBACKS
      }]
    }, {
      title: "Advanced settings",
      adv: true,
      note: "Pay-per-call data feeds and optional strategy guidance. These never override wallet controls, slippage, stop-loss, or rug protection.",
      fields: [{
        k: "quicknode",
        label: "QuickNode RPC x402",
        type: "toggle",
        v: false,
        text: "Pay per request for faster reads",
        exclusiveWith: "customRpc"
      }, {
        k: "customRpc",
        label: "Custom RPC",
        type: "toggle",
        v: false,
        text: "Use your own RPC endpoint",
        exclusiveWith: "quicknode",
        inputKey: "customRpcUrl",
        inputPlaceholder: "https://your-rpc-endpoint.com"
      }, {
        k: "cmcHub",
        label: "CMC Agent Hub x402",
        type: "toggle",
        v: false,
        text: "Pay per request for CoinMarketCap agent data"
      }, {
        k: "instructions",
        label: "Instructions",
        type: "textarea",
        v: "",
        placeholder: "Example: Prefer pools with rising volume and tightening spreads. Avoid rebalancing during the first 10 minutes after a CEX listing.",
        hint: "Soft preference layer only. Use plain English or Chinese to describe how this agent should manage the position."
      }, {
        k: "skillFile",
        label: "Add Skill",
        type: "skillFile",
        v: null
      }]
    }],
    lpCustom: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "LP Agent 01"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "0.02",
        step: 0.01,
        min: 0.02,
        suffix: "BNB"
      }]
    }, {
      title: "Pool",
      fields: [{
        k: "pool",
        label: "Pool",
        type: "pool",
        v: "WBNB-USDT-001"
      }]
    }, {
      title: "",
      fields: [{
        k: "liquidityChart",
        type: "liquidityChart",
        v: null
      }]
    }, {
      title: "Price range",
      fields: [{
        k: "minPrice",
        type: "hidden",
        v: "598.40"
      }, {
        k: "maxPrice",
        type: "hidden",
        v: "648.10"
      }, {
        k: "priceRangeUI",
        type: "priceRangeGroup",
        v: null
      }]
    }, {
      title: "Position management",
      fields: [{
        k: "rebalanceOn",
        type: "hidden",
        v: true
      }, {
        k: "compoundOn",
        type: "hidden",
        v: true
      }, {
        k: "tpOn",
        type: "hidden",
        v: false
      }, {
        k: "slOn",
        type: "hidden",
        v: false
      }, {
        k: "rebalanceMode",
        type: "hidden",
        v: "Both ways"
      }, {
        k: "rebalanceSchedule",
        type: "hidden",
        v: "1"
      }, {
        k: "rebalanceCooldown",
        type: "hidden",
        v: "1"
      }, {
        k: "rebalanceCooldownUnit",
        type: "hidden",
        v: "hours"
      }, {
        k: "minFees",
        type: "hidden",
        v: "10"
      }, {
        k: "tpPercent",
        type: "hidden",
        v: "20"
      }, {
        k: "slPercent",
        type: "hidden",
        v: "15"
      }, {
        k: "modeRowsUI",
        type: "modeRows",
        v: null
      }]
    }, {
      title: "Risk and execution",
      fields: [{
        k: "slippage",
        label: "Slippage tolerance",
        type: "stepper",
        v: "3",
        step: 0.5,
        min: 0.5,
        max: 5,
        suffix: "%"
      }, {
        k: "gas",
        label: "Gas priority",
        type: "select",
        v: "Standard",
        options: ["Low", "Standard", "High"]
      }, {
        k: "primary",
        label: "Primary model",
        type: "select",
        v: "GLM-4-32B",
        options: MODELS
      }, {
        k: "fallback",
        label: "Fallback model",
        type: "select",
        v: "Gemini 2.5 Flash Lite",
        options: FALLBACKS
      }]
    }, {
      title: "Advanced settings",
      adv: true,
      note: "Pay-per-call data feeds and optional strategy guidance. These never override wallet controls, slippage, stop-loss, or rug protection.",
      fields: [{
        k: "quicknode",
        label: "QuickNode RPC x402",
        type: "toggle",
        v: false,
        text: "Pay per request for faster reads",
        exclusiveWith: "customRpc"
      }, {
        k: "customRpc",
        label: "Custom RPC",
        type: "toggle",
        v: false,
        text: "Use your own RPC endpoint",
        exclusiveWith: "quicknode",
        inputKey: "customRpcUrl",
        inputPlaceholder: "https://your-rpc-endpoint.com"
      }, {
        k: "cmcHub",
        label: "CMC Agent Hub x402",
        type: "toggle",
        v: false,
        text: "Pay per request for CoinMarketCap agent data"
      }, {
        k: "instructions",
        label: "Instructions",
        type: "textarea",
        v: "",
        placeholder: "Example: Widen the range ahead of scheduled unlocks. Avoid rebalancing during the first 10 minutes after a CEX listing.",
        hint: "Soft preference layer only. Use plain English or Chinese to describe how this agent should manage the position."
      }, {
        k: "skillFile",
        label: "Add Skill",
        type: "skillFile",
        v: null
      }]
    }],
    health: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "Lending Agent 01"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "0.05",
        step: 0.01,
        min: 0.01,
        suffix: "BNB"
      }]
    }, {
      title: "Guarded account",
      fields: [{
        k: "guarded",
        type: "guarded",
        v: null
      }]
    }, {
      title: "Triggers",
      fields: [{
        k: "trigger",
        label: "Act below health factor",
        type: "stepper",
        v: "1.20",
        step: 0.05,
        min: 1.05
      }, {
        k: "target",
        label: "Restore health factor to",
        type: "stepper",
        v: "1.50",
        step: 0.05,
        max: 3.00
      }, {
        k: "reservePct",
        label: "Reserve kept as BNB",
        type: "stepper",
        v: "20",
        step: 5,
        min: 10,
        max: 50,
        suffix: "%",
        hint: "The rest is swapped to USDT and supplied to Venus."
      }]
    }, {
      title: "Repair",
      fields: [{
        k: "maxRepay",
        label: "Max repay per event",
        type: "stepper",
        v: "",
        prefix: "$",
        step: 1,
        min: 0,
        hint: "Suggested from supported debt and Total capital once account data and BNB price are available. You can enter your own amount."
      }, {
        k: "rescueCount",
        label: "Rescues to reserve gas for",
        type: "stepper",
        v: "6",
        step: 1,
        min: 1,
        max: 24,
        hint: "The guard will still rescue beyond this — refusing a rescue is the trap it exists to avoid."
      }, {
        k: "cooldown",
        label: "Cooldown between repays",
        type: "stepper",
        v: "300",
        step: 60,
        min: 300,
        max: 86400,
        suffix: "sec"
      }]
    }]
  };

  /* TradFi — tokenized equities. One execution model with four modes; each mode
     swaps the whole form, so the filters stay specific to what that mode does. */
  const TRADFI_MODES = [{
    id: "ai",
    label: "AI Trade",
    icon: window.__resources && window.__resources.modeAi || ((window.__resources&&window.__resources["a_mode_ai_png"])||"../../assets/mode-ai.png"),
    note: "The model screens tokenized equities and manages entries and exits."
  }, {
    id: "sched",
    label: "Schedule buy",
    icon: window.__resources && window.__resources.modeSched || ((window.__resources&&window.__resources["a_mode_sched_png"])||"../../assets/mode-sched.png"),
    note: "Buys a fixed amount of one tokenized stock on a set frequency."
  }, {
    id: "dca",
    label: "Auto DCA",
    icon: window.__resources && window.__resources.modeDca || ((window.__resources&&window.__resources["a_mode_dca_png"])||"../../assets/mode-dca.png"),
    note: "Opens with a base order, then adds a DCA order each time price drops one step."
  }, {
    id: "smart",
    label: "Smart Portfolio",
    icon: window.__resources && window.__resources.modeSmart || ((window.__resources&&window.__resources["a_mode_smart_png"])||"../../assets/mode-smart.png"),
    note: "Holds a weighted basket and rebalances back to target."
  }];
  const TF_STOCKS = ["NVDAx", "TSLAx", "AAPLx", "MSFTx", "GOOGLx", "METAx", "AMZNx", "COINx", "MSTRx", "SPYx"];
  const TF_WEIGHTS = [{
    sym: "NVDAx",
    w: "30"
  }, {
    sym: "TSLAx",
    w: "25"
  }, {
    sym: "AAPLx",
    w: "25"
  }, {
    sym: "SPYx",
    w: "20"
  }];
  function TradFiModes({
    value,
    onChange
  }) {
    const [hover, setHover] = React.useState(null);
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 10
      }
    }, TRADFI_MODES.map(m => {
      const on = m.id === (value || "ai");
      const tip = hover === m.id;
      return /*#__PURE__*/React.createElement("div", {
        key: m.id,
        style: {
          position: "relative"
        },
        onMouseEnter: () => setHover(m.id),
        onMouseLeave: () => setHover(h => h === m.id ? null : h)
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => onChange(m.id),
        title: "",
        style: {
          width: "100%",
          textAlign: "center",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          padding: "10px 14px",
          borderRadius: "var(--radius-sm)",
          background: on ? "var(--cat-yield-tint)" : "var(--surface-sunken)",
          border: `1px solid ${on ? "var(--cat-yield)" : "var(--line-1)"}`
        }
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true",
        style: {
          width: 32,
          height: 32,
          flex: "0 0 auto",
          display: "block",
          background: on ? "var(--cat-yield)" : "var(--ink-1)",
          opacity: on ? 1 : 0.65,
          WebkitMaskImage: `url("${m.icon}")`,
          maskImage: `url("${m.icon}")`,
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center"
        }
      }), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: on ? "var(--cat-yield)" : "var(--ink-1)"
        }
      }, m.label)), tip ? /*#__PURE__*/React.createElement("span", {
        role: "tooltip",
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          bottom: "calc(100% + 8px)",
          zIndex: 20,
          padding: "8px 10px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-raised, #1a1d21)",
          border: "1px solid var(--line-2, var(--line-1))",
          boxShadow: "0 8px 24px rgba(0,0,0,.45)",
          font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
          color: "var(--ink-1)",
          display: "block"
        }
      }, m.note) : null);
    }));
  }
  const TF_BASKETS = [{
    name: "Magnificent",
    syms: ["MSFTB", "GOOGLB", "NVDAB", "TSLAB", "METAB"]
  }, {
    name: "AI Chips",
    syms: ["NVDAB", "TSMB", "MRVLB", "INTCB"]
  }, {
    name: "ETF",
    syms: ["SPYB", "QQQB", "TQQQB"]
  }, {
    name: "Crypto Stocks",
    syms: ["COINB", "MSTRB", "CRCLB", "HOODB"]
  }, {
    name: "Memory",
    syms: ["SKHYB", "SNDKB"]
  }, {
    name: "Elon Musk",
    syms: ["SPCXB", "TSLAB"]
  }];
  const TF_PICK_STOCKS = Array.from(new Set([...TF_STOCKS, ...TF_BASKETS.flatMap(b => b.syms)]));
  const TF_MIN_STOCKS = 2,
    TF_MAX_STOCKS = 5,
    TF_MIN_WEIGHT = 10;
  const tfMinCapital = n => 50 + 25 * Math.max(0, n - TF_MIN_STOCKS);
  const tfBase = s => s.replace(/(x|B)$/, "");
  const TF_SMART_SCORE = {
    NVDA: 5,
    MSFT: 5,
    AAPL: 5,
    SPY: 5,
    GOOGL: 4,
    AMZN: 4,
    QQQ: 4,
    META: 3.5,
    TSM: 3.5,
    TSLA: 2.5,
    COIN: 2.5,
    MSTR: 2,
    HOOD: 2,
    MRVL: 2,
    INTC: 1.5,
    CRCL: 1.5,
    TQQQ: 1.5
  };
  function tfFixSum(ws) {
    const out = ws.map(w => Math.floor(w));
    let left = 100 - out.reduce((a, b) => a + b, 0);
    const order = ws.map((w, i) => [w - Math.floor(w), i]).sort((a, b) => b[0] - a[0]);
    for (let k = 0; left > 0; k++, left--) out[order[k % order.length][1]]++;
    return out;
  }
  function tfEqual(syms) {
    return tfFixSum(syms.map(() => 100 / syms.length));
  }
  function tfSmart(syms) {
    const sc = syms.map(s => TF_SMART_SCORE[tfBase(s)] || 1);
    let fixed = syms.map(() => false),
      ws = [];
    for (let pass = 0; pass < syms.length; pass++) {
      const free = 100 - fixed.filter(Boolean).length * TF_MIN_WEIGHT;
      const sum = sc.reduce((a, s, i) => a + (fixed[i] ? 0 : s), 0);
      ws = sc.map((s, i) => fixed[i] ? TF_MIN_WEIGHT : s / sum * free);
      const low = ws.findIndex((w, i) => !fixed[i] && w < TF_MIN_WEIGHT);
      if (low < 0) break;
      fixed[low] = true;
    }
    return tfFixSum(ws);
  }
  function StockAvatar({
    sym,
    size = 22,
    ring
  }) {
    let h = 0;
    for (const c of tfBase(sym)) h = (h * 31 + c.charCodeAt(0)) % 360;
    return /*#__PURE__*/React.createElement("span", {
      title: sym,
      style: {
        width: size,
        height: size,
        flex: "0 0 auto",
        borderRadius: 999,
        display: "grid",
        placeItems: "center",
        background: "oklch(0.62 0.13 " + h + ")",
        color: "#fff",
        font: "var(--weight-medium) " + Math.round(size * 0.36) + "px/1 var(--font-sans)",
        boxShadow: ring ? "0 0 0 2px var(--surface-sunken)" : "none"
      }
    }, tfBase(sym).slice(0, 2));
  }
  function BasketMarquee({
    onPick
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexWrap: "wrap",
        gap: 10
      }
    }, TF_BASKETS.map(b => /*#__PURE__*/React.createElement("button", {
      key: b.name,
      type: "button",
      onClick: () => onPick(b.syms),
      style: {
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "8px 14px 8px 10px",
        borderRadius: 999,
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex"
      }
    }, b.syms.map((s, i) => /*#__PURE__*/React.createElement("span", {
      key: s,
      style: {
        marginLeft: i ? -7 : 0,
        display: "flex"
      }
    }, /*#__PURE__*/React.createElement(StockAvatar, {
      sym: s,
      ring: true
    })))), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)",
        whiteSpace: "nowrap"
      }
    }, b.name))));
  }
  function StockPicker({
    value,
    options,
    onChange
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 8,
        flex: "0 0 auto"
      }
    }, /*#__PURE__*/React.createElement(StockAvatar, {
      sym: value
    }), /*#__PURE__*/React.createElement("select", {
      value: value,
      onChange: e => onChange(e.target.value),
      "aria-label": "Change stock",
      style: {
        cursor: "pointer",
        appearance: "none",
        WebkitAppearance: "none",
        background: "transparent",
        border: "none",
        outline: "none",
        padding: "4px 18px 4px 0",
        width: 66,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, options.map(s => /*#__PURE__*/React.createElement("option", {
      key: s,
      value: s
    }, s))), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        position: "absolute",
        right: 6,
        top: "50%",
        width: 6,
        height: 6,
        marginTop: -5,
        borderRight: "1.5px solid var(--text-subtle)",
        borderBottom: "1.5px solid var(--text-subtle)",
        transform: "rotate(45deg)",
        pointerEvents: "none"
      }
    }));
  }
  function WeightsField({
    value,
    onChange: setRows,
    values,
    set
  }) {
    const rows = value && value.length ? value : TF_WEIGHTS;
    const onChange = next => {
      setRows(next);
      const c = toNum(values && values.capital),
        m = tfMinCapital(next.length);
      if (set && (!isFinite(c) || c < m)) set("capital", String(m));
    };
    const total = rows.reduce((a, r) => a + (parseFloat(r.w) || 0), 0);
    const remaining = 100 - total;
    const setRow = (i, patch) => onChange(rows.map((r, j) => j === i ? {
      ...r,
      ...patch
    } : r));
    const avail = TF_PICK_STOCKS.filter(s => !rows.some(r => r.sym === s));
    const apply = (syms, fn) => {
      const ws = fn(syms);
      onChange(syms.map((s, i) => ({
        sym: s,
        w: String(ws[i])
      })));
    };
    const canAdd = rows.length < TF_MAX_STOCKS && avail.length;
    const canRemove = rows.length > TF_MIN_STOCKS;
    const pill = {
      cursor: "pointer",
      padding: "7px 14px",
      borderRadius: 999,
      background: "var(--surface-sunken)",
      border: "1px solid var(--line-1)",
      color: "var(--text-muted)",
      font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)"
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement(BasketMarquee, {
      onPick: syms => apply(syms, tfEqual)
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      style: pill,
      onClick: () => apply(rows.map(r => r.sym), tfSmart)
    }, "Smart"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      style: pill,
      onClick: () => apply(rows.map(r => r.sym), tfEqual)
    }, "Equal")), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, "Remaining ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: remaining === 0 ? "var(--ink-1)" : "var(--loss)"
      }
    }, remaining > 0 ? "+" : "", remaining, "%"), "/100%")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, rows.map((r, i) => /*#__PURE__*/React.createElement("div", {
      key: r.sym,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement(StockPicker, {
      value: r.sym,
      options: [r.sym, ...avail],
      onChange: sym => setRow(i, {
        sym
      })
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1,
        minWidth: 40,
        height: 6,
        borderRadius: 999,
        background: "var(--line-1)",
        overflow: "hidden",
        display: "block"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "block",
        height: "100%",
        width: Math.min(100, parseFloat(r.w) || 0) + "%",
        background: "var(--cat-yield)"
      }
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        width: 150,
        flex: "0 0 auto"
      }
    }, /*#__PURE__*/React.createElement(NumStepper, {
      value: r.w,
      onChange: v => setRow(i, {
        w: v
      }),
      step: 5,
      min: TF_MIN_WEIGHT,
      max: 100,
      suffix: "%"
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: !canRemove,
      onClick: () => onChange(rows.filter((_, j) => j !== i)),
      "aria-label": "Remove " + r.sym,
      style: {
        cursor: canRemove ? "pointer" : "not-allowed",
        opacity: canRemove ? 1 : 0.35,
        width: 26,
        height: 26,
        borderRadius: 6,
        border: "1px solid var(--line-1)",
        background: "transparent",
        color: "var(--text-subtle)",
        fontSize: 15,
        lineHeight: 1,
        flex: "0 0 auto"
      }
    }, "\xD7")))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 14,
        flexWrap: "wrap"
      }
    }, canAdd ? /*#__PURE__*/React.createElement("select", {
      value: "",
      onChange: e => e.target.value && onChange([...rows, {
        sym: e.target.value,
        w: String(TF_MIN_WEIGHT)
      }]),
      style: {
        ...pill,
        padding: "7px 10px"
      }
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, "+ Add Stocks"), avail.map(s => /*#__PURE__*/React.createElement("option", {
      key: s,
      value: s
    }, s))) : /*#__PURE__*/React.createElement("span", null)));
  }
  const SCHED_FREQS = ["1 hour", "4 hours", "8 hours", "12 hours", "Daily", "Weekly"];
  const SCHED_FIRST = ["Now", "Custom"];
  const SCHED_TIMES = Array.from({
    length: 24
  }, (_, i) => String(i).padStart(2, "0") + ":00");
  function ScheduleField({
    values,
    set
  }) {
    const freq = values.schedFreq || "Weekly";
    const first = values.schedFirst || "Now";
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "Frequency"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(118px, 1fr))",
        gap: 8
      }
    }, SCHED_FREQS.map(o => {
      const on = o === freq;
      return /*#__PURE__*/React.createElement("button", {
        key: o,
        type: "button",
        onClick: () => set("schedFreq", o),
        style: {
          cursor: "pointer",
          padding: "12px 10px",
          borderRadius: "var(--radius-sm)",
          background: on ? "var(--cat-yield-tint)" : "var(--surface-sunken)",
          border: `1px solid ${on ? "var(--cat-yield)" : "var(--line-1)"}`,
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: on ? "var(--cat-yield)" : "var(--ink-1)"
        }
      }, o);
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement(FieldLabel, {
      label: "First buy time",
      hint: first === "Now" ? "The first cycle runs as soon as the agent is deployed, then repeats on the frequency above." : "The first cycle runs at the date and time you pick, then repeats on the frequency above."
    }), /*#__PURE__*/React.createElement(Select, {
      value: first,
      options: SCHED_FIRST,
      onChange: e => set("schedFirst", e.target.value)
    })), first === "Custom" ? /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, "Start date"), /*#__PURE__*/React.createElement("input", {
      type: "date",
      value: values.schedStartDate || "",
      onChange: e => set("schedStartDate", e.target.value),
      style: {
        width: "100%",
        padding: "10px 12px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-input)",
        border: "1px solid var(--line-1)",
        color: "var(--ink-1)",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        outline: "none"
      }
    })) : null, first === "Custom" ? /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, "Start time"), /*#__PURE__*/React.createElement(Select, {
      value: values.schedStartTime || "18:00",
      options: SCHED_TIMES,
      onChange: e => set("schedStartTime", e.target.value)
    })) : null));
  }

  /* NAV guard: a premium ceiling against the underlying stock. A breach holds the
     cycle rather than cancelling the agent, the same way a buy price range does. */
  function NavGuardField({
    values,
    set
  }) {
    const on = values.navGuard !== false;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: on,
      onChange: v => set("navGuard", v)
    }, "Guard NAV \u2014 do not buy while the token trades above the stock it tracks."), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-field",
      style: {
        opacity: on ? 1 : 0.4,
        pointerEvents: on ? "auto" : "none"
      }
    }, /*#__PURE__*/React.createElement(FieldLabel, {
      label: "Max premium to NAV",
      hint: "A breach postpones that cycle instead of cancelling it: the buy is skipped for the period and the schedule resumes at the next cycle once the premium is back inside the limit \u2014 the same behaviour as a buy price range."
    }), /*#__PURE__*/React.createElement(NumStepper, {
      value: values.navPremium,
      onChange: v => set("navPremium", v),
      step: 0.1,
      min: 0,
      max: 10,
      suffix: "%"
    })), /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement(FieldLabel, {
      label: "Slippage tolerance",
      hint: "Between 0.5% and 5%."
    }), /*#__PURE__*/React.createElement(NumStepper, {
      value: values.slippage,
      onChange: v => set("slippage", v),
      step: 0.5,
      min: 0.5,
      max: 5,
      suffix: "%"
    }))));
  }
  const END_RULES = [{
    id: "budget",
    label: "Run until the budget is spent"
  }, {
    id: "date",
    label: "Run until a date"
  }, {
    id: "runs",
    label: "Run a set number of times"
  }];
  function EndRuleField({
    values,
    set
  }) {
    const sel = values.endRule || "budget";
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: 8,
        alignItems: "start"
      }
    }, END_RULES.map(r => {
      const on = r.id === sel;
      return /*#__PURE__*/React.createElement("div", {
        key: r.id,
        style: {
          display: "grid",
          gap: 10,
          padding: "12px 14px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: `1px solid ${on ? "var(--cat-yield)" : "var(--line-1)"}`
        }
      }, /*#__PURE__*/React.createElement(Checkbox, {
        checked: on,
        onChange: () => set("endRule", r.id)
      }, r.label), r.id === "date" && on ? /*#__PURE__*/React.createElement("input", {
        type: "date",
        value: values.endDate || "",
        onChange: e => set("endDate", e.target.value),
        style: {
          width: "100%",
          padding: "10px 12px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-input)",
          border: "1px solid var(--line-1)",
          color: "var(--ink-1)",
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          outline: "none"
        }
      }) : null, r.id === "runs" && on ? /*#__PURE__*/React.createElement(NumStepper, {
        value: values.endRuns,
        onChange: v => set("endRuns", v),
        step: 1,
        min: 1,
        suffix: "runs"
      }) : null);
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "Pick one. Postponed cycles do not count as runs."));
  }
  const TF_MODE_SECTION = {
    title: "Mode",
    fields: [{
      k: "tradfiMode",
      type: "tradfiModes",
      v: "ai"
    }]
  };
  const TF_RISK = {
    title: "Risk and execution",
    checkRow: true,
    fields: [{
      k: "slippage",
      label: "Slippage tolerance",
      type: "stepper",
      v: "1",
      step: 0.5,
      min: 0.5,
      max: 5,
      suffix: "%",
      hint: "Between 0.5% and 5%."
    }, {
      k: "crashProtect",
      label: "check",
      type: "check",
      v: true,
      text: "Crash protection"
    }, {
      k: "noReentry",
      label: "check",
      type: "check",
      v: true,
      text: "No re-entry"
    }, {
      k: "gas",
      label: "Gas priority",
      type: "select",
      v: "Standard",
      options: ["Low", "Standard", "High"]
    }, {
      k: "primary",
      label: "Primary model",
      type: "select",
      v: "GLM-4-32B",
      options: MODELS
    }, {
      k: "fallback",
      label: "Fallback model",
      type: "select",
      v: "Gemini 2.5 Flash Lite",
      options: FALLBACKS
    }]
  };

  /* Schedule buy, DCA and portfolio rebalancing are deterministic: no model row. */
  const TF_RISK_RULES = {
    title: "Risk and execution",
    cols: 4,
    fields: [{
      k: "slippage",
      label: "Slippage tolerance",
      type: "stepper",
      v: "1",
      step: 0.5,
      min: 0.5,
      max: 5,
      suffix: "%",
      hint: "Between 0.5% and 5%."
    }]
  };

  /* Schedule buy, Auto DCA and Smart Portfolio run to fixed rules: no model
     guidance, no paid market data — only routing and gas. */
  const TF_ADV_RULES = {
    title: "Advanced settings",
    adv: true,
    note: "Execution routing. These never override wallet controls, slippage, stop-loss, or the market-hours guard.",
    fields: [{
      k: "gas",
      label: "Gas priority",
      type: "select",
      v: "Standard",
      options: ["Low", "Standard", "High"]
    }, {
      k: "quicknode",
      label: "QuickNode RPC x402",
      type: "toggle",
      v: false,
      text: "Pay per request for faster reads",
      exclusiveWith: "customRpc"
    }, {
      k: "customRpc",
      label: "Custom RPC",
      type: "toggle",
      v: false,
      text: "Use your own RPC endpoint",
      exclusiveWith: "quicknode",
      inputKey: "customRpcUrl",
      inputPlaceholder: "https://your-rpc-endpoint.com"
    }]
  };
  const TF_ADV = {
    title: "Advanced settings",
    adv: true,
    note: "Pay-per-call data feeds and optional trading guidance. These never override wallet controls, slippage, stop-loss, or the market-hours guard.",
    fields: [{
      k: "quicknode",
      label: "QuickNode RPC x402",
      type: "toggle",
      v: false,
      text: "Pay per request for faster reads",
      exclusiveWith: "customRpc"
    }, {
      k: "customRpc",
      label: "Custom RPC",
      type: "toggle",
      v: false,
      text: "Use your own RPC endpoint",
      exclusiveWith: "quicknode",
      inputKey: "customRpcUrl",
      inputPlaceholder: "https://your-rpc-endpoint.com"
    }, {
      k: "equityFeed",
      label: "CMC Agent Hub x402",
      type: "toggle",
      v: false,
      text: "Pay per request for CoinMarketCap agent data"
    }, {
      k: "instructions",
      label: "Instructions",
      type: "textarea",
      v: "",
      placeholder: "Example: Favour post-earnings drift on large-cap tech. Stay flat through rate decisions.",
      hint: "Soft preference layer only. Use plain English or Chinese to describe the setups this agent should favor or avoid."
    }, {
      k: "skillFile",
      label: "Add Skill",
      type: "skillFile",
      v: null
    }]
  };
  const TRADFI_SECTIONS = {
    ai: [{
      title: "Agent",
      cols: 5,
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "TradFi Agent 01"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "1,000",
        step: 100,
        min: 100,
        suffix: "USDT"
      }, {
        k: "perTrade",
        label: "Min per entry",
        type: "stepper",
        v: "100",
        step: 50,
        min: 50,
        suffix: "USDT"
      }, {
        k: "maxPerTrade",
        label: "Max per entry",
        type: "stepper",
        v: "500",
        step: 50,
        min: 50,
        suffix: "USDT"
      }, {
        k: "maxPositions",
        label: "Max open positions",
        type: "stepper",
        v: "4",
        step: 1,
        min: 1
      }]
    }, {
      title: "Exit (if you do not make a choice, the LLM model will decide)",
      fields: [{
        k: "tp1On",
        type: "hidden",
        v: true
      }, {
        k: "tp1",
        label: "Take profit",
        type: "numToggle",
        on: "tp1On",
        v: "25",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "stopLossOn",
        type: "hidden",
        v: true
      }, {
        k: "stopLoss",
        label: "Stop loss",
        type: "numToggle",
        on: "stopLossOn",
        v: "15",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "holdTimeOn",
        type: "hidden",
        v: true
      }, {
        k: "holdTime",
        label: "Max holding time",
        type: "numToggle",
        on: "holdTimeOn",
        v: "4,320",
        suffix: "min",
        step: 60,
        min: 60,
        offNote: "No limit — LLM model decides when to exit."
      }]
    }, TF_RISK, TF_ADV],
    sched: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "TradFi Agent 01"
      }, {
        k: "schedAsset",
        label: "Tokenized stock",
        type: "select",
        v: "NVDAx",
        options: TF_STOCKS
      }, {
        k: "capital",
        label: "Total budget",
        type: "stepper",
        v: "1,000",
        step: 100,
        min: 100,
        suffix: "USDT"
      }, {
        k: "schedAmount",
        label: "Amount per buy",
        type: "stepper",
        v: "100",
        step: 50,
        min: 50,
        suffix: "USDT"
      }]
    }, {
      title: "Schedule",
      fields: [{
        k: "schedFreq",
        type: "hidden",
        v: "Weekly"
      }, {
        k: "schedFirst",
        type: "hidden",
        v: "Now"
      }, {
        k: "schedStartDate",
        type: "hidden",
        v: "2026-09-21"
      }, {
        k: "schedStartTime",
        type: "hidden",
        v: "18:00"
      }, {
        k: "scheduleUI",
        type: "scheduleGroup",
        v: null
      }]
    }, {
      title: "Risk and execution",
      fields: [{
        k: "navGuard",
        type: "hidden",
        v: true
      }, {
        k: "navPremium",
        type: "hidden",
        v: "1.5"
      }, {
        k: "slippage",
        type: "hidden",
        v: "1"
      }, {
        k: "navGuardUI",
        type: "navGuard",
        v: null
      }, {
        k: "sessionGuard",
        label: "check",
        type: "check",
        v: true,
        text: "Only buy during US market hours (9:30–16:00 ET, Mon–Fri)."
      }]
    }, {
      title: "Finish",
      fields: [{
        k: "endRule",
        type: "hidden",
        v: "budget"
      }, {
        k: "endDate",
        type: "hidden",
        v: "2026-12-31"
      }, {
        k: "endRuns",
        type: "hidden",
        v: "12"
      }, {
        k: "endRuleUI",
        type: "endRule",
        v: null
      }]
    }, TF_ADV_RULES],
    dca: [{
      title: "Agent",
      cols: 4,
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "TradFi Agent 01"
      }, {
        k: "dcaAsset",
        label: "Tokenized stock",
        type: "select",
        v: "NVDAx",
        options: TF_STOCKS
      }, {
        k: "dcaStep",
        label: "Price drop steps",
        type: "stepper",
        v: "1",
        step: 0.5,
        min: 0.5,
        max: 20,
        suffix: "%"
      }, {
        k: "dcaTp",
        label: "Take profit",
        type: "stepper",
        v: "1.5",
        step: 0.5,
        min: 0.5,
        suffix: "%"
      }, {
        k: "dcaBase",
        label: "Base order size",
        type: "stepper",
        v: "100",
        step: 10,
        min: 10,
        suffix: "USDT"
      }, {
        k: "dcaOrder",
        label: "DCA order size",
        type: "stepper",
        v: "100",
        step: 10,
        min: 10,
        suffix: "USDT"
      }, {
        k: "dcaMaxOrders",
        label: "Max DCA orders",
        type: "stepper",
        v: "8",
        step: 1,
        min: 1,
        max: 50
      }, {
        k: "dcaTotal",
        label: "Total capital",
        type: "dcaTotal",
        v: null
      }]
    }, {
      title: "Entry",
      cols: 3,
      fields: [{
        k: "dcaTriggerOn",
        type: "hidden",
        v: false
      }, {
        k: "dcaTrigger",
        label: "Trigger price",
        type: "numToggle",
        on: "dcaTriggerOn",
        v: "178",
        suffix: "USDT",
        step: 1,
        min: 0,
        offNote: "Off. The base order buys at market on deploy."
      }, {
        k: "dcaRangeOn",
        type: "hidden",
        v: false
      }, {
        k: "dcaRangeMin",
        type: "hidden",
        v: "150"
      }, {
        k: "dcaRangeMax",
        type: "hidden",
        v: "200"
      }, {
        k: "dcaRangeUI",
        type: "dcaRange",
        v: null
      }]
    }, {
      title: "Exit",
      cols: 4,
      fields: [{
        k: "dcaSlOn",
        type: "hidden",
        v: false
      }, {
        k: "dcaSl",
        label: "Stop loss",
        type: "numToggle",
        on: "dcaSlOn",
        v: "15",
        suffix: "%",
        step: 1,
        min: 0
      }, {
        k: "slippage",
        label: "Slippage tolerance",
        type: "num",
        alignAsCheckbox: true,
        v: "1",
        step: 0.5,
        min: 0.5,
        max: 5,
        suffix: "%"
      }]
    }, TF_ADV_RULES],
    smart: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "TradFi Agent 01"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "1,000",
        step: 25,
        min: 50,
        minFromWeights: true,
        suffix: "USDT"
      }]
    }, {
      title: "Allocation",
      fields: [{
        k: "weights",
        type: "weights",
        v: null
      }]
    }, {
      title: "Rebalance",
      cols: 4,
      fields: [{
        k: "drift",
        label: "Rebalance when drift exceeds",
        type: "stepper",
        v: "5",
        step: 1,
        min: 3,
        max: 50,
        suffix: "%"
      }, {
        k: "rebalanceEvery",
        label: "Rebalance every",
        type: "segChips",
        span: 3,
        v: "Daily",
        options: ["4h", "8h", "12h", "Daily"]
      }]
    }, TF_RISK_RULES, TF_ADV_RULES]
  };
  const TF_PRICES = {
    NVDAx: 181.4,
    TSLAx: 342.1,
    AAPLx: 228.6,
    MSFTx: 505.2,
    GOOGLx: 198.7,
    METAx: 742.3,
    AMZNx: 231.9,
    COINx: 318.4,
    MSTRx: 356.8,
    SPYx: 661.5
  };
  const TF_AVAILABLE = 2450;
  const toNum = s => parseFloat(String(s == null ? "" : s).replace(/,/g, ""));
  const fmtUsd = n => n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  /* Price range: buys (base + DCA) only fill while price sits inside [min, max]. */
  function DcaRangeField({
    values,
    set
  }) {
    const on = !!values.dcaRangeOn;
    const last = TF_PRICES[values.dcaAsset] || TF_PRICES.NVDAx;
    const lo = toNum(values.dcaRangeMin),
      hi = toNum(values.dcaRangeMax);
    const bad = on && isFinite(lo) && isFinite(hi) && lo >= hi;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: "span 2",
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: on,
      onChange: v => set("dcaRangeOn", v)
    }, "Price range"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
        gap: 8,
        opacity: on ? 1 : 0.4,
        pointerEvents: on ? "auto" : "none"
      }
    }, /*#__PURE__*/React.createElement(NumStepper, {
      prefix: "Min",
      value: values.dcaRangeMin,
      onChange: v => set("dcaRangeMin", v),
      step: 1,
      min: 0,
      suffix: "USDT"
    }), /*#__PURE__*/React.createElement(NumStepper, {
      prefix: "Max",
      value: values.dcaRangeMax,
      onChange: v => set("dcaRangeMax", v),
      step: 1,
      min: 0,
      suffix: "USDT"
    })), bad ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
        color: "var(--warn)"
      }
    }, "Min must be below max.") : null);
  }

  /* Total capital = base order + DCA order × max DCA orders. Read-only. */
  function DcaTotalField({
    f,
    values
  }) {
    const b = toNum(values.dcaBase),
      o = toNum(values.dcaOrder),
      m = toNum(values.dcaMaxOrders);
    const ok = isFinite(b) && isFinite(o) && isFinite(m);
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, f.label), /*#__PURE__*/React.createElement("div", {
      "aria-readonly": "true",
      title: "Base order size + DCA order size \xD7 Max DCA orders",
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 8,
        height: 40,
        boxSizing: "border-box",
        padding: "0 12px",
        borderRadius: "var(--radius-sm)",
        background: "transparent",
        border: "1px dashed var(--line-1)",
        cursor: "not-allowed"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: ok ? "var(--ink-1)" : "var(--text-subtle)"
      }
    }, ok ? fmtUsd(b + o * m) : "--"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "USDT")));
  }
  function TpModeField({
    f,
    value,
    onChange,
    values,
    set
  }) {
    const mode = values.dcaTpMode || "Fix";
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-field",
      style: {
        gridColumn: "span 2"
      }
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, f.label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement(NumStepper, {
      value: value,
      onChange: onChange,
      step: 0.5,
      min: 0.5,
      suffix: "%"
    }), /*#__PURE__*/React.createElement(Select, {
      value: mode,
      options: ["Fix", "Trailing"],
      onChange: e => set("dcaTpMode", e.target.value)
    })));
  }

  /* Total investment = base order + DCA order × max DCA orders. Computed, not entered. */
  function DcaSummaryField({
    values
  }) {
    const b = toNum(values.dcaBase),
      o = toNum(values.dcaOrder),
      m = toNum(values.dcaMaxOrders);
    const ok = isFinite(b) && isFinite(o) && isFinite(m);
    const total = ok ? b + o * m : null;
    const over = ok && total > TF_AVAILABLE;
    const row = {
      display: "flex",
      alignItems: "baseline",
      justifyContent: "space-between",
      gap: 12,
      flexWrap: "wrap"
    };
    const lab = {
      font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
      color: "var(--text-muted)"
    };
    const val = {
      font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
      color: "var(--ink-1)"
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12,
        padding: "14px 16px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: `1px solid ${over ? "var(--warn)" : "var(--line-1)"}`
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: row
    }, /*#__PURE__*/React.createElement("span", {
      style: lab
    }, "Available"), /*#__PURE__*/React.createElement("span", {
      style: val
    }, fmtUsd(TF_AVAILABLE), " USDT")), /*#__PURE__*/React.createElement("div", {
      style: row
    }, /*#__PURE__*/React.createElement("span", {
      style: lab
    }, "Total investment"), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 10
      }
    }, ok ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, b, " + ", m, " \xD7 ", o) : null, /*#__PURE__*/React.createElement("span", {
      style: {
        ...val,
        fontSize: "var(--text-md, 15px)",
        color: over ? "var(--warn)" : "var(--ink-1)"
      }
    }, ok ? fmtUsd(total) : "--", " USDT"))), over ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
        color: "var(--warn)"
      }
    }, "Exceeds your available balance. Lower the order sizes or max DCA orders, or add funds.") : null);
  }
  function tradfiSections(mode) {
    return [TF_MODE_SECTION].concat(TRADFI_SECTIONS[mode] || TRADFI_SECTIONS.ai);
  }
  function sectionsFor(kind, presetId, values) {
    if (kind === "lp") return presetId === "blue" ? CONFIG.lpCustom : CONFIG.lp;
    if (kind === "trading" && presetId === "tradfi") return tradfiSections(values && values.tradfiMode);
    return CONFIG[kind];
  }
  function VenueChip({
    v
  }) {
    const [broken, setBroken] = React.useState(false);
    const src = (window.PROTOCOL_LOGOS || {})[v];
    return /*#__PURE__*/React.createElement("span", {
      title: v,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        padding: "5px 11px 5px 6px",
        borderRadius: 999,
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, src && !broken ? /*#__PURE__*/React.createElement("img", {
      src: src,
      alt: "",
      onError: () => setBroken(true),
      style: {
        width: 18,
        height: 18,
        borderRadius: "50%",
        display: "block"
      }
    }) : /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        width: 18,
        height: 18,
        borderRadius: "50%",
        background: "var(--surface-card)",
        border: "1px solid var(--line-1)",
        display: "grid",
        placeItems: "center",
        font: "var(--weight-medium) 8px/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, v.slice(0, 2).toUpperCase()), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, v));
  }
  function defaults(kind, presetId) {
    const pid = presetId || DEFAULT_PRESET[kind];
    const out = {};
    const collect = secs => secs.forEach(s => s.fields.forEach(f => {
      out[f.k] = f.v;
    }));
    if (kind === "trading" && pid === "tradfi") {
      /* Reverse order so the default mode's values win on shared keys. */
      TRADFI_MODES.slice().reverse().forEach(m => collect(tradfiSections(m.id)));
      return out;
    }
    collect(sectionsFor(kind, pid));
    const p = PRESETS[kind].find(x => x.id === pid);
    return p ? {
      ...out,
      ...p.set
    } : out;
  }

  /* Deterministic sandbox results so the panel reads like a real readout. */
  const SIM = {
    grid: [{
      pnl: "+8.7%",
      win: "78%",
      dd: "-3.4%",
      n: "64 fills"
    }, {
      pnl: "+14.1%",
      win: "71%",
      dd: "-6.8%",
      n: "182 fills"
    }, {
      pnl: "+21.6%",
      win: "66%",
      dd: "-13.2%",
      n: "430 fills"
    }, {
      pnl: "+17.3%",
      win: "58%",
      dd: "-19.5%",
      n: "96 fills"
    }],
    trading: [{
      pnl: "+11.4%",
      win: "64%",
      dd: "-4.2%",
      n: "38 trades"
    }, {
      pnl: "+18.9%",
      win: "58%",
      dd: "-8.7%",
      n: "96 trades"
    }, {
      pnl: "+31.2%",
      win: "51%",
      dd: "-16.4%",
      n: "214 trades"
    }, {
      pnl: "+47.6%",
      win: "39%",
      dd: "-33.1%",
      n: "512 trades"
    }],
    lp: [{
      pnl: "+9.8%",
      win: "71%",
      dd: "-5.1%",
      n: "12 rebalances"
    }, {
      pnl: "+22.3%",
      win: "63%",
      dd: "-11.9%",
      n: "184 rebalances"
    }, {
      pnl: "+14.6%",
      win: "68%",
      dd: "-7.4%",
      n: "46 rebalances"
    }, {
      pnl: "+19.1%",
      win: "57%",
      dd: "-14.2%",
      n: "88 rebalances"
    }, {
      pnl: "+26.5%",
      win: "44%",
      dd: "-28.8%",
      n: "31 rebalances"
    }],
    health: [{
      pnl: "0 liquidations",
      win: "1.41 min HF",
      dd: "-2.1%",
      n: "9 repays"
    }, {
      pnl: "0 liquidations",
      win: "1.22 min HF",
      dd: "-5.6%",
      n: "4 repays"
    }, {
      pnl: "1 liquidation",
      win: "1.02 min HF",
      dd: "-12.3%",
      n: "2 repays"
    }]
  };
  const SIM_LABELS = {
    grid: ["Net PnL", "Levels filled both ways", "Max drawdown", "Activity"],
    trading: ["Net PnL", "Win rate", "Max drawdown", "Activity"],
    lp: ["Net PnL vs HODL", "Time in range", "Max drawdown", "Activity"],
    health: ["Outcome", "Lowest health factor", "Collateral drawdown", "Activity"]
  };
  const LONGEST = WORDS.reduce((a, b) => b.word.length > a.length ? b.word : a, "");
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
      let frame = 0,
        raf = null,
        alive = true;
      const glitch = next => {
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
        setIdx(n => {
          const next = (n + 1) % WORDS.length;
          glitch(WORDS[next].word);
          return next;
        });
      }, 2600);
      return () => {
        alive = false;
        clearInterval(cycle);
        clearTimeout(raf);
      };
    }, []);
    const color = WORDS[idx].color;
    return /*#__PURE__*/React.createElement("span", {
      style: {
        position: "relative",
        display: "inline-block",
        whiteSpace: "nowrap",
        color: color,
        fontFamily: "var(--font-mono)"
      }
    }, /*#__PURE__*/React.createElement("style", null, CRT_CSS), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        visibility: "hidden"
      }
    }, LONGEST, "\xA0"), /*#__PURE__*/React.createElement("span", {
      className: "crt-word",
      style: {
        position: "absolute",
        left: 0,
        top: 0,
        textShadow: "0 0 10px currentColor",
        transform: `translateX(${shift}px)`
      }
    }, text), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        position: "absolute",
        left: 0,
        top: 0,
        color: "#22d3ee",
        opacity: 0.35,
        mixBlendMode: "screen",
        transform: `translateX(${shift * -0.9 - 1}px)`
      }
    }, text), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        position: "absolute",
        left: 0,
        top: 0,
        color: "#e5484d",
        opacity: 0.24,
        mixBlendMode: "screen",
        transform: `translateX(${shift * 0.9 + 1}px)`
      }
    }, text));
  }
  const POOLS = [{
    id: "WBNB-USDC-001",
    pair: "WBNB / USDC",
    addr: "0x85FA...C7B3",
    fee: "V3 | 0.01%",
    tvl: "$1.85M TVL",
    vol: "$16.2M 24H VOL",
    c: "#2775ca"
  }, {
    id: "WBNB-USDT-001",
    pair: "WBNB / USDT",
    addr: "0x36696...1D0E",
    fee: "V3 | 0.01%",
    tvl: "$11.5M TVL",
    vol: "$66.1M 24H VOL",
    c: "#26a17b"
  }, {
    id: "WBNB-USDT-005",
    pair: "WBNB / USDT",
    addr: "0x47a90...84FF",
    fee: "V3 | 0.05%",
    tvl: "$10.1M TVL",
    vol: "$8.79M 24H VOL",
    c: "#26a17b"
  }, {
    id: "WBNB-USD1-005",
    pair: "WBNB / USD1",
    addr: "0x1B2C...9A41",
    fee: "V3 | 0.05%",
    tvl: "$2.35M TVL",
    vol: "$1.64M 24H VOL",
    c: "#d0a215"
  }, {
    id: "WBNB-BTCB-005",
    pair: "WBNB / BTCB",
    addr: "0x6bBc...E5D2",
    fee: "V3 | 0.05%",
    tvl: "$25.2M TVL",
    vol: "$10.5M 24H VOL",
    c: "#f7931a"
  }, {
    id: "WBNB-ETH-005",
    pair: "WBNB / ETH",
    addr: "0xD0e2...77Ac",
    fee: "V3 | 0.05%",
    tvl: "$14.9M TVL",
    vol: "$7.85M 24H VOL",
    c: "#8a92b2"
  }, {
    id: "SOL-WBNB-005",
    pair: "SOL / WBNB",
    addr: "0xA2F4...31BD",
    fee: "V3 | 0.05%",
    tvl: "$1.26M TVL",
    vol: "$912K 24H VOL",
    c: "#9945ff"
  }, {
    id: "CAKE-WBNB-005",
    pair: "Cake / WBNB",
    addr: "0x1338...B9c4",
    fee: "V3 | 0.05%",
    tvl: "$1.18M TVL",
    vol: "$2.35M 24H VOL",
    c: "#d1884f"
  }];
  function PoolDot({
    color
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        width: 26,
        height: 26,
        borderRadius: 999,
        background: color,
        opacity: 0.9,
        flex: "0 0 auto",
        border: "1px solid rgba(255,255,255,0.16)"
      }
    });
  }
  function PoolRow({
    p,
    selected,
    onClick
  }) {
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: onClick,
      style: {
        cursor: "pointer",
        textAlign: "left",
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        padding: "10px 14px",
        background: selected ? "var(--cat-grid-tint)" : "transparent",
        border: "none",
        borderRadius: "var(--radius-sm)"
      }
    }, /*#__PURE__*/React.createElement(PoolDot, {
      color: p.c
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 3,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, p.pair), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, p.addr, " \xB7 ", p.fee)), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        display: "grid",
        gap: 3,
        textAlign: "right",
        flex: "0 0 auto"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.tvl), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, p.vol)));
  }
  function PoolPicker({
    value,
    onChange
  }) {
    const [q, setQ] = React.useState("");
    const [open, setOpen] = React.useState(false);
    const [custom, setCustom] = React.useState(null);
    const selected = custom && custom.id === value ? custom : POOLS.find(p => p.id === value) || POOLS[1];
    const isAddr = /^0x[a-fA-F0-9]{6,}$/.test(q.trim());
    const list = POOLS.filter(p => p.pair.toLowerCase().replace(/\s|\//g, "").includes(q.toLowerCase().replace(/\s|-|\//g, "")));
    const pick = p => {
      onChange(p.id);
      setOpen(false);
      setQ("");
    };
    const useContract = () => {
      const a = q.trim();
      const p = {
        id: a,
        pair: "Custom pool",
        addr: a.slice(0, 6) + "..." + a.slice(-4),
        fee: "V3 | IMPORTED",
        tvl: "—",
        vol: "CONTRACT",
        c: "var(--cat-grid)"
      };
      setCustom(p);
      pick(p);
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10,
        position: "relative"
      }
    }, /*#__PURE__*/React.createElement("input", {
      value: q,
      onFocus: () => setOpen(true),
      onChange: e => {
        setQ(e.target.value);
        setOpen(true);
      },
      placeholder: "Search pair (e.g. WBNB-USDT) or paste pool contract",
      style: {
        width: "100%",
        padding: "12px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: `1px solid ${open ? "var(--cat-grid)" : "var(--line-1)"}`,
        color: "var(--ink-1)",
        font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-sans)",
        outline: "none"
      }
    }), open ? /*#__PURE__*/React.createElement("div", {
      style: {
        background: "var(--surface-card)",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        padding: 8,
        display: "grid",
        gap: 2,
        maxHeight: 268,
        overflowY: "auto"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-eyebrow",
      style: {
        padding: "4px 8px 6px"
      }
    }, isAddr ? "Imported contract" : "Suggested pools"), isAddr ? /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: useContract,
      style: {
        cursor: "pointer",
        textAlign: "left",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 14px",
        background: "transparent",
        border: "none",
        borderRadius: "var(--radius-sm)",
        color: "var(--cat-grid)",
        font: "var(--weight-medium) var(--text-sm)/1.3 var(--font-mono)"
      }
    }, "Use ", q.trim().slice(0, 10), "\u2026", q.trim().slice(-6)) : list.length ? list.map(p => /*#__PURE__*/React.createElement(PoolRow, {
      key: p.id,
      p: p,
      selected: p.id === value,
      onClick: () => pick(p)
    })) : /*#__PURE__*/React.createElement("span", {
      style: {
        padding: "10px 14px",
        font: "var(--weight-regular) var(--text-sm)/1.3 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "No pool matches. Paste a pool contract address instead.")) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--cat-grid)"
      }
    }, /*#__PURE__*/React.createElement(PoolDot, {
      color: selected.c
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 3,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, selected.pair), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, selected.addr, " \xB7 ", selected.fee)), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--cat-grid)",
        letterSpacing: "0.06em"
      }
    }, "SELECTED")));
  }
  const LIQUIDITY_BARS = [{
    h: 35,
    tick: 88080,
    price: "595.00"
  }, {
    h: 55,
    tick: 88140,
    price: "596.72"
  }, {
    h: 70,
    tick: 88200,
    price: "598.40",
    highlight: "you"
  }, {
    h: 90,
    tick: 88260,
    price: "600.10"
  }, {
    h: 60,
    tick: 88320,
    price: "601.85"
  }, {
    h: 75,
    tick: 88380,
    price: "603.55"
  }, {
    h: 95,
    tick: 88440,
    price: "605.30",
    highlight: "market"
  }, {
    h: 65,
    tick: 88500,
    price: "607.05"
  }, {
    h: 45,
    tick: 88560,
    price: "608.80"
  }, {
    h: 58,
    tick: 88620,
    price: "610.55"
  }, {
    h: 38,
    tick: 88680,
    price: "612.30"
  }, {
    h: 30,
    tick: 88740,
    price: "614.05"
  }];
  function LiquidityChart() {
    const [hover, setHover] = React.useState(null);
    const active = hover != null ? LIQUIDITY_BARS[hover] : null;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        padding: 16,
        display: "grid",
        gap: 10,
        height: 100
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        display: "flex",
        alignItems: "flex-end",
        gap: 4,
        height: 69
      }
    }, active ? /*#__PURE__*/React.createElement("div", {
      style: {
        position: "absolute",
        left: `${hover / (LIQUIDITY_BARS.length - 1) * 100}%`,
        top: 0,
        transform: "translate(-50%, -100%)",
        background: "var(--surface-card)",
        border: "1px solid var(--cat-lp)",
        borderRadius: "var(--radius-sm)",
        padding: "8px 12px",
        display: "grid",
        gap: 3,
        whiteSpace: "nowrap",
        zIndex: 2
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1.4 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "TICK\xA0\xA0", active.tick), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1.4 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "PRICE\xA0", active.price)) : null, LIQUIDITY_BARS.map((b, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      onMouseEnter: () => setHover(i),
      onMouseLeave: () => setHover(null),
      style: {
        flex: 1,
        height: `${b.h}%`,
        background: b.highlight === "you" ? "var(--cat-lp)" : b.highlight === "market" ? "#f7931a" : "var(--line-1)",
        outline: hover === i ? "2px solid #4ade80" : "none",
        outlineOffset: 2,
        borderRadius: 2,
        cursor: "pointer",
        transition: "outline 80ms"
      }
    }))));
  }
  function NumStepper({
    value,
    onChange,
    step = 1,
    min,
    max,
    suffix,
    prefix,
    noLimitAtMin,
    disabled
  }) {
    const raw = value === "" || value == null ? null : parseFloat(String(value).replace(/,/g, ""));
    const round = n => Math.round(n / step) * step;
    const fmt = n => {
      if (n == null) return "No limit";
      const dp = String(step).includes(".") ? String(step).split(".")[1].length : 0;
      return dp ? n.toFixed(dp) : String(n);
    };
    const dec = () => {
      if (disabled || raw == null) return;
      const next = round(raw - step);
      if (noLimitAtMin && next < (min != null ? min : step)) {
        onChange("");
        return;
      }
      onChange(String(min != null && next < min ? min : next));
    };
    const inc = () => {
      if (disabled) return;
      if (raw == null) {
        onChange(String(min != null ? min : step));
        return;
      }
      const next = round(raw + step);
      onChange(String(max != null && next > max ? max : next));
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "stretch",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        opacity: disabled ? 0.45 : 1,
        pointerEvents: disabled ? "none" : "auto"
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: dec,
      "aria-label": "Decrease",
      style: {
        cursor: "pointer",
        width: 40,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "transparent",
        border: "none",
        borderRight: "1px solid var(--line-1)",
        color: "var(--text-subtle)",
        fontSize: 16,
        lineHeight: 1
      }
    }, "\u2212"), prefix ? /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        paddingLeft: 12,
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, prefix) : null, /*#__PURE__*/React.createElement("input", {
      value: value == null ? "" : value,
      placeholder: noLimitAtMin ? "No limit" : undefined,
      onChange: e => onChange(e.target.value),
      onBlur: () => {
        if (raw != null) {
          const clamped = min != null && raw < min ? min : max != null && raw > max ? max : raw;
          onChange(String(clamped));
        }
      },
      style: {
        flex: 1,
        minWidth: 0,
        textAlign: "right",
        padding: "11px 12px",
        background: "transparent",
        border: "none",
        outline: "none",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: raw == null ? "var(--text-subtle)" : "var(--ink-1)"
      }
    }), suffix && raw != null ? /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        paddingRight: 12,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, suffix) : null, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: inc,
      "aria-label": "Increase",
      style: {
        cursor: "pointer",
        width: 40,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "transparent",
        border: "none",
        borderLeft: "1px solid var(--line-1)",
        color: "var(--text-subtle)",
        fontSize: 16,
        lineHeight: 1
      }
    }, "+"));
  }
  function PriceRangeBox({
    label,
    value,
    onChange,
    currentPrice,
    binSize,
    step
  }) {
    const num = parseFloat(String(value).replace(/,/g, "")) || 0;
    const pct = (num - currentPrice) / currentPrice * 100;
    const bins = Math.round((num - currentPrice) / binSize);
    const pctStr = (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%";
    const binStr = (bins >= 0 ? "+" : "") + bins + " TICKS";
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-eyebrow"
    }, label), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, binStr)), /*#__PURE__*/React.createElement(NumStepper, {
      value: value,
      onChange: onChange,
      step: step
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: pct >= 0 ? "var(--profit, #4ade80)" : "var(--loss)"
      }
    }, pctStr));
  }
  function PriceRangeField({
    values,
    set
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(PriceRangeBox, {
      label: "Minimum price",
      value: values.minPrice,
      onChange: v => set("minPrice", v),
      currentPrice: 598.40,
      binSize: 3.75,
      step: 0.01
    }), /*#__PURE__*/React.createElement(PriceRangeBox, {
      label: "Maximum price",
      value: values.maxPrice,
      onChange: v => set("maxPrice", v),
      currentPrice: 598.40,
      binSize: 3.75,
      step: 0.01
    }));
  }
  const MODE_DEFS = [{
    key: "rebalanceOn",
    code: "AR",
    label: "Auto-rebalance",
    locked: true,
    fields: values => [{
      k: "rebalanceMode",
      label: "Rebalance mode",
      type: "select",
      options: ["Both ways", "Up only", "Down only", "Fixed schedule"]
    }, values.rebalanceMode === "Fixed schedule" ? {
      k: "rebalanceSchedule",
      label: "Auto-Rebalance Schedule",
      type: "stepper",
      step: 1,
      min: 1,
      suffix: "hours"
    } : {
      k: "rebalanceCooldown",
      label: "Cooldown",
      type: "unitStepper",
      unitKey: "rebalanceCooldownUnit",
      unitOptions: ["hours", "mins"],
      step: 1,
      min: 1
    }]
  }, {
    key: "compoundOn",
    code: "AC",
    label: "Auto-compound",
    locked: false,
    fields: [{
      k: "minFees",
      label: "Minimum fees to compound",
      type: "stepper",
      step: 1,
      min: 1,
      suffix: "USD"
    }]
  }, {
    key: "tpOn",
    code: "TP",
    label: "Take profit",
    locked: false,
    fields: [{
      k: "tpPercent",
      label: "Take profit at",
      type: "stepper",
      step: 5,
      min: 0,
      suffix: "%"
    }]
  }, {
    key: "slOn",
    code: "SL",
    label: "Stop loss",
    locked: false,
    fields: [{
      k: "slPercent",
      label: "Stop loss at",
      type: "stepper",
      step: 5,
      min: 0,
      suffix: "%"
    }]
  }];
  const REBALANCE_PREVIEWS = {
    "Both ways": window.__resources && window.__resources.lpRebalanceBothways || ((window.__resources&&window.__resources["a_lp_rebalance_bothways_png"])||"../../assets/lp-rebalance-bothways.png"),
    "Up only": window.__resources && window.__resources.lpRebalanceUponly || ((window.__resources&&window.__resources["a_lp_rebalance_uponly_png"])||"../../assets/lp-rebalance-uponly.png"),
    "Down only": window.__resources && window.__resources.lpRebalanceDownonly || ((window.__resources&&window.__resources["a_lp_rebalance_downonly_png"])||"../../assets/lp-rebalance-downonly.png"),
    "Fixed schedule": window.__resources && window.__resources.lpRebalanceSchedule || ((window.__resources&&window.__resources["a_lp_rebalance_schedule_png"])||"../../assets/lp-rebalance-schedule.png")
  };
  function ModeRow({
    m,
    values,
    set,
    exp,
    setExp
  }) {
    const on = m.locked ? true : !!values[m.key];
    const isExp = exp === m.key;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        flex: "0 0 auto",
        pointerEvents: m.locked ? "none" : "auto",
        opacity: m.locked ? 0.7 : 1
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: on,
      onChange: v => !m.locked && set(m.key, v)
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)",
        flex: "0 0 auto"
      }
    }, m.code), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)",
        flex: 1
      }
    }, m.label), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => setExp(isExp ? null : m.key),
      "aria-label": "Expand",
      style: {
        cursor: "pointer",
        width: 26,
        height: 26,
        borderRadius: 6,
        border: "1px solid var(--line-1)",
        background: "transparent",
        display: "grid",
        placeItems: "center",
        color: "var(--text-subtle)",
        fontSize: 15,
        lineHeight: 1,
        transform: isExp ? "rotate(45deg)" : "none",
        transition: "transform 120ms",
        flex: "0 0 auto"
      }
    }, "+")), isExp ? /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "0 14px 14px",
        display: "grid",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: 12
      }
    }, (typeof m.fields === "function" ? m.fields(values) : m.fields).map(f => /*#__PURE__*/React.createElement(Field, {
      key: f.k,
      f: f,
      value: values[f.k],
      onChange: v => set(f.k, v),
      values: values,
      set: set
    }))), m.key === "rebalanceOn" && REBALANCE_PREVIEWS[values.rebalanceMode] ? /*#__PURE__*/React.createElement("img", {
      src: REBALANCE_PREVIEWS[values.rebalanceMode],
      alt: values.rebalanceMode + " preview",
      style: {
        width: "100%",
        borderRadius: "var(--radius-sm)",
        border: "1px solid var(--line-1)"
      }
    }) : null, m.key === "compoundOn" ? /*#__PURE__*/React.createElement("img", {
      src: window.__resources && window.__resources.lpCompound || ((window.__resources&&window.__resources["a_lp_compound_png"])||"../../assets/lp-compound.png"),
      alt: "Auto-compound preview",
      style: {
        width: "100%",
        borderRadius: "var(--radius-sm)",
        border: "1px solid var(--line-1)"
      }
    }) : null) : null);
  }
  function ModeRows({
    values,
    set
  }) {
    const [exp, setExp] = React.useState("rebalanceOn");
    const main = MODE_DEFS.filter(m => m.key === "rebalanceOn" || m.key === "compoundOn");
    const pair = MODE_DEFS.filter(m => m.key === "tpOn" || m.key === "slOn");
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, main.map(m => /*#__PURE__*/React.createElement(ModeRow, {
      key: m.key,
      m: m,
      values: values,
      set: set,
      exp: exp,
      setExp: setExp
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 8
      }
    }, pair.map(m => /*#__PURE__*/React.createElement(ModeRow, {
      key: m.key,
      m: m,
      values: values,
      set: set,
      exp: exp,
      setExp: setExp
    }))));
  }
  function UnitStepper({
    label,
    value,
    onChange,
    unit,
    onUnitChange,
    options,
    step = 1,
    min
  }) {
    const raw = value === "" || value == null ? null : parseFloat(String(value).replace(/,/g, ""));
    const dec = () => onChange(String(Math.max(min != null ? min : 0, (raw || 0) - step)));
    const inc = () => onChange(String((raw || 0) + step));
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "stretch",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)"
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: dec,
      "aria-label": "Decrease",
      style: {
        cursor: "pointer",
        width: 40,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "transparent",
        border: "none",
        borderRight: "1px solid var(--line-1)",
        color: "var(--text-subtle)",
        fontSize: 16,
        lineHeight: 1
      }
    }, "\u2212"), /*#__PURE__*/React.createElement("input", {
      value: value == null ? "" : value,
      onChange: e => onChange(e.target.value),
      style: {
        flex: 1,
        minWidth: 0,
        textAlign: "right",
        padding: "11px 12px",
        background: "transparent",
        border: "none",
        outline: "none",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 2,
        padding: "0 6px",
        borderLeft: "1px solid var(--line-1)",
        borderRight: "1px solid var(--line-1)"
      }
    }, options.map(o => /*#__PURE__*/React.createElement("button", {
      key: o,
      type: "button",
      onClick: () => onUnitChange(o),
      style: {
        cursor: "pointer",
        padding: "4px 8px",
        borderRadius: 4,
        border: "none",
        background: unit === o ? "var(--cat-lp-tint)" : "transparent",
        color: unit === o ? "var(--cat-lp)" : "var(--text-subtle)",
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)"
      }
    }, o))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: inc,
      "aria-label": "Increase",
      style: {
        cursor: "pointer",
        width: 40,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "transparent",
        border: "none",
        color: "var(--text-subtle)",
        fontSize: 16,
        lineHeight: 1
      }
    }, "+")));
  }

  /* Label row with an optional hover-only info tooltip, so long helper copy
     does not push sibling fields out of alignment. */
  function FieldLabel({
    label,
    hint,
    children
  }) {
    const [open, setOpen] = React.useState(false);
    return /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-label)",
        color: "var(--text-muted)"
      }
    }, label), hint ? /*#__PURE__*/React.createElement("span", {
      style: {
        position: "relative",
        display: "flex",
        flex: "0 0 auto"
      },
      onMouseEnter: () => setOpen(true),
      onMouseLeave: () => setOpen(false)
    }, /*#__PURE__*/React.createElement("span", {
      tabIndex: 0,
      onFocus: () => setOpen(true),
      onBlur: () => setOpen(false),
      "aria-label": hint,
      style: {
        cursor: "help",
        width: 13,
        height: 13,
        borderRadius: 999,
        border: "1px solid var(--line-1)",
        display: "grid",
        placeItems: "center",
        font: "var(--weight-medium) 9px/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "i"), open ? /*#__PURE__*/React.createElement("span", {
      style: {
        position: "absolute",
        bottom: "calc(100% + 8px)",
        left: -8,
        zIndex: 5,
        width: 232,
        padding: "9px 11px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-card)",
        border: "1px solid var(--line-1)",
        boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        font: "var(--weight-regular) var(--text-xs)/1.45 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, hint) : null) : null, children);
  }
  function Field({
    f,
    value,
    onChange,
    values,
    set,
    preset
  }) {
    if (f.type === "hidden") return null;
    if (f.type === "toggle") return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, f.label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        minHeight: 42
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: !!value,
      onChange: v => {
        onChange(v);
        if (v && f.exclusiveWith) set(f.exclusiveWith, false);
      }
    }, f.text)), f.inputKey && value ? /*#__PURE__*/React.createElement("input", {
      value: values && values[f.inputKey] || "",
      onChange: e => set(f.inputKey, e.target.value),
      placeholder: f.inputPlaceholder,
      style: {
        width: "100%",
        padding: "11px 12px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)",
        color: "var(--ink-1)",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        outline: "none"
      }
    }) : null);
    if (f.type === "numToggle") {
      const on = !!values[f.on];
      return /*#__PURE__*/React.createElement("div", {
        style: {
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr)",
          gap: 8,
          minWidth: 0
        }
      }, /*#__PURE__*/React.createElement(Checkbox, {
        checked: on,
        onChange: v => set(f.on, v)
      }, f.label), !on && f.offNote ? /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          alignItems: "center",
          minHeight: 42,
          padding: "0 12px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: "1px solid var(--line-1)",
          font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-sans)",
          color: "var(--text-subtle)"
        }
      }, f.offNote) : /*#__PURE__*/React.createElement("div", {
        style: {
          opacity: on ? 1 : 0.4,
          pointerEvents: on ? "auto" : "none"
        }
      }, /*#__PURE__*/React.createElement(NumStepper, {
        value: value,
        onChange: onChange,
        step: f.step || 1,
        min: f.min,
        max: f.max,
        suffix: f.suffix
      })));
    }
    if (f.type === "limitNum") {
      const unlimited = (values[f.modeKey] || "limit") === "unlimited";
      return /*#__PURE__*/React.createElement("div", {
        className: "fl-field"
      }, /*#__PURE__*/React.createElement(FieldLabel, {
        label: f.label,
        hint: f.hint
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        "aria-pressed": unlimited,
        onClick: () => set(f.modeKey, unlimited ? "limit" : "unlimited"),
        style: {
          position: "absolute",
          right: 0,
          top: "50%",
          transform: "translateY(-50%)",
          cursor: "pointer",
          padding: "0 8px",
          height: 18,
          borderRadius: 999,
          border: `1px solid ${unlimited ? "var(--cat-grid)" : "var(--line-1)"}`,
          background: unlimited ? "var(--cat-grid-tint)" : "transparent",
          color: unlimited ? "var(--cat-grid)" : "var(--text-subtle)",
          font: "var(--weight-medium) 10px/1 var(--font-sans)",
          whiteSpace: "nowrap"
        }
      }, "Unlimited")), unlimited ? /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          alignItems: "center",
          height: 40,
          padding: "0 12px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: "1px solid var(--line-1)",
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          color: "var(--text-subtle)"
        }
      }, "No daily cap") : /*#__PURE__*/React.createElement(NumStepper, {
        value: value,
        onChange: onChange,
        step: f.step || 1,
        min: f.min,
        max: f.max,
        suffix: f.suffix
      }));
    }
    if (f.type === "stepper" && f.hintInline) return /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement(FieldLabel, {
      label: f.label,
      hint: f.hint
    }), /*#__PURE__*/React.createElement(NumStepper, {
      value: value,
      onChange: onChange,
      step: f.step || 1,
      min: f.min,
      max: f.max,
      suffix: f.suffix,
      disabled: f.lockedByPreset && f.lockedByPreset.includes(preset)
    }));
    if (f.type === "segChips") return /*#__PURE__*/React.createElement("div", {
      className: "fl-field",
      style: {
        gridColumn: "span " + (f.span || 1)
      }
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, f.label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(" + f.options.length + ", minmax(0, 1fr))",
        gap: 8
      }
    }, f.options.map(o => {
      const on = o === value;
      return /*#__PURE__*/React.createElement("button", {
        key: o,
        type: "button",
        onClick: () => onChange(o),
        style: {
          cursor: "pointer",
          padding: "11px 12px",
          borderRadius: "var(--radius-sm)",
          background: on ? "var(--cat-yield-tint)" : "var(--surface-sunken)",
          border: "1px solid " + (on ? "var(--cat-yield)" : "var(--line-1)"),
          color: on ? "var(--cat-yield)" : "var(--ink-1)",
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)"
        }
      }, o);
    })), f.hint ? /*#__PURE__*/React.createElement("span", {
      className: "fl-field__hint"
    }, f.hint) : null);
    if (f.type === "stepper" && f.minFromWeights) {
      const n = values.weights && values.weights.length || TF_WEIGHTS.length;
      const m = tfMinCapital(n);
      return /*#__PURE__*/React.createElement("div", {
        className: "fl-field"
      }, /*#__PURE__*/React.createElement("label", {
        className: "fl-field__label"
      }, f.label), /*#__PURE__*/React.createElement(NumStepper, {
        value: value,
        onChange: onChange,
        step: f.step || 1,
        min: m,
        max: f.max,
        suffix: f.suffix
      }));
    }
    if (f.type === "stepper") return /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, f.label), /*#__PURE__*/React.createElement(NumStepper, {
      value: value,
      onChange: onChange,
      step: f.step || 1,
      min: f.min,
      max: f.max,
      suffix: f.suffix,
      disabled: f.lockedByPreset && f.lockedByPreset.includes(preset)
    }), f.hint ? /*#__PURE__*/React.createElement("span", {
      className: "fl-field__hint"
    }, f.hint) : null);
    if (f.type === "guarded") return /*#__PURE__*/React.createElement(GuardedAccount, {
      value: value,
      onChange: onChange
    });
    if (f.type === "pool") return /*#__PURE__*/React.createElement(PoolPicker, {
      value: value,
      onChange: onChange
    });
    if (f.type === "liquidityChart") return /*#__PURE__*/React.createElement(LiquidityChart, null);
    if (f.type === "priceRangeGroup") return /*#__PURE__*/React.createElement(PriceRangeField, {
      values: values,
      set: set
    });
    if (f.type === "scheduleGroup") return /*#__PURE__*/React.createElement(ScheduleField, {
      values: values,
      set: set
    });
    if (f.type === "navGuard") return /*#__PURE__*/React.createElement(NavGuardField, {
      values: values,
      set: set
    });
    if (f.type === "endRule") return /*#__PURE__*/React.createElement(EndRuleField, {
      values: values,
      set: set
    });
    if (f.type === "dcaRange") return /*#__PURE__*/React.createElement(DcaRangeField, {
      values: values,
      set: set
    });
    if (f.type === "tpMode") return /*#__PURE__*/React.createElement(TpModeField, {
      f: f,
      value: value,
      onChange: onChange,
      values: values,
      set: set
    });
    if (f.type === "dcaSummary") return /*#__PURE__*/React.createElement(DcaSummaryField, {
      values: values
    });
    if (f.type === "dcaTotal") return /*#__PURE__*/React.createElement(DcaTotalField, {
      f: f,
      values: values
    });
    if (f.type === "modeRows") return /*#__PURE__*/React.createElement(ModeRows, {
      values: values,
      set: set
    });
    if (f.type === "unitStepper") return /*#__PURE__*/React.createElement(UnitStepper, {
      label: f.label,
      value: value,
      onChange: onChange,
      unit: values[f.unitKey],
      onUnitChange: u => set(f.unitKey, u),
      options: f.unitOptions,
      step: f.step,
      min: f.min
    });
    if (f.type === "textarea") return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, f.label), /*#__PURE__*/React.createElement("textarea", {
      value: value || "",
      onChange: e => onChange(e.target.value),
      placeholder: f.placeholder,
      rows: 4,
      style: {
        width: "100%",
        resize: "vertical",
        padding: "12px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)",
        color: "var(--ink-1)",
        font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)",
        outline: "none"
      }
    }), f.hint ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, f.hint) : null);
    if (f.type === "skillFile") {
      const fname = value && value.name;
      return /*#__PURE__*/React.createElement("div", {
        style: {
          display: "grid",
          gap: 8
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: "var(--ink-1)"
        }
      }, f.label), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "14px 16px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: "1px solid var(--line-1)"
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          display: "grid",
          gap: 3,
          minWidth: 0,
          flex: 1
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: "var(--ink-1)"
        }
      }, fname || "No skill file attached"), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
          color: "var(--text-subtle)"
        }
      }, "Markdown only. Stored as advisory guidance and never granted execution authority.")), /*#__PURE__*/React.createElement("label", {
        style: {
          cursor: "pointer",
          display: "inline-flex",
          flex: "0 0 auto"
        }
      }, /*#__PURE__*/React.createElement("input", {
        type: "file",
        accept: ".md",
        style: {
          display: "none"
        },
        onChange: e => onChange(e.target.files && e.target.files[0] ? e.target.files[0] : null)
      }), /*#__PURE__*/React.createElement("span", {
        style: {
          padding: "8px 16px",
          borderRadius: 999,
          border: "1px solid var(--line-1)",
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: "var(--ink-1)",
          whiteSpace: "nowrap"
        }
      }, "Upload .md"))), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
          color: "var(--text-subtle)"
        }
      }, "Upload a markdown file when you want a reusable trading doctrine. The file is stored with the agent and used during entry timing only."));
    }
    if (f.type === "tradfiModes") return /*#__PURE__*/React.createElement(TradFiModes, {
      value: value,
      onChange: onChange
    });
    if (f.type === "weights") return /*#__PURE__*/React.createElement(WeightsField, {
      value: value,
      onChange: onChange,
      values: values,
      set: set
    });
    if (f.type === "check") return /*#__PURE__*/React.createElement(Checkbox, {
      checked: !!value,
      onChange: onChange
    }, f.text);
    if (f.type === "radioCheck") return /*#__PURE__*/React.createElement(Checkbox, {
      checked: values[f.k] === f.value,
      onChange: () => set(f.k, f.value)
    }, f.text);
    if (f.type === "codeToggle") return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: !!value,
      onChange: onChange
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, f.code), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, f.text));
    if (f.type === "select") return /*#__PURE__*/React.createElement(Select, {
      label: f.label,
      value: value,
      options: f.options,
      hint: f.hint,
      onChange: e => onChange(e.target.value)
    });
    if (f.alignAsCheckbox) return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        gap: 8,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        minHeight: 20,
        font: "var(--type-body-md)",
        color: "var(--ink-1)"
      }
    }, f.label), /*#__PURE__*/React.createElement(NumStepper, {
      value: value,
      onChange: onChange,
      step: f.step || 1,
      min: f.min,
      max: f.max,
      suffix: f.suffix,
      noLimitAtMin: f.noLimitAtMin
    }));
    const locked = f.lockedByPreset && f.lockedByPreset.includes(preset);
    return /*#__PURE__*/React.createElement("div", {
      style: locked ? {
        opacity: 0.45,
        pointerEvents: "none"
      } : undefined
    }, /*#__PURE__*/React.createElement(Input, {
      label: f.label,
      mono: f.type !== "text",
      value: value,
      prefix: f.prefix,
      suffix: f.suffix,
      hint: f.hint,
      disabled: locked,
      style: f.type !== "text" ? {
        textAlign: "right"
      } : undefined,
      onChange: e => onChange(e.target.value)
    }));
  }
  const GUARDED_ADDRESS = "0x8Ac7A4E1d6f0aB3c95Ff2b1F7d4E5c6A9b0D1e23";

  /* Imported from the execution repo (GuardedAccountSection.tsx) as a static
     design mock: the live version reads the position through the BFF. */
  function GuardedAccount({
    value,
    onChange
  }) {
    const state = value || {
      confirmed: false
    };
    const debts = [{
      symbol: "USDT",
      owed: "1,240.5000 owed",
      ok: true
    }, {
      symbol: "BNB",
      owed: "0.4120 owed",
      ok: true
    }];
    const mono = {
      font: "var(--weight-medium) var(--text-sm)/1.4 var(--font-mono)",
      color: "var(--ink-1)",
      overflowWrap: "anywhere"
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)",
        marginTop: -6,
        maxWidth: "70ch"
      }
    }, "Repayments to this address are final: they cannot be undone."), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
        padding: "12px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "wallet",
      size: 14
    }), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, GUARDED_ADDRESS), /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      variant: "ghost"
    }, "Guard a different address")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12,
        padding: 14,
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(StatusBadge, {
      pill: true,
      status: "live",
      label: "Guardable"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "Health factor 1.34 \xB7 liquidation basis \xB7 block 54,912,880"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--profit)"
      }
    }, "matches Venus's own account-liquidity call")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 6
      }
    }, debts.map(d => /*#__PURE__*/React.createElement("div", {
      key: d.symbol,
      style: {
        display: "flex",
        gap: 12,
        alignItems: "baseline",
        flexWrap: "wrap",
        font: "var(--type-mono-xs)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--ink-1)"
      }
    }, d.symbol), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, d.owed), /*#__PURE__*/React.createElement("span", {
      style: {
        color: d.ok ? "var(--profit)" : "var(--warn)"
      }
    }, d.ok ? "this guard can repay it" : "v1 cannot repay this market")))), /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0,
        color: "var(--text-subtle)",
        font: "var(--type-body-sm)"
      }
    }, "The guard's working range is 1.0 < HF < trigger; an account already liquidatable races bots and usually loses.")), /*#__PURE__*/React.createElement(Checkbox, {
      checked: !!state.confirmed,
      onChange: next => onChange({
        ...state,
        confirmed: next
      })
    }, "I understand repayments to this address cannot be reversed"));
  }
  function Group({
    section,
    values,
    set,
    preset
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 14
      }
    }, section.title ? /*#__PURE__*/React.createElement("span", {
      className: "fl-eyebrow"
    }, section.title, section.titleSuffix ? /*#__PURE__*/React.createElement("span", {
      style: {
        letterSpacing: "0.9px"
      }
    }, " ", section.titleSuffix) : null) : null, section.note ? /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)",
        marginTop: -6
      }
    }, section.note) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: section.cols ? `repeat(${section.cols}, minmax(0, 1fr))` : "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 16,
        alignItems: "start"
      }
    }, section.fields.filter(f => !"check codeToggle radioCheck pool textarea skillFile liquidityChart priceRangeGroup scheduleGroup navGuard endRule modeRows guarded tradfiModes weights dcaSummary".split(" ").includes(f.type)).map(f => /*#__PURE__*/React.createElement(Field, {
      key: f.k,
      f: f,
      value: values[f.k],
      onChange: v => set(f.k, v),
      values: values,
      set: set,
      preset: preset
    }))), section.fields.filter(f => f.type === "guarded" || f.type === "pool" || f.type === "textarea" || f.type === "skillFile" || f.type === "liquidityChart" || f.type === "priceRangeGroup" || f.type === "scheduleGroup" || f.type === "navGuard" || f.type === "endRule" || f.type === "modeRows" || f.type === "tradfiModes" || f.type === "weights" || f.type === "dcaSummary").map(f => /*#__PURE__*/React.createElement(Field, {
      key: f.k,
      f: f,
      value: values[f.k],
      onChange: v => set(f.k, v),
      values: values,
      set: set,
      preset: preset
    })), /*#__PURE__*/React.createElement("div", {
      style: section.checkRow ? {
        display: "flex",
        flexWrap: "wrap",
        gap: "14px 32px"
      } : {
        display: "grid",
        gap: 14
      }
    }, section.fields.filter(f => f.type === "check" || f.type === "codeToggle" || f.type === "radioCheck").map((f, i) => /*#__PURE__*/React.createElement(Field, {
      key: f.k + i,
      f: f,
      value: values[f.k],
      onChange: v => set(f.k, v),
      values: values,
      set: set,
      preset: preset
    }))));
  }
  function DeployAgentSection({
    go
  }) {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        marginBottom: 44,
        paddingBottom: 40,
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 10,
        marginBottom: 26
      }
    }, /*#__PURE__*/React.createElement("h2", {
      style: {
        font: "var(--weight-semibold) var(--text-3xl)/var(--leading-tight) var(--font-sans)",
        display: "flex",
        gap: "0.34em",
        flexWrap: "wrap",
        alignItems: "flex-end"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Deploy Your Agent to"), /*#__PURE__*/React.createElement(RotatingWord, null)), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "62ch"
      }
    }, "The Smart Money Era is here. Agents live 24/7 on-chain.")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: 14
      }
    }, KINDS.map(k => /*#__PURE__*/React.createElement("button", {
      key: k.id,
      onClick: () => go(`/deploy/${k.id}`),
      style: {
        textAlign: "left",
        cursor: "pointer",
        background: "var(--surface-card)",
        border: `1px solid ${k.color}`,
        borderRadius: "var(--radius-md)",
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        transition: "background 140ms"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 37,
        height: 37,
        borderRadius: "var(--radius-sm)",
        background: k.tint,
        color: k.color,
        display: "grid",
        placeItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: k.icon,
      size: 22
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)",
        color: "var(--ink-1)",
        fontSize: 18
      }
    }, k.label)), /*#__PURE__*/React.createElement("span", {
      style: {
        color: k.color,
        display: "grid",
        placeItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-right",
      size: 14
    }))), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, k.blurb), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: k.color,
        marginTop: "auto"
      }
    }, "Customise")))));
  }
  function DeployAgentScreen({
    kind,
    go,
    embedded,
    initialPreset,
    onSave,
    onCancel
  }) {
    const active = KINDS.find(k => k.id === kind) || KINDS[0];
    const id = active.id;
    const presets = PRESETS[id];
    const [mode, setMode] = React.useState("Paper");
    const [preset, setPreset] = React.useState(initialPreset || DEFAULT_PRESET[id]);
    const [values, setValues] = React.useState(() => defaults(id, initialPreset || DEFAULT_PRESET[id]));
    const [showAdv, setShowAdv] = React.useState(false);
    const [sim, setSim] = React.useState(null);
    const [deploying, setDeploying] = React.useState(0);
    const [deployDone, setDeployDone] = React.useState(false);
    const [depth, setDepth] = React.useState("Light");
    const [window_, setWindow] = React.useState({
      start: "2026-07-01",
      end: "2026-08-10",
      capital: "1,000"
    });
    const setWin = (k, v) => setWindow(s => ({
      ...s,
      [k]: v
    }));
    const set = (k, v) => setValues(s => ({
      ...s,
      [k]: v
    }));
    React.useEffect(() => {
      if (embedded) return;
      setPreset(DEFAULT_PRESET[id]);
      setValues(defaults(id, DEFAULT_PRESET[id]));
      setShowAdv(false);
      setSim(null);
    }, [id]);
    const applyPreset = p => {
      setPreset(p.id);
      if (id === "lp" || p.id === "tradfi" || preset === "tradfi") setValues(defaults(id, p.id));else setValues(s => ({
        ...s,
        ...p.set
      }));
      setSim(null);
    };
    const presetIdx = Math.max(0, presets.findIndex(p => p.id === preset));
    const runSim = () => setSim(SIM[id][presetIdx] || SIM[id][0]);
    const sections = sectionsFor(id, preset, values);
    const primary = sections.filter(s => !s.adv);
    const advanced = sections.filter(s => s.adv);
    return /*#__PURE__*/React.createElement("div", {
      className: embedded ? undefined : "fl-shell",
      style: embedded ? undefined : {
        maxWidth: 1080
      }
    }, !embedded ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement("span", {
        style: {
          display: "grid",
          placeItems: "center",
          transform: "rotate(180deg)"
        }
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "arrow-right",
        size: 13
      })),
      onClick: () => go("/")
    }, "Back to marketplace"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 24,
        flexWrap: "wrap",
        margin: "20px 0 26px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 52,
        height: 52,
        borderRadius: "var(--radius-sm)",
        background: active.tint,
        color: active.color,
        display: "grid",
        placeItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: active.icon,
      size: 35
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)"
      }
    }, "Deploy your ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: active.color
      }
    }, active.label.replace(" Agent", "")), " Agent"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, active.blurb))), /*#__PURE__*/React.createElement(SegmentedToggle, {
      options: ["Paper", "Live"],
      value: mode,
      onChange: setMode,
      accent: true
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        marginBottom: 22,
        flexWrap: "wrap"
      }
    }, KINDS.map(k => /*#__PURE__*/React.createElement("button", {
      key: k.id,
      onClick: () => go(`/deploy/${k.id}`),
      style: {
        cursor: "pointer",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: k.id === id ? k.color : "var(--text-subtle)",
        background: k.id === id ? k.tint : "transparent",
        border: `1px solid ${k.id === id ? k.color : "var(--line-1)"}`,
        borderRadius: 999,
        padding: "8px 14px",
        display: "flex",
        alignItems: "center",
        gap: 7
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: k.icon,
      size: 13
    }), k.label)))) : null, /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderTop: `2px solid ${active.color}`,
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        padding: 24
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 14,
        marginBottom: 26
      }
    }, (VENUES[id] || []).length ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        flexWrap: "wrap"
      }
    }, VENUES[id].map(v => /*#__PURE__*/React.createElement(VenueChip, {
      key: v,
      v: v
    })))) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-eyebrow"
    }, "Execution model"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 18,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("a", {
      href: GUIDE_LINKS[id],
      target: "_blank",
      rel: "noreferrer",
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-subtle)",
        textDecoration: "underline",
        textUnderlineOffset: 3
      }
    }, "Guides"), /*#__PURE__*/React.createElement("a", {
      href: TUTORIAL_LINK,
      target: "_blank",
      rel: "noreferrer",
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-subtle)",
        textDecoration: "underline",
        textUnderlineOffset: 3
      }
    }, "Tutorial Videos"), /*#__PURE__*/React.createElement("button", {
      onClick: () => {
        setPreset(DEFAULT_PRESET[id]);
        setValues(defaults(id, DEFAULT_PRESET[id]));
        setSim(null);
      },
      style: {
        cursor: "pointer",
        background: "none",
        border: "none",
        padding: 0,
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-subtle)",
        textDecoration: "underline",
        textUnderlineOffset: 3
      }
    }, "Reset parameters to defaults"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 10
      }
    }, presets.map(p => {
      const on = p.id === preset;
      return /*#__PURE__*/React.createElement("button", {
        key: p.id,
        onClick: () => applyPreset(p),
        style: {
          textAlign: "left",
          cursor: "pointer",
          display: "grid",
          gap: 6,
          padding: "12px 14px",
          borderRadius: "var(--radius-sm)",
          background: on ? active.tint : "var(--surface-sunken)",
          border: `1px solid ${on ? active.color : "var(--line-1)"}`
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: on ? active.color : "var(--ink-1)"
        }
      }, p.label), p.gap ? /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
          color: on ? active.color : "var(--text-muted)"
        }
      }, p.gap) : null, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
          color: "var(--text-subtle)"
        }
      }, p.note));
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 24
      }
    }, primary.map(s => /*#__PURE__*/React.createElement(Group, {
      key: s.title,
      section: s,
      values: values,
      set: set,
      preset: preset
    }))), advanced.length ? /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 24,
        paddingTop: 20,
        borderTop: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: () => setShowAdv(v => !v),
      style: {
        cursor: "pointer",
        background: "none",
        border: "none",
        padding: 0,
        display: "flex",
        alignItems: "center",
        gap: 8,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        placeItems: "center",
        color: active.color,
        transform: showAdv ? "rotate(90deg)" : "none",
        transition: "transform 120ms"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-right",
      size: 13
    })), showAdv ? "Hide advanced settings" : "Show advanced settings"), showAdv ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 24,
        marginTop: 20
      }
    }, advanced.map(s => /*#__PURE__*/React.createElement(Group, {
      key: s.title,
      section: s,
      values: values,
      set: set,
      preset: preset
    }))) : null) : null, id !== "grid" && id !== "trading" && id !== "lp" && id !== "health" ? /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 24,
        paddingTop: 20,
        borderTop: "1px solid var(--line-1)",
        display: "grid",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-eyebrow"
    }, "Sandbox"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)",
        marginTop: -6,
        maxWidth: "70ch"
      }
    }, active.simNote), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 16,
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement(Input, {
      label: active.simLabel + " · start",
      mono: true,
      value: window_.start,
      onChange: e => setWin("start", e.target.value)
    }), /*#__PURE__*/React.createElement(Input, {
      label: active.simLabel + " · end",
      mono: true,
      value: window_.end,
      onChange: e => setWin("end", e.target.value)
    }), /*#__PURE__*/React.createElement(Input, {
      label: "Initial capital",
      mono: true,
      prefix: "$",
      value: window_.capital,
      onChange: e => setWin("capital", e.target.value)
    }), /*#__PURE__*/React.createElement(Select, {
      label: "Search depth",
      value: depth,
      options: ["Light", "Deep", "Ultra Deep"],
      hint: "Deeper searches test more candidate settings.",
      onChange: e => setDepth(e.target.value)
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 10,
        flexWrap: "wrap",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm",
      onClick: runSim
    }, "Run backtest"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      onClick: runSim
    }, "Optimise (", depth, ")"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm"
    }, "Save model")), sim ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: 1,
        background: "var(--line-1)",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        overflow: "hidden"
      }
    }, [sim.pnl, sim.win, sim.dd, sim.n].map((v, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        background: "var(--surface-sunken)",
        padding: "14px 16px",
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, SIM_LABELS[id][i]), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
        color: i === 2 ? "var(--loss)" : i === 0 ? active.color : "var(--ink-1)"
      }
    }, v)))) : null) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
        marginTop: 26,
        paddingTop: 20,
        borderTop: "1px solid var(--line-1)"
      }
    }, embedded ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      size: "lg",
      onClick: () => onSave && onSave({
        preset,
        values
      })
    }, "Save"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: onCancel
    }, "Cancel"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)",
        marginLeft: "auto"
      }
    }, "Changes apply to the live agent immediately.")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      size: "lg",
      disabled: deploying > 0 && !deployDone,
      onClick: () => {
        setDeployDone(false);
        setDeploying(n => n + 1);
      }
    }, deploying > 0 && !deployDone ? "Deploying…" : "Deploy " + active.label), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: () => {
        setPreset(DEFAULT_PRESET[id]);
        setValues(defaults(id, DEFAULT_PRESET[id]));
        setSim(null);
      }
    }, "Reset to preset"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)",
        marginLeft: "auto"
      }
    }, mode === "Paper" ? "Paper mode runs the same logic with no funds at risk." : "Live mode signs with a scoped session key. No withdrawals."))), !embedded && deploying > 0 && window.DeployRun ? /*#__PURE__*/React.createElement(window.DeployRun, {
      key: deploying,
      kind: id,
      label: active.label,
      color: active.color,
      onFinished: () => setDeployDone(true),
      onOpenAgent: () => go("/my"),
      onReset: () => {
        setDeployDone(false);
        setDeploying(n => n + 1);
      },
      onClose: () => {
        setDeploying(0);
        setDeployDone(false);
      }
    }) : null));
  }
  Object.assign(window, {
    DeployAgentSection,
    DeployAgentScreen,
    PRESETS
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/DeployAgentSection-standalone.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/DeployAgentSection.jsx
try { (() => {
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const Input = p => {
    const C = NS().Input;
    return C ? React.createElement(C, p) : null;
  };
  const Select = p => {
    const C = NS().Select;
    return C ? React.createElement(C, p) : null;
  };
  const Checkbox = p => {
    const C = NS().Checkbox;
    return C ? React.createElement(C, p) : null;
  };
  const StatusBadge = p => {
    const C = NS().StatusBadge;
    return C ? React.createElement(C, p) : null;
  };
  const SegmentedToggle = p => {
    const C = NS().SegmentedToggle;
    return C ? React.createElement(C, p) : null;
  };
  const WORDS = [{
    word: "Trading",
    color: "var(--cat-yield)"
  }, {
    word: "LPing",
    color: "var(--cat-lp)"
  }, {
    word: "Lending",
    color: "var(--cat-health)"
  }];
  const KINDS = [{
    id: "grid",
    label: "Grid Agent",
    icon: "grid-trading",
    color: "var(--cat-grid)",
    tint: "var(--cat-grid-tint)",
    blurb: "Automated grid market making that buys low and sells high as market price moves.",
    simLabel: "Backtest window",
    simNote: "Replays the ladder against historical pair data before any capital moves."
  }, {
    id: "trading",
    label: "Trading Agent",
    icon: "yield",
    color: "var(--cat-yield)",
    tint: "var(--cat-yield-tint)",
    blurb: "Screens eligible markets, sizes entries, and automatically manages buys & exits 24/7.",
    simLabel: "Backtest window",
    simNote: "Replays the model against historical pair data before any capital moves."
  }, {
    id: "lp",
    label: "LP Agent",
    icon: "lp-rebalance",
    color: "var(--cat-lp)",
    tint: "var(--cat-lp-tint)",
    blurb: "Routes liquidity to the best APR or fees with auto rebalance, compound & risk exits.",
    simLabel: "Backtest window",
    simNote: "Replays range, rebalance and fee behaviour over the selected pool history."
  }, {
    id: "health",
    label: "Lending Agent",
    icon: "health-shield",
    color: "var(--cat-health)",
    tint: "var(--cat-health-tint)",
    blurb: "Monitors lending positions loan health and automatically repays before liquidation.",
    simLabel: "Stress window",
    simNote: "Replays the collateral drawdown of the window against your triggers."
  }];
  const GUIDE_LINKS = {
    grid: "https://docs.4lpha.tech/#grid",
    trading: "https://docs.4lpha.tech/#trading",
    lp: "https://docs.4lpha.tech/#lp",
    health: "https://docs.4lpha.tech/#lending"
  };
  const TUTORIAL_LINK = "https://www.youtube.com/watch?v=1uIeKGeg1no&list=PLOMsGmPsK-0Q";
  const VENUES = {
    grid: ["PancakeSwap"],
    trading: ["Four.meme", "Flap.sh", "bStocks", "Uniswap", "Ondo", "PancakeSwap"],
    lp: ["PancakeSwap"],
    health: ["Venus"]
  };
  const MODELS = ["GLM-4-32B", "Grok-4.3", "DeepSeek V4 Pro", "GPT-5.1", "Claude Sonnet 4.6", "Qwen3 Max"];
  const FALLBACKS = ["Gemini 2.5 Flash Lite", "DeepSeek Chat V3.1", "Qwen Flash"];

  /* Execution models — quant-tuned starting defaults per asset tier / posture.
     Picking one overwrites the primary controls it lists in `set`. */
  const PRESETS = {
    grid: [{
      id: "tight",
      label: "Tight Scalp",
      gap: "up to 0,45%",
      note: "Dense levels, highest fill rate.",
      set: {
        takeProfit: "3",
        stopLoss: "5"
      }
    }, {
      id: "balanced",
      label: "Balanced",
      gap: "up to 0,90%",
      note: "Standard ladder for BNB pairs.",
      set: {
        takeProfit: "6",
        stopLoss: "10"
      }
    }, {
      id: "wide",
      label: "Wide Band",
      gap: "up to 1,50%",
      note: "Fewer levels, lower churn.",
      set: {
        takeProfit: "12",
        stopLoss: "15"
      }
    }, {
      id: "volatile",
      label: "High Volatility",
      gap: "up to 3,00%",
      note: "Wide band for thin pairs.",
      set: {
        takeProfit: "25",
        stopLoss: "25"
      }
    }],
    trading: [{
      id: "tradfi",
      label: "TradFi",
      agenticWallet: true,
      note: "Tokenized US stocks only (bStocks + Ondo)",
      set: {}
    }, {
      id: "blue",
      label: "Mid-Cap",
      note: "$10M – $1B. Balanced entry gate and sizing",
      set: {
        confidence: "80",
        minMcap: "10,000,000",
        maxMcap: "1,000,000,000",
        perTrade: "0.02",
        tp1: "40",
        stopLoss: "25",
        holdTime: "1,440",
        maxPositions: "3"
      }
    }, {
      id: "mid",
      label: "Degen",
      note: "Runners under $1M selected from Four.meme and Flap.sh",
      set: {
        confidence: "75",
        minMcap: "",
        maxMcap: "1,000,000",
        perTrade: "0.01",
        tp1: "60",
        stopLoss: "35",
        holdTime: "480",
        maxPositions: "4"
      }
    }, {
      id: "small",
      label: "Sigma",
      note: "Machine learning to spot daily runners by 4lpha",
      set: {
        confidence: "72",
        minMcap: "",
        maxMcap: "",
        perTrade: "0.005",
        tp1: "100",
        stopLoss: "50",
        holdTime: "120",
        maxPositions: "5"
      }
    }],
    lp: [{
      id: "wide",
      label: "Sigma",
      note: "Machine learning to route liquidity for the highest available Fee & APR.",
      set: {
        perTrade: "0.02",
        capital: "0.1",
        maxPositions: "3",
        routeBy: "fee",
        noReentry: true,
        tp1: "40",
        stopLoss: "25",
        holdTime: "1,440",
        moonbag: true,
        rebalanceOn: true,
        compoundOn: true,
        slippage: "3",
        gas: "Standard",
        primary: "GLM-4-32B",
        fallback: "Gemini 2.5 Flash Lite"
      }
    }, {
      id: "blue",
      label: "Custom",
      note: "Manually select a pool for the LP Agent to manage the position.",
      set: {
        width: "8",
        checkEvery: "60",
        outDelay: "300",
        rebalanceMode: "Both ways"
      }
    }],
    health: [{
      id: "conservative",
      label: "Conservative",
      note: "Acts early, restores a large buffer.",
      set: {
        trigger: "1.35",
        target: "1.90",
        reservePct: "30"
      }
    }, {
      id: "balanced",
      label: "Balanced",
      note: "Standard buffer for BNB collateral.",
      set: {
        trigger: "1.20",
        target: "1.50",
        reservePct: "20"
      }
    }, {
      id: "aggressive",
      label: "Aggressive",
      note: "Keeps capital deployed, thinner margin of safety.",
      set: {
        trigger: "1.10",
        target: "1.35",
        reservePct: "15"
      }
    }]
  };
  const DEFAULT_PRESET = {
    grid: "balanced",
    trading: "small",
    lp: "blue",
    health: "balanced"
  };
  const CONFIG = {
    grid: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "Grid Agent 01"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "0.02",
        step: 0.01,
        min: 0.02,
        suffix: "BNB"
      }, {
        k: "utilization",
        label: "Capital utilization",
        type: "stepper",
        hintInline: true,
        v: "50",
        step: 5,
        min: 30,
        max: 50,
        suffix: "%",
        hint: "Share of total capital held in live grid orders. Between 30% and 50%; the rest stays as idle inventory."
      }, {
        k: "requoteMode",
        type: "hidden",
        v: "limit"
      }, {
        k: "maxRequotes",
        label: "Max requotes daily",
        type: "limitNum",
        modeKey: "requoteMode",
        v: "10",
        step: 1,
        min: 1,
        hint: "How many times per day the agent may cancel and re-place the ladder. Toggle Unlimited to remove the daily cap."
      }]
    }, {
      title: "Pool",
      fields: [{
        k: "pool",
        label: "Pool",
        type: "pool",
        v: "WBNB-USDT-001"
      }]
    }, {
      title: "Exit",
      fields: [{
        k: "tpOn",
        type: "hidden",
        v: true
      }, {
        k: "takeProfit",
        label: "Take profit",
        type: "numToggle",
        on: "tpOn",
        v: "6",
        suffix: "%"
      }, {
        k: "slOn",
        type: "hidden",
        v: true
      }, {
        k: "stopLoss",
        label: "Stop loss",
        type: "numToggle",
        on: "slOn",
        v: "10",
        suffix: "%"
      }]
    }, {
      title: "Advanced settings",
      adv: true,
      fields: [{
        k: "gas",
        label: "Gas priority",
        type: "select",
        v: "Standard",
        options: ["Low", "Standard", "High"]
      }, {
        k: "quicknode",
        label: "QuickNode RPC x402",
        type: "toggle",
        v: false,
        text: "Pay per request for faster reads",
        exclusiveWith: "customRpc"
      }, {
        k: "customRpc",
        label: "Custom RPC",
        type: "toggle",
        v: false,
        text: "Use your own RPC endpoint",
        exclusiveWith: "quicknode",
        inputKey: "customRpcUrl",
        inputPlaceholder: "https://your-rpc-endpoint.com"
      }]
    }],
    trading: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "Trading Agent 01"
      }, {
        k: "perTrade",
        label: "BNB per entry",
        type: "stepper",
        v: "0.005",
        step: 0.002,
        min: 0.005,
        suffix: "BNB"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "0.02",
        step: 0.01,
        min: 0.02,
        suffix: "BNB"
      }, {
        k: "maxPositions",
        label: "Max open positions",
        type: "stepper",
        v: "3",
        step: 1,
        min: 1
      }]
    }, {
      title: "Entry filter",
      fields: [{
        k: "minMcap",
        label: "Min market cap",
        type: "num",
        v: "10,000,000",
        prefix: "$",
        lockedByPreset: ["small"]
      }, {
        k: "maxMcap",
        label: "Max market cap",
        type: "num",
        v: "",
        prefix: "$",
        hint: "Leave empty for no ceiling.",
        lockedByPreset: ["small"]
      }, {
        k: "noReentry",
        label: "check",
        type: "check",
        v: true,
        text: "No re-entry"
      }]
    }, {
      title: "Exit (if you do not make a choice, the LLM model will decide)",
      fields: [{
        k: "tp1On",
        type: "hidden",
        v: true
      }, {
        k: "tp1",
        label: "Take profit",
        type: "numToggle",
        on: "tp1On",
        v: "100",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "stopLossOn",
        type: "hidden",
        v: true
      }, {
        k: "stopLoss",
        label: "Stop loss",
        type: "numToggle",
        on: "stopLossOn",
        v: "50",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "holdTime",
        label: "Max holding time",
        type: "num",
        v: "480",
        suffix: "min",
        alignAsCheckbox: true,
        step: 60,
        noLimitAtMin: true
      }, {
        k: "moonbag",
        label: "check",
        type: "check",
        v: true,
        text: "Move the stop to break-even after the last take-profit target fills."
      }]
    }, {
      title: "Risk and execution",
      fields: [{
        k: "slippage",
        label: "Slippage tolerance",
        type: "stepper",
        v: "3",
        step: 0.5,
        min: 0.5,
        max: 5,
        suffix: "%",
        hint: "Between 0.5% and 5%."
      }, {
        k: "gas",
        label: "Gas priority",
        type: "select",
        v: "Standard",
        options: ["Low", "Standard", "High"]
      }, {
        k: "primary",
        label: "Primary model",
        type: "select",
        v: "GLM-4-32B",
        options: MODELS
      }, {
        k: "fallback",
        label: "Fallback model",
        type: "select",
        v: "Gemini 2.5 Flash Lite",
        options: FALLBACKS
      }]
    }, {
      title: "Advanced settings",
      adv: true,
      note: "Pay-per-call data feeds and optional trading guidance. These never override wallet controls, slippage, stop-loss, or rug protection.",
      fields: [{
        k: "quicknode",
        label: "QuickNode RPC x402",
        type: "toggle",
        v: false,
        text: "Pay per request for faster reads",
        exclusiveWith: "customRpc"
      }, {
        k: "customRpc",
        label: "Custom RPC",
        type: "toggle",
        v: false,
        text: "Use your own RPC endpoint",
        exclusiveWith: "quicknode",
        inputKey: "customRpcUrl",
        inputPlaceholder: "https://your-rpc-endpoint.com"
      }, {
        k: "cmcHub",
        label: "CMC Agent Hub x402",
        type: "toggle",
        v: false,
        text: "Pay per request for CoinMarketCap agent data"
      }, {
        k: "instructions",
        label: "Instructions",
        type: "textarea",
        v: "",
        placeholder: "Example: Prefer clean momentum reclaims with confirming volume. Avoid chasing vertical candles after the first impulse.",
        hint: "Soft preference layer only. Use plain English or Chinese to describe the setups this agent should favor or avoid. This is applied during entry timing only."
      }, {
        k: "skillFile",
        label: "Add Skill",
        type: "skillFile",
        v: null
      }]
    }],
    lp: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "LP Agent 01"
      }, {
        k: "perTrade",
        label: "Deposit per position",
        type: "stepper",
        v: "0.02",
        step: 0.01,
        min: 0.01,
        suffix: "BNB"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "0.1",
        step: 0.01,
        min: 0.02,
        suffix: "BNB"
      }, {
        k: "maxPositions",
        label: "Max open positions",
        type: "stepper",
        v: "3",
        step: 1,
        min: 1
      }]
    }, {
      title: "Entry filter",
      fields: [{
        k: "routeBy",
        type: "radioCheck",
        value: "fee",
        v: "fee",
        text: "Highest fee"
      }, {
        k: "routeBy",
        type: "radioCheck",
        value: "volume",
        v: "fee",
        text: "Highest volume"
      }, {
        k: "noReentry",
        label: "check",
        type: "check",
        v: true,
        text: "No re-entry"
      }]
    }, {
      title: "Exit (if you do not make a choice, the LLM model will decide)",
      fields: [{
        k: "tp1On",
        type: "hidden",
        v: true
      }, {
        k: "tp1",
        label: "Take profit",
        type: "numToggle",
        on: "tp1On",
        v: "40",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "stopLossOn",
        type: "hidden",
        v: true
      }, {
        k: "stopLoss",
        label: "Stop loss",
        type: "numToggle",
        on: "stopLossOn",
        v: "25",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "holdTime",
        label: "Max holding time",
        type: "num",
        v: "1,440",
        suffix: "min",
        alignAsCheckbox: true,
        step: 60,
        noLimitAtMin: true
      }, {
        k: "moonbag",
        label: "check",
        type: "check",
        v: true,
        text: "Move the stop to break-even after the last take-profit target fills."
      }]
    }, {
      title: "Position management",
      fields: [{
        k: "rebalanceOn",
        type: "codeToggle",
        code: "AR",
        v: true,
        text: "Auto-rebalance"
      }, {
        k: "compoundOn",
        type: "codeToggle",
        code: "AC",
        v: true,
        text: "Auto-compound"
      }]
    }, {
      title: "Risk and execution",
      fields: [{
        k: "slippage",
        label: "Slippage tolerance",
        type: "stepper",
        v: "3",
        step: 0.5,
        min: 0.5,
        max: 5,
        suffix: "%",
        hint: "Between 0.5% and 5%."
      }, {
        k: "gas",
        label: "Gas priority",
        type: "select",
        v: "Standard",
        options: ["Low", "Standard", "High"]
      }, {
        k: "primary",
        label: "Primary model",
        type: "select",
        v: "GLM-4-32B",
        options: MODELS
      }, {
        k: "fallback",
        label: "Fallback model",
        type: "select",
        v: "Gemini 2.5 Flash Lite",
        options: FALLBACKS
      }]
    }, {
      title: "Advanced settings",
      adv: true,
      note: "Pay-per-call data feeds and optional strategy guidance. These never override wallet controls, slippage, stop-loss, or rug protection.",
      fields: [{
        k: "quicknode",
        label: "QuickNode RPC x402",
        type: "toggle",
        v: false,
        text: "Pay per request for faster reads",
        exclusiveWith: "customRpc"
      }, {
        k: "customRpc",
        label: "Custom RPC",
        type: "toggle",
        v: false,
        text: "Use your own RPC endpoint",
        exclusiveWith: "quicknode",
        inputKey: "customRpcUrl",
        inputPlaceholder: "https://your-rpc-endpoint.com"
      }, {
        k: "cmcHub",
        label: "CMC Agent Hub x402",
        type: "toggle",
        v: false,
        text: "Pay per request for CoinMarketCap agent data"
      }, {
        k: "instructions",
        label: "Instructions",
        type: "textarea",
        v: "",
        placeholder: "Example: Prefer pools with rising volume and tightening spreads. Avoid rebalancing during the first 10 minutes after a CEX listing.",
        hint: "Soft preference layer only. Use plain English or Chinese to describe how this agent should manage the position."
      }, {
        k: "skillFile",
        label: "Add Skill",
        type: "skillFile",
        v: null
      }]
    }],
    lpCustom: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "LP Agent 01"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "0.02",
        step: 0.01,
        min: 0.02,
        suffix: "BNB"
      }]
    }, {
      title: "Pool",
      fields: [{
        k: "pool",
        label: "Pool",
        type: "pool",
        v: "WBNB-USDT-001"
      }]
    }, {
      title: "",
      fields: [{
        k: "liquidityChart",
        type: "liquidityChart",
        v: null
      }]
    }, {
      title: "Price range",
      fields: [{
        k: "minPrice",
        type: "hidden",
        v: "598.40"
      }, {
        k: "maxPrice",
        type: "hidden",
        v: "648.10"
      }, {
        k: "priceRangeUI",
        type: "priceRangeGroup",
        v: null
      }]
    }, {
      title: "Position management",
      fields: [{
        k: "rebalanceOn",
        type: "hidden",
        v: true
      }, {
        k: "compoundOn",
        type: "hidden",
        v: true
      }, {
        k: "tpOn",
        type: "hidden",
        v: false
      }, {
        k: "slOn",
        type: "hidden",
        v: false
      }, {
        k: "rebalanceMode",
        type: "hidden",
        v: "Both ways"
      }, {
        k: "rebalanceSchedule",
        type: "hidden",
        v: "1"
      }, {
        k: "rebalanceCooldown",
        type: "hidden",
        v: "1"
      }, {
        k: "rebalanceCooldownUnit",
        type: "hidden",
        v: "hours"
      }, {
        k: "minFees",
        type: "hidden",
        v: "10"
      }, {
        k: "tpPercent",
        type: "hidden",
        v: "20"
      }, {
        k: "slPercent",
        type: "hidden",
        v: "15"
      }, {
        k: "modeRowsUI",
        type: "modeRows",
        v: null
      }]
    }, {
      title: "Risk and execution",
      fields: [{
        k: "slippage",
        label: "Slippage tolerance",
        type: "stepper",
        v: "3",
        step: 0.5,
        min: 0.5,
        max: 5,
        suffix: "%"
      }, {
        k: "gas",
        label: "Gas priority",
        type: "select",
        v: "Standard",
        options: ["Low", "Standard", "High"]
      }, {
        k: "primary",
        label: "Primary model",
        type: "select",
        v: "GLM-4-32B",
        options: MODELS
      }, {
        k: "fallback",
        label: "Fallback model",
        type: "select",
        v: "Gemini 2.5 Flash Lite",
        options: FALLBACKS
      }]
    }, {
      title: "Advanced settings",
      adv: true,
      note: "Pay-per-call data feeds and optional strategy guidance. These never override wallet controls, slippage, stop-loss, or rug protection.",
      fields: [{
        k: "quicknode",
        label: "QuickNode RPC x402",
        type: "toggle",
        v: false,
        text: "Pay per request for faster reads",
        exclusiveWith: "customRpc"
      }, {
        k: "customRpc",
        label: "Custom RPC",
        type: "toggle",
        v: false,
        text: "Use your own RPC endpoint",
        exclusiveWith: "quicknode",
        inputKey: "customRpcUrl",
        inputPlaceholder: "https://your-rpc-endpoint.com"
      }, {
        k: "cmcHub",
        label: "CMC Agent Hub x402",
        type: "toggle",
        v: false,
        text: "Pay per request for CoinMarketCap agent data"
      }, {
        k: "instructions",
        label: "Instructions",
        type: "textarea",
        v: "",
        placeholder: "Example: Widen the range ahead of scheduled unlocks. Avoid rebalancing during the first 10 minutes after a CEX listing.",
        hint: "Soft preference layer only. Use plain English or Chinese to describe how this agent should manage the position."
      }, {
        k: "skillFile",
        label: "Add Skill",
        type: "skillFile",
        v: null
      }]
    }],
    health: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "Lending Agent 01"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "0.05",
        step: 0.01,
        min: 0.01,
        suffix: "BNB"
      }]
    }, {
      title: "Guarded account",
      fields: [{
        k: "guarded",
        type: "guarded",
        v: null
      }]
    }, {
      title: "Triggers",
      fields: [{
        k: "trigger",
        label: "Act below health factor",
        type: "stepper",
        v: "1.20",
        step: 0.05,
        min: 1.05
      }, {
        k: "target",
        label: "Restore health factor to",
        type: "stepper",
        v: "1.50",
        step: 0.05,
        max: 3.00
      }, {
        k: "reservePct",
        label: "Reserve kept as BNB",
        type: "stepper",
        v: "20",
        step: 5,
        min: 10,
        max: 50,
        suffix: "%",
        hint: "The rest is swapped to USDT and supplied to Venus."
      }]
    }, {
      title: "Repair",
      fields: [{
        k: "maxRepay",
        label: "Max repay per event",
        type: "stepper",
        v: "",
        prefix: "$",
        step: 1,
        min: 0,
        hint: "Suggested from supported debt and Total capital once account data and BNB price are available. You can enter your own amount."
      }, {
        k: "rescueCount",
        label: "Rescues to reserve gas for",
        type: "stepper",
        v: "6",
        step: 1,
        min: 1,
        max: 24,
        hint: "The guard will still rescue beyond this — refusing a rescue is the trap it exists to avoid."
      }, {
        k: "cooldown",
        label: "Cooldown between repays",
        type: "stepper",
        v: "300",
        step: 60,
        min: 300,
        max: 86400,
        suffix: "sec"
      }]
    }]
  };

  /* TradFi — tokenized equities. One execution model with four modes; each mode
     swaps the whole form, so the filters stay specific to what that mode does. */
  const TRADFI_MODES = [{
    id: "ai",
    label: "AI Trade",
    icon: ((window.__resources&&window.__resources["a_mode_ai_png"])||"../../assets/mode-ai.png"),
    agenticWallet: true,
    note: "The model screens tokenized equities and manages entries and exits."
  }, {
    id: "sched",
    label: "Schedule buy",
    icon: ((window.__resources&&window.__resources["a_mode_sched_png"])||"../../assets/mode-sched.png"),
    note: "Buys a fixed amount of one tokenized stock on a set frequency."
  }, {
    id: "dca",
    label: "Auto DCA",
    icon: ((window.__resources&&window.__resources["a_mode_dca_png"])||"../../assets/mode-dca.png"),
    note: "Opens with a base order, then adds a DCA order each time price drops one step."
  }, {
    id: "smart",
    label: "Smart Portfolio",
    icon: ((window.__resources&&window.__resources["a_mode_smart_png"])||"../../assets/mode-smart.png"),
    note: "Holds a weighted basket and rebalances back to target."
  }];
  const TF_STOCKS = ["NVDAx", "TSLAx", "AAPLx", "MSFTx", "GOOGLx", "METAx", "AMZNx", "COINx", "MSTRx", "SPYx"];
  const TF_WEIGHTS = [{
    sym: "NVDAx",
    w: "30"
  }, {
    sym: "TSLAx",
    w: "25"
  }, {
    sym: "AAPLx",
    w: "25"
  }, {
    sym: "SPYx",
    w: "20"
  }];
  function TradFiModes({
    value,
    onChange
  }) {
    const [hover, setHover] = React.useState(null);
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 10
      }
    }, TRADFI_MODES.map(m => {
      const on = m.id === (value || "ai");
      const tip = hover === m.id;
      return /*#__PURE__*/React.createElement("div", {
        key: m.id,
        style: {
          position: "relative"
        },
        onMouseEnter: () => setHover(m.id),
        onMouseLeave: () => setHover(h => h === m.id ? null : h)
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        onClick: () => onChange(m.id),
        title: "",
        style: {
          width: "100%",
          textAlign: "center",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          padding: "10px 14px",
          borderRadius: "var(--radius-sm)",
          background: on ? "var(--cat-yield-tint)" : "var(--surface-sunken)",
          border: `1px solid ${on ? "var(--cat-yield)" : "var(--line-1)"}`
        }
      }, /*#__PURE__*/React.createElement("span", {
        "aria-hidden": "true",
        style: {
          width: 32,
          height: 32,
          flex: "0 0 auto",
          display: "block",
          background: on ? "var(--cat-yield)" : "var(--ink-1)",
          opacity: on ? 1 : 0.65,
          WebkitMaskImage: `url("${m.icon}")`,
          maskImage: `url("${m.icon}")`,
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center"
        }
      }), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: on ? "var(--cat-yield)" : "var(--ink-1)"
        }
      }, m.label)), m.agenticWallet ? /*#__PURE__*/React.createElement("span", {
        "aria-label": "Supports Agentic Wallet",
        title: "Supports Agentic Wallet",
        style: {
          position: "absolute",
          top: -8,
          right: 10,
          display: "flex",
          alignItems: "center",
          height: 18,
          padding: "0 7px",
          borderRadius: 999,
          background: "var(--surface-card)",
          border: "1px solid rgb(240 185 11 / 0.45)",
          pointerEvents: "none",
          width: 69
        }
      }, /*#__PURE__*/React.createElement("img", {
        src: ((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||"../../assets/protocols/binance-agentic-wallet.png"),
        alt: "",
        style: {
          height: 7,
          width: "auto",
          display: "block"
        }
      })) : null, tip ? /*#__PURE__*/React.createElement("span", {
        role: "tooltip",
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          bottom: "calc(100% + 8px)",
          zIndex: 20,
          padding: "8px 10px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-raised, #1a1d21)",
          border: "1px solid var(--line-2, var(--line-1))",
          boxShadow: "0 8px 24px rgba(0,0,0,.45)",
          font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
          color: "var(--ink-1)",
          display: "block"
        }
      }, m.note, m.agenticWallet ? /*#__PURE__*/React.createElement("span", {
        style: {
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginTop: 8,
          padding: "6px 9px",
          borderRadius: "var(--radius-xs, 4px)",
          border: "1px solid rgb(240 185 11 / 0.55)",
          background: "rgb(240 185 11 / 0.06)",
          color: "#F0B90B",
          font: "var(--weight-medium) var(--text-xs)/1.3 var(--font-sans)"
        }
      }, "AI Trade supports Agentic Wallet.") : null) : null);
    })));
  }
  const TF_BASKETS = [{
    name: "Magnificent",
    syms: ["MSFTB", "GOOGLB", "NVDAB", "TSLAB", "METAB"]
  }, {
    name: "AI Chips",
    syms: ["NVDAB", "TSMB", "MRVLB", "INTCB"]
  }, {
    name: "ETF",
    syms: ["SPYB", "QQQB", "TQQQB"]
  }, {
    name: "Crypto Stocks",
    syms: ["COINB", "MSTRB", "CRCLB", "HOODB"]
  }, {
    name: "Memory",
    syms: ["SKHYB", "SNDKB"]
  }, {
    name: "Elon Musk",
    syms: ["SPCXB", "TSLAB"]
  }];
  const TF_PICK_STOCKS = Array.from(new Set([...TF_STOCKS, ...TF_BASKETS.flatMap(b => b.syms)]));
  const TF_MIN_STOCKS = 2,
    TF_MAX_STOCKS = 5,
    TF_MIN_WEIGHT = 10;
  const tfMinCapital = n => 50 + 25 * Math.max(0, n - TF_MIN_STOCKS);
  const tfBase = s => s.replace(/(x|B)$/, "");
  const TF_SMART_SCORE = {
    NVDA: 5,
    MSFT: 5,
    AAPL: 5,
    SPY: 5,
    GOOGL: 4,
    AMZN: 4,
    QQQ: 4,
    META: 3.5,
    TSM: 3.5,
    TSLA: 2.5,
    COIN: 2.5,
    MSTR: 2,
    HOOD: 2,
    MRVL: 2,
    INTC: 1.5,
    CRCL: 1.5,
    TQQQ: 1.5
  };
  function tfFixSum(ws) {
    const out = ws.map(w => Math.floor(w));
    let left = 100 - out.reduce((a, b) => a + b, 0);
    const order = ws.map((w, i) => [w - Math.floor(w), i]).sort((a, b) => b[0] - a[0]);
    for (let k = 0; left > 0; k++, left--) out[order[k % order.length][1]]++;
    return out;
  }
  function tfEqual(syms) {
    return tfFixSum(syms.map(() => 100 / syms.length));
  }
  function tfSmart(syms) {
    const sc = syms.map(s => TF_SMART_SCORE[tfBase(s)] || 1);
    let fixed = syms.map(() => false),
      ws = [];
    for (let pass = 0; pass < syms.length; pass++) {
      const free = 100 - fixed.filter(Boolean).length * TF_MIN_WEIGHT;
      const sum = sc.reduce((a, s, i) => a + (fixed[i] ? 0 : s), 0);
      ws = sc.map((s, i) => fixed[i] ? TF_MIN_WEIGHT : s / sum * free);
      const low = ws.findIndex((w, i) => !fixed[i] && w < TF_MIN_WEIGHT);
      if (low < 0) break;
      fixed[low] = true;
    }
    return tfFixSum(ws);
  }
  function StockAvatar({
    sym,
    size = 22,
    ring
  }) {
    let h = 0;
    for (const c of tfBase(sym)) h = (h * 31 + c.charCodeAt(0)) % 360;
    return /*#__PURE__*/React.createElement("span", {
      title: sym,
      style: {
        width: size,
        height: size,
        flex: "0 0 auto",
        borderRadius: 999,
        display: "grid",
        placeItems: "center",
        background: "oklch(0.62 0.13 " + h + ")",
        color: "#fff",
        font: "var(--weight-medium) " + Math.round(size * 0.36) + "px/1 var(--font-sans)",
        boxShadow: ring ? "0 0 0 2px var(--surface-sunken)" : "none"
      }
    }, tfBase(sym).slice(0, 2));
  }
  function BasketMarquee({
    onPick
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexWrap: "wrap",
        gap: 10
      }
    }, TF_BASKETS.map(b => /*#__PURE__*/React.createElement("button", {
      key: b.name,
      type: "button",
      onClick: () => onPick(b.syms),
      style: {
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "8px 14px 8px 10px",
        borderRadius: 999,
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex"
      }
    }, b.syms.map((s, i) => /*#__PURE__*/React.createElement("span", {
      key: s,
      style: {
        marginLeft: i ? -7 : 0,
        display: "flex"
      }
    }, /*#__PURE__*/React.createElement(StockAvatar, {
      sym: s,
      ring: true
    })))), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)",
        whiteSpace: "nowrap"
      }
    }, b.name))));
  }
  function StockPicker({
    value,
    options,
    onChange
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 8,
        flex: "0 0 auto"
      }
    }, /*#__PURE__*/React.createElement(StockAvatar, {
      sym: value
    }), /*#__PURE__*/React.createElement("select", {
      value: value,
      onChange: e => onChange(e.target.value),
      "aria-label": "Change stock",
      style: {
        cursor: "pointer",
        appearance: "none",
        WebkitAppearance: "none",
        background: "transparent",
        border: "none",
        outline: "none",
        padding: "4px 18px 4px 0",
        width: 66,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, options.map(s => /*#__PURE__*/React.createElement("option", {
      key: s,
      value: s
    }, s))), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        position: "absolute",
        right: 6,
        top: "50%",
        width: 6,
        height: 6,
        marginTop: -5,
        borderRight: "1.5px solid var(--text-subtle)",
        borderBottom: "1.5px solid var(--text-subtle)",
        transform: "rotate(45deg)",
        pointerEvents: "none"
      }
    }));
  }
  function WeightsField({
    value,
    onChange: setRows,
    values,
    set
  }) {
    const rows = value && value.length ? value : TF_WEIGHTS;
    const onChange = next => {
      setRows(next);
      const c = toNum(values && values.capital),
        m = tfMinCapital(next.length);
      if (set && (!isFinite(c) || c < m)) set("capital", String(m));
    };
    const total = rows.reduce((a, r) => a + (parseFloat(r.w) || 0), 0);
    const remaining = 100 - total;
    const setRow = (i, patch) => onChange(rows.map((r, j) => j === i ? {
      ...r,
      ...patch
    } : r));
    const avail = TF_PICK_STOCKS.filter(s => !rows.some(r => r.sym === s));
    const apply = (syms, fn) => {
      const ws = fn(syms);
      onChange(syms.map((s, i) => ({
        sym: s,
        w: String(ws[i])
      })));
    };
    const canAdd = rows.length < TF_MAX_STOCKS && avail.length;
    const canRemove = rows.length > TF_MIN_STOCKS;
    const pill = {
      cursor: "pointer",
      padding: "7px 14px",
      borderRadius: 999,
      background: "var(--surface-sunken)",
      border: "1px solid var(--line-1)",
      color: "var(--text-muted)",
      font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)"
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement(BasketMarquee, {
      onPick: syms => apply(syms, tfEqual)
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      style: pill,
      onClick: () => apply(rows.map(r => r.sym), tfSmart)
    }, "Smart"), /*#__PURE__*/React.createElement("button", {
      type: "button",
      style: pill,
      onClick: () => apply(rows.map(r => r.sym), tfEqual)
    }, "Equal")), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, "Remaining ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: remaining === 0 ? "var(--ink-1)" : "var(--loss)"
      }
    }, remaining > 0 ? "+" : "", remaining, "%"), "/100%")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, rows.map((r, i) => /*#__PURE__*/React.createElement("div", {
      key: r.sym,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement(StockPicker, {
      value: r.sym,
      options: [r.sym, ...avail],
      onChange: sym => setRow(i, {
        sym
      })
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1,
        minWidth: 40,
        height: 6,
        borderRadius: 999,
        background: "var(--line-1)",
        overflow: "hidden",
        display: "block"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "block",
        height: "100%",
        width: Math.min(100, parseFloat(r.w) || 0) + "%",
        background: "var(--cat-yield)"
      }
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        width: 150,
        flex: "0 0 auto"
      }
    }, /*#__PURE__*/React.createElement(NumStepper, {
      value: r.w,
      onChange: v => setRow(i, {
        w: v
      }),
      step: 5,
      min: TF_MIN_WEIGHT,
      max: 100,
      suffix: "%"
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: !canRemove,
      onClick: () => onChange(rows.filter((_, j) => j !== i)),
      "aria-label": "Remove " + r.sym,
      style: {
        cursor: canRemove ? "pointer" : "not-allowed",
        opacity: canRemove ? 1 : 0.35,
        width: 26,
        height: 26,
        borderRadius: 6,
        border: "1px solid var(--line-1)",
        background: "transparent",
        color: "var(--text-subtle)",
        fontSize: 15,
        lineHeight: 1,
        flex: "0 0 auto"
      }
    }, "\xD7")))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 14,
        flexWrap: "wrap"
      }
    }, canAdd ? /*#__PURE__*/React.createElement("select", {
      value: "",
      onChange: e => e.target.value && onChange([...rows, {
        sym: e.target.value,
        w: String(TF_MIN_WEIGHT)
      }]),
      style: {
        ...pill,
        padding: "7px 10px"
      }
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, "+ Add Stocks"), avail.map(s => /*#__PURE__*/React.createElement("option", {
      key: s,
      value: s
    }, s))) : /*#__PURE__*/React.createElement("span", null)));
  }
  const SCHED_FREQS = ["1 hour", "4 hours", "8 hours", "12 hours", "Daily", "Weekly"];
  const SCHED_FIRST = ["Now", "Custom"];
  const SCHED_TIMES = Array.from({
    length: 24
  }, (_, i) => String(i).padStart(2, "0") + ":00");
  function ScheduleField({
    values,
    set
  }) {
    const freq = values.schedFreq || "Weekly";
    const first = values.schedFirst || "Now";
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "Frequency"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(118px, 1fr))",
        gap: 8
      }
    }, SCHED_FREQS.map(o => {
      const on = o === freq;
      return /*#__PURE__*/React.createElement("button", {
        key: o,
        type: "button",
        onClick: () => set("schedFreq", o),
        style: {
          cursor: "pointer",
          padding: "12px 10px",
          borderRadius: "var(--radius-sm)",
          background: on ? "var(--cat-yield-tint)" : "var(--surface-sunken)",
          border: `1px solid ${on ? "var(--cat-yield)" : "var(--line-1)"}`,
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: on ? "var(--cat-yield)" : "var(--ink-1)"
        }
      }, o);
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement(FieldLabel, {
      label: "First buy time",
      hint: first === "Now" ? "The first cycle runs as soon as the agent is deployed, then repeats on the frequency above." : "The first cycle runs at the date and time you pick, then repeats on the frequency above."
    }), /*#__PURE__*/React.createElement(Select, {
      value: first,
      options: SCHED_FIRST,
      onChange: e => set("schedFirst", e.target.value)
    })), first === "Custom" ? /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, "Start date"), /*#__PURE__*/React.createElement("input", {
      type: "date",
      value: values.schedStartDate || "",
      onChange: e => set("schedStartDate", e.target.value),
      style: {
        width: "100%",
        padding: "10px 12px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-input)",
        border: "1px solid var(--line-1)",
        color: "var(--ink-1)",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        outline: "none"
      }
    })) : null, first === "Custom" ? /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, "Start time"), /*#__PURE__*/React.createElement(Select, {
      value: values.schedStartTime || "18:00",
      options: SCHED_TIMES,
      onChange: e => set("schedStartTime", e.target.value)
    })) : null));
  }

  /* NAV guard: a premium ceiling against the underlying stock. A breach holds the
     cycle rather than cancelling the agent, the same way a buy price range does. */
  function NavGuardField({
    values,
    set
  }) {
    const on = values.navGuard !== false;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: on,
      onChange: v => set("navGuard", v)
    }, "Guard NAV \u2014 do not buy while the token trades above the stock it tracks."), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-field",
      style: {
        opacity: on ? 1 : 0.4,
        pointerEvents: on ? "auto" : "none"
      }
    }, /*#__PURE__*/React.createElement(FieldLabel, {
      label: "Max premium to NAV",
      hint: "A breach postpones that cycle instead of cancelling it: the buy is skipped for the period and the schedule resumes at the next cycle once the premium is back inside the limit \u2014 the same behaviour as a buy price range."
    }), /*#__PURE__*/React.createElement(NumStepper, {
      value: values.navPremium,
      onChange: v => set("navPremium", v),
      step: 0.1,
      min: 0,
      max: 10,
      suffix: "%"
    })), /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement(FieldLabel, {
      label: "Slippage tolerance",
      hint: "Between 0.5% and 5%."
    }), /*#__PURE__*/React.createElement(NumStepper, {
      value: values.slippage,
      onChange: v => set("slippage", v),
      step: 0.5,
      min: 0.5,
      max: 5,
      suffix: "%"
    }))));
  }
  const END_RULES = [{
    id: "budget",
    label: "Run until the budget is spent"
  }, {
    id: "date",
    label: "Run until a date"
  }, {
    id: "runs",
    label: "Run a set number of times"
  }];
  function EndRuleField({
    values,
    set
  }) {
    const sel = values.endRule || "budget";
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: 8,
        alignItems: "start"
      }
    }, END_RULES.map(r => {
      const on = r.id === sel;
      return /*#__PURE__*/React.createElement("div", {
        key: r.id,
        style: {
          display: "grid",
          gap: 10,
          padding: "12px 14px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: `1px solid ${on ? "var(--cat-yield)" : "var(--line-1)"}`
        }
      }, /*#__PURE__*/React.createElement(Checkbox, {
        checked: on,
        onChange: () => set("endRule", r.id)
      }, r.label), r.id === "date" && on ? /*#__PURE__*/React.createElement("input", {
        type: "date",
        value: values.endDate || "",
        onChange: e => set("endDate", e.target.value),
        style: {
          width: "100%",
          padding: "10px 12px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-input)",
          border: "1px solid var(--line-1)",
          color: "var(--ink-1)",
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          outline: "none"
        }
      }) : null, r.id === "runs" && on ? /*#__PURE__*/React.createElement(NumStepper, {
        value: values.endRuns,
        onChange: v => set("endRuns", v),
        step: 1,
        min: 1,
        suffix: "runs"
      }) : null);
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "Pick one. Postponed cycles do not count as runs."));
  }
  const TF_MODE_SECTION = {
    title: "Mode",
    fields: [{
      k: "tradfiMode",
      type: "tradfiModes",
      v: "ai"
    }]
  };
  const TF_RISK = {
    title: "Risk and execution",
    checkRow: true,
    fields: [{
      k: "slippage",
      label: "Slippage tolerance",
      type: "stepper",
      v: "1",
      step: 0.5,
      min: 0.5,
      max: 5,
      suffix: "%",
      hint: "Between 0.5% and 5%."
    }, {
      k: "crashProtect",
      label: "check",
      type: "check",
      v: true,
      text: "Crash protection"
    }, {
      k: "noReentry",
      label: "check",
      type: "check",
      v: true,
      text: "No re-entry"
    }, {
      k: "gas",
      label: "Gas priority",
      type: "select",
      v: "Standard",
      options: ["Low", "Standard", "High"]
    }, {
      k: "primary",
      label: "Primary model",
      type: "select",
      v: "GLM-4-32B",
      options: MODELS
    }, {
      k: "fallback",
      label: "Fallback model",
      type: "select",
      v: "Gemini 2.5 Flash Lite",
      options: FALLBACKS
    }]
  };

  /* Schedule buy, DCA and portfolio rebalancing are deterministic: no model row. */
  const TF_RISK_RULES = {
    title: "Risk and execution",
    cols: 4,
    fields: [{
      k: "slippage",
      label: "Slippage tolerance",
      type: "stepper",
      v: "1",
      step: 0.5,
      min: 0.5,
      max: 5,
      suffix: "%",
      hint: "Between 0.5% and 5%."
    }]
  };

  /* Schedule buy, Auto DCA and Smart Portfolio run to fixed rules: no model
     guidance, no paid market data — only routing and gas. */
  const TF_ADV_RULES = {
    title: "Advanced settings",
    adv: true,
    note: "Execution routing. These never override wallet controls, slippage, stop-loss, or the market-hours guard.",
    fields: [{
      k: "gas",
      label: "Gas priority",
      type: "select",
      v: "Standard",
      options: ["Low", "Standard", "High"]
    }, {
      k: "quicknode",
      label: "QuickNode RPC x402",
      type: "toggle",
      v: false,
      text: "Pay per request for faster reads",
      exclusiveWith: "customRpc"
    }, {
      k: "customRpc",
      label: "Custom RPC",
      type: "toggle",
      v: false,
      text: "Use your own RPC endpoint",
      exclusiveWith: "quicknode",
      inputKey: "customRpcUrl",
      inputPlaceholder: "https://your-rpc-endpoint.com"
    }]
  };
  const TF_ADV = {
    title: "Advanced settings",
    adv: true,
    note: "Pay-per-call data feeds and optional trading guidance. These never override wallet controls, slippage, stop-loss, or the market-hours guard.",
    fields: [{
      k: "quicknode",
      label: "QuickNode RPC x402",
      type: "toggle",
      v: false,
      text: "Pay per request for faster reads",
      exclusiveWith: "customRpc"
    }, {
      k: "customRpc",
      label: "Custom RPC",
      type: "toggle",
      v: false,
      text: "Use your own RPC endpoint",
      exclusiveWith: "quicknode",
      inputKey: "customRpcUrl",
      inputPlaceholder: "https://your-rpc-endpoint.com"
    }, {
      k: "equityFeed",
      label: "CMC Agent Hub x402",
      type: "toggle",
      v: false,
      text: "Pay per request for CoinMarketCap agent data"
    }, {
      k: "instructions",
      label: "Instructions",
      type: "textarea",
      v: "",
      placeholder: "Example: Favour post-earnings drift on large-cap tech. Stay flat through rate decisions.",
      hint: "Soft preference layer only. Use plain English or Chinese to describe the setups this agent should favor or avoid."
    }, {
      k: "skillFile",
      label: "Add Skill",
      type: "skillFile",
      v: null
    }]
  };
  const TRADFI_SECTIONS = {
    ai: [{
      title: "Agent",
      cols: 5,
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "TradFi Agent 01"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "1,000",
        step: 100,
        min: 100,
        suffix: "USDT"
      }, {
        k: "perTrade",
        label: "Min per entry",
        type: "stepper",
        v: "100",
        step: 50,
        min: 50,
        suffix: "USDT"
      }, {
        k: "maxPerTrade",
        label: "Max per entry",
        type: "stepper",
        v: "500",
        step: 50,
        min: 50,
        suffix: "USDT"
      }, {
        k: "maxPositions",
        label: "Max open positions",
        type: "stepper",
        v: "4",
        step: 1,
        min: 1
      }]
    }, {
      title: "Exit (if you do not make a choice, the LLM model will decide)",
      fields: [{
        k: "tp1On",
        type: "hidden",
        v: true
      }, {
        k: "tp1",
        label: "Take profit",
        type: "numToggle",
        on: "tp1On",
        v: "25",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "stopLossOn",
        type: "hidden",
        v: true
      }, {
        k: "stopLoss",
        label: "Stop loss",
        type: "numToggle",
        on: "stopLossOn",
        v: "15",
        suffix: "%",
        step: 5,
        min: 0
      }, {
        k: "holdTimeOn",
        type: "hidden",
        v: true
      }, {
        k: "holdTime",
        label: "Max holding time",
        type: "numToggle",
        on: "holdTimeOn",
        v: "4,320",
        suffix: "min",
        step: 60,
        min: 60,
        offNote: "No limit — LLM model decides when to exit."
      }]
    }, TF_RISK, TF_ADV],
    sched: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "TradFi Agent 01"
      }, {
        k: "schedAsset",
        label: "Tokenized stock",
        type: "select",
        v: "NVDAx",
        options: TF_STOCKS
      }, {
        k: "capital",
        label: "Total budget",
        type: "stepper",
        v: "1,000",
        step: 100,
        min: 100,
        suffix: "USDT"
      }, {
        k: "schedAmount",
        label: "Amount per buy",
        type: "stepper",
        v: "100",
        step: 50,
        min: 50,
        suffix: "USDT"
      }]
    }, {
      title: "Schedule",
      fields: [{
        k: "schedFreq",
        type: "hidden",
        v: "Weekly"
      }, {
        k: "schedFirst",
        type: "hidden",
        v: "Now"
      }, {
        k: "schedStartDate",
        type: "hidden",
        v: "2026-09-21"
      }, {
        k: "schedStartTime",
        type: "hidden",
        v: "18:00"
      }, {
        k: "scheduleUI",
        type: "scheduleGroup",
        v: null
      }]
    }, {
      title: "Risk and execution",
      fields: [{
        k: "navGuard",
        type: "hidden",
        v: true
      }, {
        k: "navPremium",
        type: "hidden",
        v: "1.5"
      }, {
        k: "slippage",
        type: "hidden",
        v: "1"
      }, {
        k: "navGuardUI",
        type: "navGuard",
        v: null
      }, {
        k: "sessionGuard",
        label: "check",
        type: "check",
        v: true,
        text: "Only buy during US market hours (9:30–16:00 ET, Mon–Fri)."
      }]
    }, {
      title: "Finish",
      fields: [{
        k: "endRule",
        type: "hidden",
        v: "budget"
      }, {
        k: "endDate",
        type: "hidden",
        v: "2026-12-31"
      }, {
        k: "endRuns",
        type: "hidden",
        v: "12"
      }, {
        k: "endRuleUI",
        type: "endRule",
        v: null
      }]
    }, TF_ADV_RULES],
    dca: [{
      title: "Agent",
      cols: 4,
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "TradFi Agent 01"
      }, {
        k: "dcaAsset",
        label: "Tokenized stock",
        type: "select",
        v: "NVDAx",
        options: TF_STOCKS
      }, {
        k: "dcaStep",
        label: "Price drop steps",
        type: "stepper",
        v: "1",
        step: 0.5,
        min: 0.5,
        max: 20,
        suffix: "%"
      }, {
        k: "dcaTp",
        label: "Take profit",
        type: "stepper",
        v: "1.5",
        step: 0.5,
        min: 0.5,
        suffix: "%"
      }, {
        k: "dcaBase",
        label: "Base order size",
        type: "stepper",
        v: "100",
        step: 10,
        min: 10,
        suffix: "USDT"
      }, {
        k: "dcaOrder",
        label: "DCA order size",
        type: "stepper",
        v: "100",
        step: 10,
        min: 10,
        suffix: "USDT"
      }, {
        k: "dcaMaxOrders",
        label: "Max DCA orders",
        type: "stepper",
        v: "8",
        step: 1,
        min: 1,
        max: 50
      }, {
        k: "dcaTotal",
        label: "Total capital",
        type: "dcaTotal",
        v: null
      }]
    }, {
      title: "Entry",
      cols: 3,
      fields: [{
        k: "dcaTriggerOn",
        type: "hidden",
        v: false
      }, {
        k: "dcaTrigger",
        label: "Trigger price",
        type: "numToggle",
        on: "dcaTriggerOn",
        v: "178",
        suffix: "USDT",
        step: 1,
        min: 0,
        offNote: "Off. The base order buys at market on deploy."
      }, {
        k: "dcaRangeOn",
        type: "hidden",
        v: false
      }, {
        k: "dcaRangeMin",
        type: "hidden",
        v: "150"
      }, {
        k: "dcaRangeMax",
        type: "hidden",
        v: "200"
      }, {
        k: "dcaRangeUI",
        type: "dcaRange",
        v: null
      }]
    }, {
      title: "Exit",
      cols: 4,
      fields: [{
        k: "dcaSlOn",
        type: "hidden",
        v: false
      }, {
        k: "dcaSl",
        label: "Stop loss",
        type: "numToggle",
        on: "dcaSlOn",
        v: "15",
        suffix: "%",
        step: 1,
        min: 0
      }, {
        k: "slippage",
        label: "Slippage tolerance",
        type: "num",
        alignAsCheckbox: true,
        v: "1",
        step: 0.5,
        min: 0.5,
        max: 5,
        suffix: "%"
      }]
    }, TF_ADV_RULES],
    smart: [{
      title: "Agent",
      fields: [{
        k: "agentName",
        label: "Agent name",
        type: "text",
        v: "TradFi Agent 01"
      }, {
        k: "capital",
        label: "Total capital",
        type: "stepper",
        v: "1,000",
        step: 25,
        min: 50,
        minFromWeights: true,
        suffix: "USDT"
      }]
    }, {
      title: "Allocation",
      fields: [{
        k: "weights",
        type: "weights",
        v: null
      }]
    }, {
      title: "Rebalance",
      cols: 4,
      fields: [{
        k: "drift",
        label: "Rebalance when drift exceeds",
        type: "stepper",
        v: "5",
        step: 1,
        min: 3,
        max: 50,
        suffix: "%"
      }, {
        k: "rebalanceEvery",
        label: "Rebalance every",
        type: "segChips",
        span: 3,
        v: "Daily",
        options: ["4h", "8h", "12h", "Daily"]
      }]
    }, TF_RISK_RULES, TF_ADV_RULES]
  };
  const TF_PRICES = {
    NVDAx: 181.4,
    TSLAx: 342.1,
    AAPLx: 228.6,
    MSFTx: 505.2,
    GOOGLx: 198.7,
    METAx: 742.3,
    AMZNx: 231.9,
    COINx: 318.4,
    MSTRx: 356.8,
    SPYx: 661.5
  };
  const TF_AVAILABLE = 2450;
  const toNum = s => parseFloat(String(s == null ? "" : s).replace(/,/g, ""));
  const fmtUsd = n => n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  /* Price range: buys (base + DCA) only fill while price sits inside [min, max]. */
  function DcaRangeField({
    values,
    set
  }) {
    const on = !!values.dcaRangeOn;
    const last = TF_PRICES[values.dcaAsset] || TF_PRICES.NVDAx;
    const lo = toNum(values.dcaRangeMin),
      hi = toNum(values.dcaRangeMax);
    const bad = on && isFinite(lo) && isFinite(hi) && lo >= hi;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: "span 2",
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: on,
      onChange: v => set("dcaRangeOn", v)
    }, "Price range"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
        gap: 8,
        opacity: on ? 1 : 0.4,
        pointerEvents: on ? "auto" : "none"
      }
    }, /*#__PURE__*/React.createElement(NumStepper, {
      prefix: "Min",
      value: values.dcaRangeMin,
      onChange: v => set("dcaRangeMin", v),
      step: 1,
      min: 0,
      suffix: "USDT"
    }), /*#__PURE__*/React.createElement(NumStepper, {
      prefix: "Max",
      value: values.dcaRangeMax,
      onChange: v => set("dcaRangeMax", v),
      step: 1,
      min: 0,
      suffix: "USDT"
    })), bad ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
        color: "var(--warn)"
      }
    }, "Min must be below max.") : null);
  }

  /* Total capital = base order + DCA order × max DCA orders. Read-only. */
  function DcaTotalField({
    f,
    values
  }) {
    const b = toNum(values.dcaBase),
      o = toNum(values.dcaOrder),
      m = toNum(values.dcaMaxOrders);
    const ok = isFinite(b) && isFinite(o) && isFinite(m);
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, f.label), /*#__PURE__*/React.createElement("div", {
      "aria-readonly": "true",
      title: "Base order size + DCA order size \xD7 Max DCA orders",
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 8,
        height: 40,
        boxSizing: "border-box",
        padding: "0 12px",
        borderRadius: "var(--radius-sm)",
        background: "transparent",
        border: "1px dashed var(--line-1)",
        cursor: "not-allowed"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: ok ? "var(--ink-1)" : "var(--text-subtle)"
      }
    }, ok ? fmtUsd(b + o * m) : "--"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "USDT")));
  }
  function TpModeField({
    f,
    value,
    onChange,
    values,
    set
  }) {
    const mode = values.dcaTpMode || "Fix";
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-field",
      style: {
        gridColumn: "span 2"
      }
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, f.label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement(NumStepper, {
      value: value,
      onChange: onChange,
      step: 0.5,
      min: 0.5,
      suffix: "%"
    }), /*#__PURE__*/React.createElement(Select, {
      value: mode,
      options: ["Fix", "Trailing"],
      onChange: e => set("dcaTpMode", e.target.value)
    })));
  }

  /* Total investment = base order + DCA order × max DCA orders. Computed, not entered. */
  function DcaSummaryField({
    values
  }) {
    const b = toNum(values.dcaBase),
      o = toNum(values.dcaOrder),
      m = toNum(values.dcaMaxOrders);
    const ok = isFinite(b) && isFinite(o) && isFinite(m);
    const total = ok ? b + o * m : null;
    const over = ok && total > TF_AVAILABLE;
    const row = {
      display: "flex",
      alignItems: "baseline",
      justifyContent: "space-between",
      gap: 12,
      flexWrap: "wrap"
    };
    const lab = {
      font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
      color: "var(--text-muted)"
    };
    const val = {
      font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
      color: "var(--ink-1)"
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12,
        padding: "14px 16px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: `1px solid ${over ? "var(--warn)" : "var(--line-1)"}`
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: row
    }, /*#__PURE__*/React.createElement("span", {
      style: lab
    }, "Available"), /*#__PURE__*/React.createElement("span", {
      style: val
    }, fmtUsd(TF_AVAILABLE), " USDT")), /*#__PURE__*/React.createElement("div", {
      style: row
    }, /*#__PURE__*/React.createElement("span", {
      style: lab
    }, "Total investment"), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 10
      }
    }, ok ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, b, " + ", m, " \xD7 ", o) : null, /*#__PURE__*/React.createElement("span", {
      style: {
        ...val,
        fontSize: "var(--text-md, 15px)",
        color: over ? "var(--warn)" : "var(--ink-1)"
      }
    }, ok ? fmtUsd(total) : "--", " USDT"))), over ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
        color: "var(--warn)"
      }
    }, "Exceeds your available balance. Lower the order sizes or max DCA orders, or add funds.") : null);
  }
  function tradfiSections(mode) {
    return [TF_MODE_SECTION].concat(TRADFI_SECTIONS[mode] || TRADFI_SECTIONS.ai);
  }
  function sectionsFor(kind, presetId, values) {
    if (kind === "lp") return presetId === "blue" ? CONFIG.lpCustom : CONFIG.lp;
    if (kind === "trading" && presetId === "tradfi") return tradfiSections(values && values.tradfiMode);
    return CONFIG[kind];
  }
  function VenueChip({
    v
  }) {
    const [broken, setBroken] = React.useState(false);
    const src = (window.PROTOCOL_LOGOS || {})[v];
    return /*#__PURE__*/React.createElement("span", {
      title: v,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        padding: "5px 11px 5px 6px",
        borderRadius: 999,
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, src && !broken ? /*#__PURE__*/React.createElement("img", {
      src: src,
      alt: "",
      onError: () => setBroken(true),
      style: {
        width: 18,
        height: 18,
        borderRadius: "50%",
        display: "block"
      }
    }) : /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        width: 18,
        height: 18,
        borderRadius: "50%",
        background: "var(--surface-card)",
        border: "1px solid var(--line-1)",
        display: "grid",
        placeItems: "center",
        font: "var(--weight-medium) 8px/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, v.slice(0, 2).toUpperCase()), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, v));
  }
  function defaults(kind, presetId) {
    const pid = presetId || DEFAULT_PRESET[kind];
    const out = {};
    const collect = secs => secs.forEach(s => s.fields.forEach(f => {
      out[f.k] = f.v;
    }));
    if (kind === "trading" && pid === "tradfi") {
      /* Reverse order so the default mode's values win on shared keys. */
      TRADFI_MODES.slice().reverse().forEach(m => collect(tradfiSections(m.id)));
      return out;
    }
    collect(sectionsFor(kind, pid));
    const p = PRESETS[kind].find(x => x.id === pid);
    return p ? {
      ...out,
      ...p.set
    } : out;
  }

  /* Deterministic sandbox results so the panel reads like a real readout. */
  const SIM = {
    grid: [{
      pnl: "+8.7%",
      win: "78%",
      dd: "-3.4%",
      n: "64 fills"
    }, {
      pnl: "+14.1%",
      win: "71%",
      dd: "-6.8%",
      n: "182 fills"
    }, {
      pnl: "+21.6%",
      win: "66%",
      dd: "-13.2%",
      n: "430 fills"
    }, {
      pnl: "+17.3%",
      win: "58%",
      dd: "-19.5%",
      n: "96 fills"
    }],
    trading: [{
      pnl: "+11.4%",
      win: "64%",
      dd: "-4.2%",
      n: "38 trades"
    }, {
      pnl: "+18.9%",
      win: "58%",
      dd: "-8.7%",
      n: "96 trades"
    }, {
      pnl: "+31.2%",
      win: "51%",
      dd: "-16.4%",
      n: "214 trades"
    }, {
      pnl: "+47.6%",
      win: "39%",
      dd: "-33.1%",
      n: "512 trades"
    }],
    lp: [{
      pnl: "+9.8%",
      win: "71%",
      dd: "-5.1%",
      n: "12 rebalances"
    }, {
      pnl: "+22.3%",
      win: "63%",
      dd: "-11.9%",
      n: "184 rebalances"
    }, {
      pnl: "+14.6%",
      win: "68%",
      dd: "-7.4%",
      n: "46 rebalances"
    }, {
      pnl: "+19.1%",
      win: "57%",
      dd: "-14.2%",
      n: "88 rebalances"
    }, {
      pnl: "+26.5%",
      win: "44%",
      dd: "-28.8%",
      n: "31 rebalances"
    }],
    health: [{
      pnl: "0 liquidations",
      win: "1.41 min HF",
      dd: "-2.1%",
      n: "9 repays"
    }, {
      pnl: "0 liquidations",
      win: "1.22 min HF",
      dd: "-5.6%",
      n: "4 repays"
    }, {
      pnl: "1 liquidation",
      win: "1.02 min HF",
      dd: "-12.3%",
      n: "2 repays"
    }]
  };
  const SIM_LABELS = {
    grid: ["Net PnL", "Levels filled both ways", "Max drawdown", "Activity"],
    trading: ["Net PnL", "Win rate", "Max drawdown", "Activity"],
    lp: ["Net PnL vs HODL", "Time in range", "Max drawdown", "Activity"],
    health: ["Outcome", "Lowest health factor", "Collateral drawdown", "Activity"]
  };
  const LONGEST = WORDS.reduce((a, b) => b.word.length > a.length ? b.word : a, "");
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
      let frame = 0,
        raf = null,
        alive = true;
      const glitch = next => {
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
        setIdx(n => {
          const next = (n + 1) % WORDS.length;
          glitch(WORDS[next].word);
          return next;
        });
      }, 2600);
      return () => {
        alive = false;
        clearInterval(cycle);
        clearTimeout(raf);
      };
    }, []);
    const color = WORDS[idx].color;
    return /*#__PURE__*/React.createElement("span", {
      style: {
        position: "relative",
        display: "inline-block",
        whiteSpace: "nowrap",
        color: color,
        fontFamily: "var(--font-mono)"
      }
    }, /*#__PURE__*/React.createElement("style", null, CRT_CSS), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        visibility: "hidden"
      }
    }, LONGEST, "\xA0"), /*#__PURE__*/React.createElement("span", {
      className: "crt-word",
      style: {
        position: "absolute",
        left: 0,
        top: 0,
        textShadow: "0 0 10px currentColor",
        transform: `translateX(${shift}px)`
      }
    }, text), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        position: "absolute",
        left: 0,
        top: 0,
        color: "#22d3ee",
        opacity: 0.35,
        mixBlendMode: "screen",
        transform: `translateX(${shift * -0.9 - 1}px)`
      }
    }, text), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        position: "absolute",
        left: 0,
        top: 0,
        color: "#e5484d",
        opacity: 0.24,
        mixBlendMode: "screen",
        transform: `translateX(${shift * 0.9 + 1}px)`
      }
    }, text));
  }
  const POOLS = [{
    id: "WBNB-USDC-001",
    pair: "WBNB / USDC",
    addr: "0x85FA...C7B3",
    fee: "V3 | 0.01%",
    tvl: "$1.85M TVL",
    vol: "$16.2M 24H VOL",
    c: "#2775ca"
  }, {
    id: "WBNB-USDT-001",
    pair: "WBNB / USDT",
    addr: "0x36696...1D0E",
    fee: "V3 | 0.01%",
    tvl: "$11.5M TVL",
    vol: "$66.1M 24H VOL",
    c: "#26a17b"
  }, {
    id: "WBNB-USDT-005",
    pair: "WBNB / USDT",
    addr: "0x47a90...84FF",
    fee: "V3 | 0.05%",
    tvl: "$10.1M TVL",
    vol: "$8.79M 24H VOL",
    c: "#26a17b"
  }, {
    id: "WBNB-USD1-005",
    pair: "WBNB / USD1",
    addr: "0x1B2C...9A41",
    fee: "V3 | 0.05%",
    tvl: "$2.35M TVL",
    vol: "$1.64M 24H VOL",
    c: "#d0a215"
  }, {
    id: "WBNB-BTCB-005",
    pair: "WBNB / BTCB",
    addr: "0x6bBc...E5D2",
    fee: "V3 | 0.05%",
    tvl: "$25.2M TVL",
    vol: "$10.5M 24H VOL",
    c: "#f7931a"
  }, {
    id: "WBNB-ETH-005",
    pair: "WBNB / ETH",
    addr: "0xD0e2...77Ac",
    fee: "V3 | 0.05%",
    tvl: "$14.9M TVL",
    vol: "$7.85M 24H VOL",
    c: "#8a92b2"
  }, {
    id: "SOL-WBNB-005",
    pair: "SOL / WBNB",
    addr: "0xA2F4...31BD",
    fee: "V3 | 0.05%",
    tvl: "$1.26M TVL",
    vol: "$912K 24H VOL",
    c: "#9945ff"
  }, {
    id: "CAKE-WBNB-005",
    pair: "Cake / WBNB",
    addr: "0x1338...B9c4",
    fee: "V3 | 0.05%",
    tvl: "$1.18M TVL",
    vol: "$2.35M 24H VOL",
    c: "#d1884f"
  }];
  function PoolDot({
    color
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        width: 26,
        height: 26,
        borderRadius: 999,
        background: color,
        opacity: 0.9,
        flex: "0 0 auto",
        border: "1px solid rgba(255,255,255,0.16)"
      }
    });
  }
  function PoolRow({
    p,
    selected,
    onClick
  }) {
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: onClick,
      style: {
        cursor: "pointer",
        textAlign: "left",
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        padding: "10px 14px",
        background: selected ? "var(--cat-grid-tint)" : "transparent",
        border: "none",
        borderRadius: "var(--radius-sm)"
      }
    }, /*#__PURE__*/React.createElement(PoolDot, {
      color: p.c
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 3,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, p.pair), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, p.addr, " \xB7 ", p.fee)), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        display: "grid",
        gap: 3,
        textAlign: "right",
        flex: "0 0 auto"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.tvl), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, p.vol)));
  }
  function PoolPicker({
    value,
    onChange
  }) {
    const [q, setQ] = React.useState("");
    const [open, setOpen] = React.useState(false);
    const [custom, setCustom] = React.useState(null);
    const selected = custom && custom.id === value ? custom : POOLS.find(p => p.id === value) || POOLS[1];
    const isAddr = /^0x[a-fA-F0-9]{6,}$/.test(q.trim());
    const list = POOLS.filter(p => p.pair.toLowerCase().replace(/\s|\//g, "").includes(q.toLowerCase().replace(/\s|-|\//g, "")));
    const pick = p => {
      onChange(p.id);
      setOpen(false);
      setQ("");
    };
    const useContract = () => {
      const a = q.trim();
      const p = {
        id: a,
        pair: "Custom pool",
        addr: a.slice(0, 6) + "..." + a.slice(-4),
        fee: "V3 | IMPORTED",
        tvl: "—",
        vol: "CONTRACT",
        c: "var(--cat-grid)"
      };
      setCustom(p);
      pick(p);
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10,
        position: "relative"
      }
    }, /*#__PURE__*/React.createElement("input", {
      value: q,
      onFocus: () => setOpen(true),
      onChange: e => {
        setQ(e.target.value);
        setOpen(true);
      },
      placeholder: "Search pair (e.g. WBNB-USDT) or paste pool contract",
      style: {
        width: "100%",
        padding: "12px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: `1px solid ${open ? "var(--cat-grid)" : "var(--line-1)"}`,
        color: "var(--ink-1)",
        font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-sans)",
        outline: "none"
      }
    }), open ? /*#__PURE__*/React.createElement("div", {
      style: {
        background: "var(--surface-card)",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        padding: 8,
        display: "grid",
        gap: 2,
        maxHeight: 268,
        overflowY: "auto"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-eyebrow",
      style: {
        padding: "4px 8px 6px"
      }
    }, isAddr ? "Imported contract" : "Suggested pools"), isAddr ? /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: useContract,
      style: {
        cursor: "pointer",
        textAlign: "left",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 14px",
        background: "transparent",
        border: "none",
        borderRadius: "var(--radius-sm)",
        color: "var(--cat-grid)",
        font: "var(--weight-medium) var(--text-sm)/1.3 var(--font-mono)"
      }
    }, "Use ", q.trim().slice(0, 10), "\u2026", q.trim().slice(-6)) : list.length ? list.map(p => /*#__PURE__*/React.createElement(PoolRow, {
      key: p.id,
      p: p,
      selected: p.id === value,
      onClick: () => pick(p)
    })) : /*#__PURE__*/React.createElement("span", {
      style: {
        padding: "10px 14px",
        font: "var(--weight-regular) var(--text-sm)/1.3 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "No pool matches. Paste a pool contract address instead.")) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--cat-grid)"
      }
    }, /*#__PURE__*/React.createElement(PoolDot, {
      color: selected.c
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 3,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, selected.pair), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, selected.addr, " \xB7 ", selected.fee)), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--cat-grid)",
        letterSpacing: "0.06em"
      }
    }, "SELECTED")));
  }
  const LIQUIDITY_BARS = [{
    h: 35,
    tick: 88080,
    price: "595.00"
  }, {
    h: 55,
    tick: 88140,
    price: "596.72"
  }, {
    h: 70,
    tick: 88200,
    price: "598.40",
    highlight: "you"
  }, {
    h: 90,
    tick: 88260,
    price: "600.10"
  }, {
    h: 60,
    tick: 88320,
    price: "601.85"
  }, {
    h: 75,
    tick: 88380,
    price: "603.55"
  }, {
    h: 95,
    tick: 88440,
    price: "605.30",
    highlight: "market"
  }, {
    h: 65,
    tick: 88500,
    price: "607.05"
  }, {
    h: 45,
    tick: 88560,
    price: "608.80"
  }, {
    h: 58,
    tick: 88620,
    price: "610.55"
  }, {
    h: 38,
    tick: 88680,
    price: "612.30"
  }, {
    h: 30,
    tick: 88740,
    price: "614.05"
  }];
  function LiquidityChart() {
    const [hover, setHover] = React.useState(null);
    const active = hover != null ? LIQUIDITY_BARS[hover] : null;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        padding: 16,
        display: "grid",
        gap: 10,
        height: 100
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        display: "flex",
        alignItems: "flex-end",
        gap: 4,
        height: 69
      }
    }, active ? /*#__PURE__*/React.createElement("div", {
      style: {
        position: "absolute",
        left: `${hover / (LIQUIDITY_BARS.length - 1) * 100}%`,
        top: 0,
        transform: "translate(-50%, -100%)",
        background: "var(--surface-card)",
        border: "1px solid var(--cat-lp)",
        borderRadius: "var(--radius-sm)",
        padding: "8px 12px",
        display: "grid",
        gap: 3,
        whiteSpace: "nowrap",
        zIndex: 2
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1.4 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "TICK\xA0\xA0", active.tick), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1.4 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "PRICE\xA0", active.price)) : null, LIQUIDITY_BARS.map((b, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      onMouseEnter: () => setHover(i),
      onMouseLeave: () => setHover(null),
      style: {
        flex: 1,
        height: `${b.h}%`,
        background: b.highlight === "you" ? "var(--cat-lp)" : b.highlight === "market" ? "#f7931a" : "var(--line-1)",
        outline: hover === i ? "2px solid #4ade80" : "none",
        outlineOffset: 2,
        borderRadius: 2,
        cursor: "pointer",
        transition: "outline 80ms"
      }
    }))));
  }
  function NumStepper({
    value,
    onChange,
    step = 1,
    min,
    max,
    suffix,
    prefix,
    noLimitAtMin,
    disabled
  }) {
    const raw = value === "" || value == null ? null : parseFloat(String(value).replace(/,/g, ""));
    const round = n => Math.round(n / step) * step;
    const fmt = n => {
      if (n == null) return "No limit";
      const dp = String(step).includes(".") ? String(step).split(".")[1].length : 0;
      return dp ? n.toFixed(dp) : String(n);
    };
    const dec = () => {
      if (disabled || raw == null) return;
      const next = round(raw - step);
      if (noLimitAtMin && next < (min != null ? min : step)) {
        onChange("");
        return;
      }
      onChange(String(min != null && next < min ? min : next));
    };
    const inc = () => {
      if (disabled) return;
      if (raw == null) {
        onChange(String(min != null ? min : step));
        return;
      }
      const next = round(raw + step);
      onChange(String(max != null && next > max ? max : next));
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "stretch",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        opacity: disabled ? 0.45 : 1,
        pointerEvents: disabled ? "none" : "auto"
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: dec,
      "aria-label": "Decrease",
      style: {
        cursor: "pointer",
        width: 40,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "transparent",
        border: "none",
        borderRight: "1px solid var(--line-1)",
        color: "var(--text-subtle)",
        fontSize: 16,
        lineHeight: 1
      }
    }, "\u2212"), prefix ? /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        paddingLeft: 12,
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, prefix) : null, /*#__PURE__*/React.createElement("input", {
      value: value == null ? "" : value,
      placeholder: noLimitAtMin ? "No limit" : undefined,
      onChange: e => onChange(e.target.value),
      onBlur: () => {
        if (raw != null) {
          const clamped = min != null && raw < min ? min : max != null && raw > max ? max : raw;
          onChange(String(clamped));
        }
      },
      style: {
        flex: 1,
        minWidth: 0,
        textAlign: "right",
        padding: "11px 12px",
        background: "transparent",
        border: "none",
        outline: "none",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: raw == null ? "var(--text-subtle)" : "var(--ink-1)"
      }
    }), suffix && raw != null ? /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        paddingRight: 12,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, suffix) : null, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: inc,
      "aria-label": "Increase",
      style: {
        cursor: "pointer",
        width: 40,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "transparent",
        border: "none",
        borderLeft: "1px solid var(--line-1)",
        color: "var(--text-subtle)",
        fontSize: 16,
        lineHeight: 1
      }
    }, "+"));
  }
  function PriceRangeBox({
    label,
    value,
    onChange,
    currentPrice,
    binSize,
    step
  }) {
    const num = parseFloat(String(value).replace(/,/g, "")) || 0;
    const pct = (num - currentPrice) / currentPrice * 100;
    const bins = Math.round((num - currentPrice) / binSize);
    const pctStr = (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%";
    const binStr = (bins >= 0 ? "+" : "") + bins + " TICKS";
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-eyebrow"
    }, label), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, binStr)), /*#__PURE__*/React.createElement(NumStepper, {
      value: value,
      onChange: onChange,
      step: step
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: pct >= 0 ? "var(--profit, #4ade80)" : "var(--loss)"
      }
    }, pctStr));
  }
  function PriceRangeField({
    values,
    set
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(PriceRangeBox, {
      label: "Minimum price",
      value: values.minPrice,
      onChange: v => set("minPrice", v),
      currentPrice: 598.40,
      binSize: 3.75,
      step: 0.01
    }), /*#__PURE__*/React.createElement(PriceRangeBox, {
      label: "Maximum price",
      value: values.maxPrice,
      onChange: v => set("maxPrice", v),
      currentPrice: 598.40,
      binSize: 3.75,
      step: 0.01
    }));
  }
  const MODE_DEFS = [{
    key: "rebalanceOn",
    code: "AR",
    label: "Auto-rebalance",
    locked: true,
    fields: values => [{
      k: "rebalanceMode",
      label: "Rebalance mode",
      type: "select",
      options: ["Both ways", "Up only", "Down only", "Fixed schedule"]
    }, values.rebalanceMode === "Fixed schedule" ? {
      k: "rebalanceSchedule",
      label: "Auto-Rebalance Schedule",
      type: "stepper",
      step: 1,
      min: 1,
      suffix: "hours"
    } : {
      k: "rebalanceCooldown",
      label: "Cooldown",
      type: "unitStepper",
      unitKey: "rebalanceCooldownUnit",
      unitOptions: ["hours", "mins"],
      step: 1,
      min: 1
    }]
  }, {
    key: "compoundOn",
    code: "AC",
    label: "Auto-compound",
    locked: false,
    fields: [{
      k: "minFees",
      label: "Minimum fees to compound",
      type: "stepper",
      step: 1,
      min: 1,
      suffix: "USD"
    }]
  }, {
    key: "tpOn",
    code: "TP",
    label: "Take profit",
    locked: false,
    fields: [{
      k: "tpPercent",
      label: "Take profit at",
      type: "stepper",
      step: 5,
      min: 0,
      suffix: "%"
    }]
  }, {
    key: "slOn",
    code: "SL",
    label: "Stop loss",
    locked: false,
    fields: [{
      k: "slPercent",
      label: "Stop loss at",
      type: "stepper",
      step: 5,
      min: 0,
      suffix: "%"
    }]
  }];
  const REBALANCE_PREVIEWS = {
    "Both ways": ((window.__resources&&window.__resources["a_lp_rebalance_bothways_png"])||"../../assets/lp-rebalance-bothways.png"),
    "Up only": ((window.__resources&&window.__resources["a_lp_rebalance_uponly_png"])||"../../assets/lp-rebalance-uponly.png"),
    "Down only": ((window.__resources&&window.__resources["a_lp_rebalance_downonly_png"])||"../../assets/lp-rebalance-downonly.png"),
    "Fixed schedule": ((window.__resources&&window.__resources["a_lp_rebalance_schedule_png"])||"../../assets/lp-rebalance-schedule.png")
  };
  function ModeRow({
    m,
    values,
    set,
    exp,
    setExp
  }) {
    const on = m.locked ? true : !!values[m.key];
    const isExp = exp === m.key;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        flex: "0 0 auto",
        pointerEvents: m.locked ? "none" : "auto",
        opacity: m.locked ? 0.7 : 1
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: on,
      onChange: v => !m.locked && set(m.key, v)
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)",
        flex: "0 0 auto"
      }
    }, m.code), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)",
        flex: 1
      }
    }, m.label), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => setExp(isExp ? null : m.key),
      "aria-label": "Expand",
      style: {
        cursor: "pointer",
        width: 26,
        height: 26,
        borderRadius: 6,
        border: "1px solid var(--line-1)",
        background: "transparent",
        display: "grid",
        placeItems: "center",
        color: "var(--text-subtle)",
        fontSize: 15,
        lineHeight: 1,
        transform: isExp ? "rotate(45deg)" : "none",
        transition: "transform 120ms",
        flex: "0 0 auto"
      }
    }, "+")), isExp ? /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "0 14px 14px",
        display: "grid",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: 12
      }
    }, (typeof m.fields === "function" ? m.fields(values) : m.fields).map(f => /*#__PURE__*/React.createElement(Field, {
      key: f.k,
      f: f,
      value: values[f.k],
      onChange: v => set(f.k, v),
      values: values,
      set: set
    }))), m.key === "rebalanceOn" && REBALANCE_PREVIEWS[values.rebalanceMode] ? /*#__PURE__*/React.createElement("img", {
      src: REBALANCE_PREVIEWS[values.rebalanceMode],
      alt: values.rebalanceMode + " preview",
      style: {
        width: "100%",
        borderRadius: "var(--radius-sm)",
        border: "1px solid var(--line-1)"
      }
    }) : null, m.key === "compoundOn" ? /*#__PURE__*/React.createElement("img", {
      src: ((window.__resources&&window.__resources["a_lp_compound_png"])||"../../assets/lp-compound.png"),
      alt: "Auto-compound preview",
      style: {
        width: "100%",
        borderRadius: "var(--radius-sm)",
        border: "1px solid var(--line-1)"
      }
    }) : null) : null);
  }
  function ModeRows({
    values,
    set
  }) {
    const [exp, setExp] = React.useState("rebalanceOn");
    const main = MODE_DEFS.filter(m => m.key === "rebalanceOn" || m.key === "compoundOn");
    const pair = MODE_DEFS.filter(m => m.key === "tpOn" || m.key === "slOn");
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, main.map(m => /*#__PURE__*/React.createElement(ModeRow, {
      key: m.key,
      m: m,
      values: values,
      set: set,
      exp: exp,
      setExp: setExp
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 8
      }
    }, pair.map(m => /*#__PURE__*/React.createElement(ModeRow, {
      key: m.key,
      m: m,
      values: values,
      set: set,
      exp: exp,
      setExp: setExp
    }))));
  }
  function UnitStepper({
    label,
    value,
    onChange,
    unit,
    onUnitChange,
    options,
    step = 1,
    min
  }) {
    const raw = value === "" || value == null ? null : parseFloat(String(value).replace(/,/g, ""));
    const dec = () => onChange(String(Math.max(min != null ? min : 0, (raw || 0) - step)));
    const inc = () => onChange(String((raw || 0) + step));
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "stretch",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)"
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: dec,
      "aria-label": "Decrease",
      style: {
        cursor: "pointer",
        width: 40,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "transparent",
        border: "none",
        borderRight: "1px solid var(--line-1)",
        color: "var(--text-subtle)",
        fontSize: 16,
        lineHeight: 1
      }
    }, "\u2212"), /*#__PURE__*/React.createElement("input", {
      value: value == null ? "" : value,
      onChange: e => onChange(e.target.value),
      style: {
        flex: 1,
        minWidth: 0,
        textAlign: "right",
        padding: "11px 12px",
        background: "transparent",
        border: "none",
        outline: "none",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 2,
        padding: "0 6px",
        borderLeft: "1px solid var(--line-1)",
        borderRight: "1px solid var(--line-1)"
      }
    }, options.map(o => /*#__PURE__*/React.createElement("button", {
      key: o,
      type: "button",
      onClick: () => onUnitChange(o),
      style: {
        cursor: "pointer",
        padding: "4px 8px",
        borderRadius: 4,
        border: "none",
        background: unit === o ? "var(--cat-lp-tint)" : "transparent",
        color: unit === o ? "var(--cat-lp)" : "var(--text-subtle)",
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)"
      }
    }, o))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: inc,
      "aria-label": "Increase",
      style: {
        cursor: "pointer",
        width: 40,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: "transparent",
        border: "none",
        color: "var(--text-subtle)",
        fontSize: 16,
        lineHeight: 1
      }
    }, "+")));
  }

  /* Label row with an optional hover-only info tooltip, so long helper copy
     does not push sibling fields out of alignment. */
  function FieldLabel({
    label,
    hint,
    children
  }) {
    const [open, setOpen] = React.useState(false);
    return /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-label)",
        color: "var(--text-muted)"
      }
    }, label), hint ? /*#__PURE__*/React.createElement("span", {
      style: {
        position: "relative",
        display: "flex",
        flex: "0 0 auto"
      },
      onMouseEnter: () => setOpen(true),
      onMouseLeave: () => setOpen(false)
    }, /*#__PURE__*/React.createElement("span", {
      tabIndex: 0,
      onFocus: () => setOpen(true),
      onBlur: () => setOpen(false),
      "aria-label": hint,
      style: {
        cursor: "help",
        width: 13,
        height: 13,
        borderRadius: 999,
        border: "1px solid var(--line-1)",
        display: "grid",
        placeItems: "center",
        font: "var(--weight-medium) 9px/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "i"), open ? /*#__PURE__*/React.createElement("span", {
      style: {
        position: "absolute",
        bottom: "calc(100% + 8px)",
        left: -8,
        zIndex: 5,
        width: 232,
        padding: "9px 11px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-card)",
        border: "1px solid var(--line-1)",
        boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        font: "var(--weight-regular) var(--text-xs)/1.45 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, hint) : null) : null, children);
  }
  function Field({
    f,
    value,
    onChange,
    values,
    set,
    preset
  }) {
    if (f.type === "hidden") return null;
    if (f.type === "toggle") return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, f.label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        minHeight: 42
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: !!value,
      onChange: v => {
        onChange(v);
        if (v && f.exclusiveWith) set(f.exclusiveWith, false);
      }
    }, f.text)), f.inputKey && value ? /*#__PURE__*/React.createElement("input", {
      value: values && values[f.inputKey] || "",
      onChange: e => set(f.inputKey, e.target.value),
      placeholder: f.inputPlaceholder,
      style: {
        width: "100%",
        padding: "11px 12px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)",
        color: "var(--ink-1)",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        outline: "none"
      }
    }) : null);
    if (f.type === "numToggle") {
      const on = !!values[f.on];
      return /*#__PURE__*/React.createElement("div", {
        style: {
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr)",
          gap: 8,
          minWidth: 0
        }
      }, /*#__PURE__*/React.createElement(Checkbox, {
        checked: on,
        onChange: v => set(f.on, v)
      }, f.label), !on && f.offNote ? /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          alignItems: "center",
          minHeight: 42,
          padding: "0 12px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: "1px solid var(--line-1)",
          font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-sans)",
          color: "var(--text-subtle)"
        }
      }, f.offNote) : /*#__PURE__*/React.createElement("div", {
        style: {
          opacity: on ? 1 : 0.4,
          pointerEvents: on ? "auto" : "none"
        }
      }, /*#__PURE__*/React.createElement(NumStepper, {
        value: value,
        onChange: onChange,
        step: f.step || 1,
        min: f.min,
        max: f.max,
        suffix: f.suffix
      })));
    }
    if (f.type === "limitNum") {
      const unlimited = (values[f.modeKey] || "limit") === "unlimited";
      return /*#__PURE__*/React.createElement("div", {
        className: "fl-field"
      }, /*#__PURE__*/React.createElement(FieldLabel, {
        label: f.label,
        hint: f.hint
      }, /*#__PURE__*/React.createElement("button", {
        type: "button",
        "aria-pressed": unlimited,
        onClick: () => set(f.modeKey, unlimited ? "limit" : "unlimited"),
        style: {
          position: "absolute",
          right: 0,
          top: "50%",
          transform: "translateY(-50%)",
          cursor: "pointer",
          padding: "0 8px",
          height: 18,
          borderRadius: 999,
          border: `1px solid ${unlimited ? "var(--cat-grid)" : "var(--line-1)"}`,
          background: unlimited ? "var(--cat-grid-tint)" : "transparent",
          color: unlimited ? "var(--cat-grid)" : "var(--text-subtle)",
          font: "var(--weight-medium) 10px/1 var(--font-sans)",
          whiteSpace: "nowrap"
        }
      }, "Unlimited")), unlimited ? /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          alignItems: "center",
          height: 40,
          padding: "0 12px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: "1px solid var(--line-1)",
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          color: "var(--text-subtle)"
        }
      }, "No daily cap") : /*#__PURE__*/React.createElement(NumStepper, {
        value: value,
        onChange: onChange,
        step: f.step || 1,
        min: f.min,
        max: f.max,
        suffix: f.suffix
      }));
    }
    if (f.type === "stepper" && f.hintInline) return /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement(FieldLabel, {
      label: f.label,
      hint: f.hint
    }), /*#__PURE__*/React.createElement(NumStepper, {
      value: value,
      onChange: onChange,
      step: f.step || 1,
      min: f.min,
      max: f.max,
      suffix: f.suffix,
      disabled: f.lockedByPreset && f.lockedByPreset.includes(preset)
    }));
    if (f.type === "segChips") return /*#__PURE__*/React.createElement("div", {
      className: "fl-field",
      style: {
        gridColumn: "span " + (f.span || 1)
      }
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, f.label), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(" + f.options.length + ", minmax(0, 1fr))",
        gap: 8
      }
    }, f.options.map(o => {
      const on = o === value;
      return /*#__PURE__*/React.createElement("button", {
        key: o,
        type: "button",
        onClick: () => onChange(o),
        style: {
          cursor: "pointer",
          padding: "11px 12px",
          borderRadius: "var(--radius-sm)",
          background: on ? "var(--cat-yield-tint)" : "var(--surface-sunken)",
          border: "1px solid " + (on ? "var(--cat-yield)" : "var(--line-1)"),
          color: on ? "var(--cat-yield)" : "var(--ink-1)",
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)"
        }
      }, o);
    })), f.hint ? /*#__PURE__*/React.createElement("span", {
      className: "fl-field__hint"
    }, f.hint) : null);
    if (f.type === "stepper" && f.minFromWeights) {
      const n = values.weights && values.weights.length || TF_WEIGHTS.length;
      const m = tfMinCapital(n);
      return /*#__PURE__*/React.createElement("div", {
        className: "fl-field"
      }, /*#__PURE__*/React.createElement("label", {
        className: "fl-field__label"
      }, f.label), /*#__PURE__*/React.createElement(NumStepper, {
        value: value,
        onChange: onChange,
        step: f.step || 1,
        min: m,
        max: f.max,
        suffix: f.suffix
      }));
    }
    if (f.type === "stepper") return /*#__PURE__*/React.createElement("div", {
      className: "fl-field"
    }, /*#__PURE__*/React.createElement("label", {
      className: "fl-field__label"
    }, f.label), /*#__PURE__*/React.createElement(NumStepper, {
      value: value,
      onChange: onChange,
      step: f.step || 1,
      min: f.min,
      max: f.max,
      suffix: f.suffix,
      disabled: f.lockedByPreset && f.lockedByPreset.includes(preset)
    }), f.hint ? /*#__PURE__*/React.createElement("span", {
      className: "fl-field__hint"
    }, f.hint) : null);
    if (f.type === "guarded") return /*#__PURE__*/React.createElement(GuardedAccount, {
      value: value,
      onChange: onChange
    });
    if (f.type === "pool") return /*#__PURE__*/React.createElement(PoolPicker, {
      value: value,
      onChange: onChange
    });
    if (f.type === "liquidityChart") return /*#__PURE__*/React.createElement(LiquidityChart, null);
    if (f.type === "priceRangeGroup") return /*#__PURE__*/React.createElement(PriceRangeField, {
      values: values,
      set: set
    });
    if (f.type === "scheduleGroup") return /*#__PURE__*/React.createElement(ScheduleField, {
      values: values,
      set: set
    });
    if (f.type === "navGuard") return /*#__PURE__*/React.createElement(NavGuardField, {
      values: values,
      set: set
    });
    if (f.type === "endRule") return /*#__PURE__*/React.createElement(EndRuleField, {
      values: values,
      set: set
    });
    if (f.type === "dcaRange") return /*#__PURE__*/React.createElement(DcaRangeField, {
      values: values,
      set: set
    });
    if (f.type === "tpMode") return /*#__PURE__*/React.createElement(TpModeField, {
      f: f,
      value: value,
      onChange: onChange,
      values: values,
      set: set
    });
    if (f.type === "dcaSummary") return /*#__PURE__*/React.createElement(DcaSummaryField, {
      values: values
    });
    if (f.type === "dcaTotal") return /*#__PURE__*/React.createElement(DcaTotalField, {
      f: f,
      values: values
    });
    if (f.type === "modeRows") return /*#__PURE__*/React.createElement(ModeRows, {
      values: values,
      set: set
    });
    if (f.type === "unitStepper") return /*#__PURE__*/React.createElement(UnitStepper, {
      label: f.label,
      value: value,
      onChange: onChange,
      unit: values[f.unitKey],
      onUnitChange: u => set(f.unitKey, u),
      options: f.unitOptions,
      step: f.step,
      min: f.min
    });
    if (f.type === "textarea") return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, f.label), /*#__PURE__*/React.createElement("textarea", {
      value: value || "",
      onChange: e => onChange(e.target.value),
      placeholder: f.placeholder,
      rows: 4,
      style: {
        width: "100%",
        resize: "vertical",
        padding: "12px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)",
        color: "var(--ink-1)",
        font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)",
        outline: "none"
      }
    }), f.hint ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, f.hint) : null);
    if (f.type === "skillFile") {
      const fname = value && value.name;
      return /*#__PURE__*/React.createElement("div", {
        style: {
          display: "grid",
          gap: 8
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: "var(--ink-1)"
        }
      }, f.label), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "14px 16px",
          borderRadius: "var(--radius-sm)",
          background: "var(--surface-sunken)",
          border: "1px solid var(--line-1)"
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          display: "grid",
          gap: 3,
          minWidth: 0,
          flex: 1
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: "var(--ink-1)"
        }
      }, fname || "No skill file attached"), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
          color: "var(--text-subtle)"
        }
      }, "Markdown only. Stored as advisory guidance and never granted execution authority.")), /*#__PURE__*/React.createElement("label", {
        style: {
          cursor: "pointer",
          display: "inline-flex",
          flex: "0 0 auto"
        }
      }, /*#__PURE__*/React.createElement("input", {
        type: "file",
        accept: ".md",
        style: {
          display: "none"
        },
        onChange: e => onChange(e.target.files && e.target.files[0] ? e.target.files[0] : null)
      }), /*#__PURE__*/React.createElement("span", {
        style: {
          padding: "8px 16px",
          borderRadius: 999,
          border: "1px solid var(--line-1)",
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: "var(--ink-1)",
          whiteSpace: "nowrap"
        }
      }, "Upload .md"))), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
          color: "var(--text-subtle)"
        }
      }, "Upload a markdown file when you want a reusable trading doctrine. The file is stored with the agent and used during entry timing only."));
    }
    if (f.type === "tradfiModes") return /*#__PURE__*/React.createElement(TradFiModes, {
      value: value,
      onChange: onChange
    });
    if (f.type === "weights") return /*#__PURE__*/React.createElement(WeightsField, {
      value: value,
      onChange: onChange,
      values: values,
      set: set
    });
    if (f.type === "check") return /*#__PURE__*/React.createElement(Checkbox, {
      checked: !!value,
      onChange: onChange
    }, f.text);
    if (f.type === "radioCheck") return /*#__PURE__*/React.createElement(Checkbox, {
      checked: values[f.k] === f.value,
      onChange: () => set(f.k, f.value)
    }, f.text);
    if (f.type === "codeToggle") return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: !!value,
      onChange: onChange
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, f.code), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, f.text));
    if (f.type === "select") return /*#__PURE__*/React.createElement(Select, {
      label: f.label,
      value: value,
      options: f.options,
      hint: f.hint,
      onChange: e => onChange(e.target.value)
    });
    if (f.alignAsCheckbox) return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        gap: 8,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        minHeight: 20,
        font: "var(--type-body-md)",
        color: "var(--ink-1)"
      }
    }, f.label), /*#__PURE__*/React.createElement(NumStepper, {
      value: value,
      onChange: onChange,
      step: f.step || 1,
      min: f.min,
      max: f.max,
      suffix: f.suffix,
      noLimitAtMin: f.noLimitAtMin
    }));
    const locked = f.lockedByPreset && f.lockedByPreset.includes(preset);
    return /*#__PURE__*/React.createElement("div", {
      style: locked ? {
        opacity: 0.45,
        pointerEvents: "none"
      } : undefined
    }, /*#__PURE__*/React.createElement(Input, {
      label: f.label,
      mono: f.type !== "text",
      value: value,
      prefix: f.prefix,
      suffix: f.suffix,
      hint: f.hint,
      disabled: locked,
      style: f.type !== "text" ? {
        textAlign: "right"
      } : undefined,
      onChange: e => onChange(e.target.value)
    }));
  }
  const GUARDED_ADDRESS = "0x8Ac7A4E1d6f0aB3c95Ff2b1F7d4E5c6A9b0D1e23";

  /* Imported from the execution repo (GuardedAccountSection.tsx) as a static
     design mock: the live version reads the position through the BFF. */
  function GuardedAccount({
    value,
    onChange
  }) {
    const state = value || {
      confirmed: false
    };
    const debts = [{
      symbol: "USDT",
      owed: "1,240.5000 owed",
      ok: true
    }, {
      symbol: "BNB",
      owed: "0.4120 owed",
      ok: true
    }];
    const mono = {
      font: "var(--weight-medium) var(--text-sm)/1.4 var(--font-mono)",
      color: "var(--ink-1)",
      overflowWrap: "anywhere"
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)",
        marginTop: -6,
        maxWidth: "70ch"
      }
    }, "Repayments to this address are final: they cannot be undone."), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
        padding: "12px 14px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "wallet",
      size: 14
    }), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, GUARDED_ADDRESS), /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      variant: "ghost"
    }, "Guard a different address")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12,
        padding: 14,
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(StatusBadge, {
      pill: true,
      status: "live",
      label: "Guardable"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "Health factor 1.34 \xB7 liquidation basis \xB7 block 54,912,880"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--profit)"
      }
    }, "matches Venus's own account-liquidity call")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 6
      }
    }, debts.map(d => /*#__PURE__*/React.createElement("div", {
      key: d.symbol,
      style: {
        display: "flex",
        gap: 12,
        alignItems: "baseline",
        flexWrap: "wrap",
        font: "var(--type-mono-xs)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--ink-1)"
      }
    }, d.symbol), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, d.owed), /*#__PURE__*/React.createElement("span", {
      style: {
        color: d.ok ? "var(--profit)" : "var(--warn)"
      }
    }, d.ok ? "this guard can repay it" : "v1 cannot repay this market")))), /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0,
        color: "var(--text-subtle)",
        font: "var(--type-body-sm)"
      }
    }, "The guard's working range is 1.0 < HF < trigger; an account already liquidatable races bots and usually loses.")), /*#__PURE__*/React.createElement(Checkbox, {
      checked: !!state.confirmed,
      onChange: next => onChange({
        ...state,
        confirmed: next
      })
    }, "I understand repayments to this address cannot be reversed"));
  }
  function Group({
    section,
    values,
    set,
    preset
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 14
      }
    }, section.title ? /*#__PURE__*/React.createElement("span", {
      className: "fl-eyebrow"
    }, section.title, section.titleSuffix ? /*#__PURE__*/React.createElement("span", {
      style: {
        letterSpacing: "0.9px"
      }
    }, " ", section.titleSuffix) : null) : null, section.note ? /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)",
        marginTop: -6
      }
    }, section.note) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: section.cols ? `repeat(${section.cols}, minmax(0, 1fr))` : "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 16,
        alignItems: "start"
      }
    }, section.fields.filter(f => !"check codeToggle radioCheck pool textarea skillFile liquidityChart priceRangeGroup scheduleGroup navGuard endRule modeRows guarded tradfiModes weights dcaSummary".split(" ").includes(f.type)).map(f => /*#__PURE__*/React.createElement(Field, {
      key: f.k,
      f: f,
      value: values[f.k],
      onChange: v => set(f.k, v),
      values: values,
      set: set,
      preset: preset
    }))), section.fields.filter(f => f.type === "guarded" || f.type === "pool" || f.type === "textarea" || f.type === "skillFile" || f.type === "liquidityChart" || f.type === "priceRangeGroup" || f.type === "scheduleGroup" || f.type === "navGuard" || f.type === "endRule" || f.type === "modeRows" || f.type === "tradfiModes" || f.type === "weights" || f.type === "dcaSummary").map(f => /*#__PURE__*/React.createElement(Field, {
      key: f.k,
      f: f,
      value: values[f.k],
      onChange: v => set(f.k, v),
      values: values,
      set: set,
      preset: preset
    })), /*#__PURE__*/React.createElement("div", {
      style: section.checkRow ? {
        display: "flex",
        flexWrap: "wrap",
        gap: "14px 32px"
      } : {
        display: "grid",
        gap: 14
      }
    }, section.fields.filter(f => f.type === "check" || f.type === "codeToggle" || f.type === "radioCheck").map((f, i) => /*#__PURE__*/React.createElement(Field, {
      key: f.k + i,
      f: f,
      value: values[f.k],
      onChange: v => set(f.k, v),
      values: values,
      set: set,
      preset: preset
    }))));
  }
  function DeployAgentSection({
    go
  }) {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        marginBottom: 44,
        paddingBottom: 40,
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 10,
        marginBottom: 26
      }
    }, /*#__PURE__*/React.createElement("h2", {
      style: {
        font: "var(--weight-semibold) var(--text-3xl)/var(--leading-tight) var(--font-sans)",
        display: "flex",
        gap: "0.34em",
        flexWrap: "wrap",
        alignItems: "flex-end"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Deploy Your Agent to"), /*#__PURE__*/React.createElement(RotatingWord, null)), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "62ch"
      }
    }, "The Smart Money Era is here. Agents live 24/7 on-chain.")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: 14
      }
    }, KINDS.map(k => /*#__PURE__*/React.createElement("button", {
      key: k.id,
      onClick: () => go(`/deploy/${k.id}`),
      style: {
        textAlign: "left",
        cursor: "pointer",
        background: "var(--surface-card)",
        border: `1px solid ${k.color}`,
        borderRadius: "var(--radius-md)",
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        transition: "background 140ms"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 37,
        height: 37,
        borderRadius: "var(--radius-sm)",
        background: k.tint,
        color: k.color,
        display: "grid",
        placeItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: k.icon,
      size: 22
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)",
        color: "var(--ink-1)",
        fontSize: 18
      }
    }, k.label)), /*#__PURE__*/React.createElement("span", {
      style: {
        color: k.color,
        display: "grid",
        placeItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-right",
      size: 14
    }))), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, k.blurb), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        marginTop: "auto"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: k.color
      }
    }, "Customise"), k.id === "trading" ? /*#__PURE__*/React.createElement("img", {
      src: ((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||"../../assets/protocols/binance-agentic-wallet.png"),
      alt: "Agentic Wallet",
      style: {
        height: 11,
        width: "auto",
        display: "block"
      }
    }) : null)))));
  }
  function DeployAgentScreen({
    kind,
    go,
    embedded,
    initialPreset,
    onSave,
    onCancel
  }) {
    const active = KINDS.find(k => k.id === kind) || KINDS[0];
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
    const [window_, setWindow] = React.useState({
      start: "2026-07-01",
      end: "2026-08-10",
      capital: "1,000"
    });
    const setWin = (k, v) => setWindow(s => ({
      ...s,
      [k]: v
    }));
    const set = (k, v) => setValues(s => ({
      ...s,
      [k]: v
    }));
    React.useEffect(() => {
      if (embedded) return;
      setPreset(DEFAULT_PRESET[id]);
      setValues(defaults(id, DEFAULT_PRESET[id]));
      setShowAdv(false);
      setSim(null);
    }, [id]);
    const applyPreset = p => {
      setPreset(p.id);
      if (id === "lp" || p.id === "tradfi" || preset === "tradfi") setValues(defaults(id, p.id));else setValues(s => ({
        ...s,
        ...p.set
      }));
      setSim(null);
    };
    const presetIdx = Math.max(0, presets.findIndex(p => p.id === preset));
    const runSim = () => setSim(SIM[id][presetIdx] || SIM[id][0]);
    const sections = sectionsFor(id, preset, values);
    const primary = sections.filter(s => !s.adv);
    const advanced = sections.filter(s => s.adv);
    return /*#__PURE__*/React.createElement("div", {
      className: embedded ? undefined : "fl-shell",
      style: embedded ? undefined : {
        maxWidth: 1080
      }
    }, !embedded ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement("span", {
        style: {
          display: "grid",
          placeItems: "center",
          transform: "rotate(180deg)"
        }
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "arrow-right",
        size: 13
      })),
      onClick: () => go("/")
    }, "Back to marketplace"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 24,
        flexWrap: "wrap",
        margin: "20px 0 26px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 52,
        height: 52,
        borderRadius: "var(--radius-sm)",
        background: active.tint,
        color: active.color,
        display: "grid",
        placeItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: active.icon,
      size: 35
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)"
      }
    }, "Deploy your ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: active.color
      }
    }, active.label.replace(" Agent", "")), " Agent"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, active.blurb))), /*#__PURE__*/React.createElement(SegmentedToggle, {
      options: ["Paper", "Live"],
      value: mode,
      onChange: setMode,
      accent: true
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        marginBottom: 22,
        flexWrap: "wrap"
      }
    }, KINDS.map(k => /*#__PURE__*/React.createElement("button", {
      key: k.id,
      onClick: () => go(`/deploy/${k.id}`),
      style: {
        cursor: "pointer",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: k.id === id ? k.color : "var(--text-subtle)",
        background: k.id === id ? k.tint : "transparent",
        border: `1px solid ${k.id === id ? k.color : "var(--line-1)"}`,
        borderRadius: 999,
        padding: "8px 14px",
        display: "flex",
        alignItems: "center",
        gap: 7
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: k.icon,
      size: 13
    }), k.label)))) : null, /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderTop: `2px solid ${active.color}`,
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        padding: 24
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 14,
        marginBottom: 26
      }
    }, (VENUES[id] || []).length ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        flexWrap: "wrap"
      }
    }, VENUES[id].map(v => /*#__PURE__*/React.createElement(VenueChip, {
      key: v,
      v: v
    })))) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-eyebrow"
    }, "Execution model"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 18,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("a", {
      href: GUIDE_LINKS[id],
      target: "_blank",
      rel: "noreferrer",
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-subtle)",
        textDecoration: "underline",
        textUnderlineOffset: 3
      }
    }, "Guides"), /*#__PURE__*/React.createElement("a", {
      href: TUTORIAL_LINK,
      target: "_blank",
      rel: "noreferrer",
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-subtle)",
        textDecoration: "underline",
        textUnderlineOffset: 3
      }
    }, "Tutorial Videos"), /*#__PURE__*/React.createElement("button", {
      onClick: () => {
        setPreset(DEFAULT_PRESET[id]);
        setValues(defaults(id, DEFAULT_PRESET[id]));
        setSim(null);
      },
      style: {
        cursor: "pointer",
        background: "none",
        border: "none",
        padding: 0,
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-subtle)",
        textDecoration: "underline",
        textUnderlineOffset: 3
      }
    }, "Reset parameters to defaults"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 10
      }
    }, presets.map(p => {
      const on = p.id === preset;
      return /*#__PURE__*/React.createElement("button", {
        key: p.id,
        onClick: () => applyPreset(p),
        style: {
          position: "relative",
          textAlign: "left",
          cursor: "pointer",
          display: "grid",
          gap: 6,
          padding: "12px 14px",
          borderRadius: "var(--radius-sm)",
          background: on ? active.tint : "var(--surface-sunken)",
          border: `1px solid ${on ? active.color : "var(--line-1)"}`
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
          color: on ? active.color : "var(--ink-1)"
        }
      }, p.label), p.gap ? /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
          color: on ? active.color : "var(--text-muted)"
        }
      }, p.gap) : null, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/var(--leading-normal) var(--font-sans)",
          color: "var(--text-subtle)"
        }
      }, p.note), p.agenticWallet ? /*#__PURE__*/React.createElement("span", {
        "aria-label": "Supports Agentic Wallet",
        title: "Supports Agentic Wallet",
        style: {
          position: "absolute",
          top: -8,
          right: 10,
          display: "flex",
          alignItems: "center",
          height: 18,
          padding: "0 7px",
          borderRadius: 999,
          background: "var(--surface-card)",
          border: "1px solid rgb(240 185 11 / 0.45)",
          pointerEvents: "none",
          width: 69
        }
      }, /*#__PURE__*/React.createElement("img", {
        src: ((window.__resources&&window.__resources["a_protocols_binance_agentic_wallet_png"])||"../../assets/protocols/binance-agentic-wallet.png"),
        alt: "",
        style: {
          height: 7,
          width: "auto",
          display: "block"
        }
      })) : null);
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 24
      }
    }, primary.map(s => /*#__PURE__*/React.createElement(Group, {
      key: s.title,
      section: s,
      values: values,
      set: set,
      preset: preset
    }))), advanced.length ? /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 24,
        paddingTop: 20,
        borderTop: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: () => setShowAdv(v => !v),
      style: {
        cursor: "pointer",
        background: "none",
        border: "none",
        padding: 0,
        display: "flex",
        alignItems: "center",
        gap: 8,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        placeItems: "center",
        color: active.color,
        transform: showAdv ? "rotate(90deg)" : "none",
        transition: "transform 120ms"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-right",
      size: 13
    })), showAdv ? "Hide advanced settings" : "Show advanced settings"), showAdv ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 24,
        marginTop: 20
      }
    }, advanced.map(s => /*#__PURE__*/React.createElement(Group, {
      key: s.title,
      section: s,
      values: values,
      set: set,
      preset: preset
    }))) : null) : null, id !== "grid" && id !== "trading" && id !== "lp" && id !== "health" ? /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 24,
        paddingTop: 20,
        borderTop: "1px solid var(--line-1)",
        display: "grid",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-eyebrow"
    }, "Sandbox"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)",
        marginTop: -6,
        maxWidth: "70ch"
      }
    }, active.simNote), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: 16,
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement(Input, {
      label: active.simLabel + " · start",
      mono: true,
      value: window_.start,
      onChange: e => setWin("start", e.target.value)
    }), /*#__PURE__*/React.createElement(Input, {
      label: active.simLabel + " · end",
      mono: true,
      value: window_.end,
      onChange: e => setWin("end", e.target.value)
    }), /*#__PURE__*/React.createElement(Input, {
      label: "Initial capital",
      mono: true,
      prefix: "$",
      value: window_.capital,
      onChange: e => setWin("capital", e.target.value)
    }), /*#__PURE__*/React.createElement(Select, {
      label: "Search depth",
      value: depth,
      options: ["Light", "Deep", "Ultra Deep"],
      hint: "Deeper searches test more candidate settings.",
      onChange: e => setDepth(e.target.value)
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 10,
        flexWrap: "wrap",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm",
      onClick: runSim
    }, "Run backtest"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      onClick: runSim
    }, "Optimise (", depth, ")"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm"
    }, "Save model")), sim ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: 1,
        background: "var(--line-1)",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        overflow: "hidden"
      }
    }, [sim.pnl, sim.win, sim.dd, sim.n].map((v, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        background: "var(--surface-sunken)",
        padding: "14px 16px",
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, SIM_LABELS[id][i]), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
        color: i === 2 ? "var(--loss)" : i === 0 ? active.color : "var(--ink-1)"
      }
    }, v)))) : null) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
        marginTop: 26,
        paddingTop: 20,
        borderTop: "1px solid var(--line-1)"
      }
    }, embedded ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      size: "lg",
      onClick: () => onSave && onSave({
        preset,
        values
      })
    }, "Save"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: onCancel
    }, "Cancel"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)",
        marginLeft: "auto"
      }
    }, "Changes apply to the live agent immediately.")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      size: "lg",
      disabled: deploying > 0 && !deployDone,
      onClick: () => {
        if (id === "trading" && preset === "tradfi" && (values.tradfiMode || "ai") === "ai" && mode === "Live" && window.AgenticDeployModal) {
          setWalletPick(true);
          return;
        }
        setDeployDone(false);
        setDeploying(n => n + 1);
      }
    }, deploying > 0 && !deployDone ? "Deploying…" : "Deploy " + active.label), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: () => {
        setPreset(DEFAULT_PRESET[id]);
        setValues(defaults(id, DEFAULT_PRESET[id]));
        setSim(null);
      }
    }, "Reset to preset"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-subtle)",
        marginLeft: "auto"
      }
    }, mode === "Paper" ? "Paper mode runs the same logic with no funds at risk." : "Live mode signs with a scoped session key. No withdrawals."))), !embedded && walletPick ? /*#__PURE__*/React.createElement(window.AgenticDeployModal, {
      label: active.label,
      color: active.color,
      go: go,
      onClose: () => setWalletPick(false),
      onAltana: () => {
        setWalletPick(false);
        setDeployDone(false);
        setDeploying(n => n + 1);
      }
    }) : null, !embedded && deploying > 0 && window.DeployRun ? /*#__PURE__*/React.createElement(window.DeployRun, {
      key: deploying,
      kind: id,
      label: active.label,
      color: active.color,
      onFinished: () => setDeployDone(true),
      onOpenAgent: () => go("/my"),
      onReset: () => {
        setDeployDone(false);
        setDeploying(n => n + 1);
      },
      onClose: () => {
        setDeploying(0);
        setDeployDone(false);
      }
    }) : null));
  }
  Object.assign(window, {
    DeployAgentSection,
    DeployAgentScreen,
    PRESETS
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/DeployAgentSection.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/DeployProgress.jsx
try { (() => {
/* Imported from the execution repo (web/components/deploy/HireGridDeploy.tsx →
   DeployProgress + the provisioning controls) as a static design mock. The live
   version drives these states from the plane; here a timer walks them. */
(function () {
  const ARM_STEP = {
    grid: {
      title: "Arm the grid",
      hint: "Placed from your signed plan — no further signature"
    },
    lp: {
      title: "Open the position",
      hint: "Signs lpArm and opens the first position"
    },
    lending: {
      title: "Place the reserve",
      hint: "Signs lendingArm: one batch swaps BNB to USDT and supplies it to Venus"
    },
    health: {
      title: "Place the reserve",
      hint: "Signs lendingArm: one batch swaps BNB to USDT and supplies it to Venus"
    }
  };
  const FUND_HINT = {
    lending: "The reserve, the registration fee and the relay gas",
    health: "The reserve, the registration fee and the relay gas"
  };
  function deploySteps(kind) {
    const arm = ARM_STEP[kind] || {
      title: "Arm the agent",
      hint: "Placed from your signed plan — no further signature"
    };
    return [{
      key: "hire",
      title: "Sign the hire",
      hint: "One passkey signature creates the scoped session key and read session"
    }, {
      key: "fund",
      title: "Fund the agent wallet",
      hint: FUND_HINT[kind] || "Only when the wallet cannot cover the registration fee"
    }, {
      key: "grant",
      title: "Grant the session on chain",
      hint: "Your passkey authorises the session; the relay submits it"
    }, {
      key: "converge",
      title: "Verify the grant",
      hint: "Relay, account, KeyStore and owner binding must all agree"
    }, {
      key: "arm",
      title: arm.title,
      hint: arm.hint
    }];
  }
  const KEYFRAMES_ID = "fl-deploy-progress-kf";
  function ensureKeyframes() {
    if (document.getElementById(KEYFRAMES_ID)) return;
    const s = document.createElement("style");
    s.id = KEYFRAMES_ID;
    s.textContent = "@keyframes flDpSpin{to{transform:rotate(360deg)}}@keyframes flDpDash{0%{stroke-dasharray:1 200;stroke-dashoffset:0}50%{stroke-dasharray:38 200;stroke-dashoffset:-12}100%{stroke-dasharray:38 200;stroke-dashoffset:-55}}@keyframes flDpPop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}@keyframes flDpDraw{from{stroke-dashoffset:12}to{stroke-dashoffset:0}}@keyframes flDpRingIn{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}@keyframes flDpIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}@keyframes flDpFade{from{opacity:0}to{opacity:1}}@keyframes flDpShimmer{from{transform:translateX(-120%)}to{transform:translateX(360%)}}@media (prefers-reduced-motion:reduce){.fl-dp-anim{animation:none!important}}";
    document.head.appendChild(s);
  }

  /* Step marker: progress ring while active, filled check when done. */
  function StepMark({
    state,
    index,
    color
  }) {
    const size = 22,
      r = 9;
    const base = {
      width: size,
      height: size,
      flex: "0 0 auto",
      display: "grid",
      placeItems: "center",
      position: "relative"
    };
    if (state === "active") return /*#__PURE__*/React.createElement("span", {
      className: "fl-dp-anim",
      style: {
        ...base,
        animation: "flDpRingIn 220ms ease-out both"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      width: size,
      height: size,
      viewBox: "0 0 22 22",
      style: {
        position: "absolute",
        inset: 0
      }
    }, /*#__PURE__*/React.createElement("circle", {
      cx: "11",
      cy: "11",
      r: r,
      fill: "none",
      stroke: "var(--line-1)",
      strokeWidth: "2"
    })), /*#__PURE__*/React.createElement("span", {
      className: "fl-dp-anim",
      style: {
        position: "absolute",
        inset: 0,
        animation: "flDpSpin 1.6s linear infinite",
        willChange: "transform"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      width: size,
      height: size,
      viewBox: "0 0 22 22",
      style: {
        display: "block",
        transform: "rotate(-90deg)"
      }
    }, /*#__PURE__*/React.createElement("circle", {
      className: "fl-dp-anim",
      cx: "11",
      cy: "11",
      r: r,
      fill: "none",
      stroke: color,
      strokeWidth: "2",
      strokeLinecap: "round",
      style: {
        animation: "flDpDash 1.4s ease-in-out infinite"
      }
    }))), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) 10px/1 var(--font-mono)",
        color
      }
    }, index + 1));
    if (state === "done") return /*#__PURE__*/React.createElement("span", {
      className: "fl-dp-anim",
      style: {
        ...base,
        borderRadius: 999,
        background: "var(--profit)",
        color: "var(--surface-card)",
        animation: "flDpPop 360ms cubic-bezier(.2,.8,.2,1) both"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      width: "12",
      height: "12",
      viewBox: "0 0 12 12"
    }, /*#__PURE__*/React.createElement("path", {
      className: "fl-dp-anim",
      d: "M2.5 6.2 5 8.6 9.6 3.6",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeDasharray: "12",
      style: {
        animation: "flDpDraw 280ms 120ms ease-out both"
      }
    })));
    if (state === "failed") return /*#__PURE__*/React.createElement("span", {
      style: {
        ...base,
        borderRadius: 999,
        border: "1.5px solid var(--loss)",
        color: "var(--loss)",
        font: "var(--weight-medium) 11px/1 var(--font-mono)"
      }
    }, "\u2715");
    return /*#__PURE__*/React.createElement("span", {
      style: {
        ...base,
        borderRadius: 999,
        border: "1.5px solid var(--line-1)",
        color: "var(--text-subtle)",
        font: "var(--weight-medium) 10px/1 var(--font-mono)",
        opacity: state === "skipped" ? 0.5 : 1
      }
    }, state === "skipped" ? "–" : index + 1);
  }

  /* base = finished share; span = share of the step in flight. While a step is
     active the bar creeps asymptotically toward ~90% of that step, and the drawn
     value eases toward the goal every frame — so it never jumps or stalls. */
  function useSmoothProgress(base, span, running) {
    const [shown, setShown] = React.useState(0);
    const ref = React.useRef({
      shown: 0,
      stepStart: performance.now(),
      base,
      span,
      running
    });
    const st = ref.current;
    if (st.base !== base || st.span !== span) {
      st.base = base;
      st.span = span;
      st.stepStart = performance.now();
    }
    st.running = running;
    React.useEffect(() => {
      let raf,
        last = performance.now();
      const tick = now => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const s = ref.current;
        const creep = s.running && s.span > 0 ? s.span * 0.9 * (1 - Math.exp(-(now - s.stepStart) / 1400)) : 0;
        const goal = Math.min(1, s.base + creep);
        const next = s.shown + (goal - s.shown) * (1 - Math.exp(-dt * 7));
        s.shown = Math.abs(goal - next) < 0.0005 ? goal : Math.max(s.shown, next);
        setShown(s.shown);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, []);
    return shown;
  }
  function LinearProgress({
    base,
    span,
    color,
    running,
    failed
  }) {
    const value = useSmoothProgress(base, span, running);
    const complete = !running && !failed && base >= 1;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        height: 4,
        borderRadius: 999,
        background: "var(--line-1)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        width: "100%",
        transformOrigin: "left center",
        transform: `scaleX(${value})`,
        willChange: "transform",
        background: failed ? "var(--loss)" : complete ? "var(--profit)" : color,
        borderRadius: 999,
        transition: "background 300ms ease"
      }
    }), running ? /*#__PURE__*/React.createElement("div", {
      style: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        width: `${value * 100}%`,
        overflow: "hidden",
        borderRadius: 999
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-dp-anim",
      style: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        width: "30%",
        minWidth: 40,
        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.32), transparent)",
        animation: "flDpShimmer 1.8s cubic-bezier(.4,0,.2,1) infinite",
        willChange: "transform"
      }
    })) : null);
  }
  function DeployProgress({
    kind,
    steps,
    color = "var(--cat-grid)"
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 2,
        padding: "6px 8px",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        border: "1px solid var(--line-1)"
      }
    }, deploySteps(kind).map(({
      key,
      title,
      hint
    }, index) => {
      const step = steps[key] || {
        state: "pending"
      };
      return /*#__PURE__*/React.createElement("div", {
        key: key,
        style: {
          display: "flex",
          gap: 12,
          alignItems: "flex-start",
          padding: "9px 6px"
        }
      }, /*#__PURE__*/React.createElement(StepMark, {
        state: step.state,
        index: index,
        color: color
      }), /*#__PURE__*/React.createElement("span", {
        style: {
          display: "grid",
          gap: 3,
          minWidth: 0,
          paddingTop: 2
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-sans)",
          color: step.state === "pending" || step.state === "skipped" ? "var(--text-subtle)" : "var(--ink-1)"
        }
      }, title), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-sans)",
          color: step.state === "failed" ? "var(--loss)" : "var(--text-subtle)",
          overflowWrap: "anywhere"
        }
      }, step.detail || hint)));
    }));
  }
  const IDLE = {
    hire: {
      state: "pending"
    },
    fund: {
      state: "pending"
    },
    grant: {
      state: "pending"
    },
    converge: {
      state: "pending"
    },
    arm: {
      state: "pending"
    }
  };

  /* Scripted run: each entry is [delay ms, stepKey, state, detail?]. */
  function script(agentId) {
    return [[0, "hire", "active", "Waiting for your passkey…"], [1400, "hire", "done", "Session key created for " + agentId], [0, "fund", "active", "Deposit sent. Waiting for it to land in the agent wallet…"], [2600, "fund", "done", "0.012 BNB landed in the agent wallet"], [0, "grant", "active", "Relay submitting the grant…"], [2000, "grant", "done", "Grant mined in block 48,211,907"], [0, "converge", "active", "Checking relay, account, KeyStore and owner binding…"], [1800, "converge", "done", "All four agree"], [0, "arm", "active", "Placing from your signed plan…"], [1600, "arm", "done", null]];
  }
  const outlineBtn = color => ({
    cursor: "pointer",
    flex: 1,
    padding: "12px 16px",
    borderRadius: "var(--radius-sm)",
    background: "transparent",
    border: `1px solid ${color}`,
    color,
    font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)"
  });
  const solidBtn = color => ({
    ...outlineBtn(color),
    background: color,
    color: "var(--surface-card)"
  });
  function DeployRun({
    kind,
    label,
    color = "var(--cat-grid)",
    onFinished,
    onOpenAgent,
    onReset,
    onClose
  }) {
    const [steps, setSteps] = React.useState(IDLE);
    const [status, setStatus] = React.useState("provisioning");
    const agentId = React.useMemo(() => (kind || "agent") + "-agent-" + String(Math.floor(Math.random() * 1e6)).padStart(6, "0"), [kind]);
    const timers = React.useRef([]);
    React.useEffect(() => {
      ensureKeyframes();
    }, []);
    React.useEffect(() => {
      let t = 0;
      script(agentId).forEach(([delay, key, state, detail]) => {
        t += delay;
        timers.current.push(setTimeout(() => setSteps(s => ({
          ...s,
          [key]: {
            state,
            detail: detail || undefined
          }
        })), t));
      });
      timers.current.push(setTimeout(() => {
        setStatus("live");
        onFinished && onFinished();
      }, t + 200));
      return () => timers.current.forEach(clearTimeout);
    }, [agentId]);
    const cancel = () => {
      timers.current.forEach(clearTimeout);
      setSteps(s => {
        const out = {
          ...s
        };
        Object.keys(out).forEach(k => {
          if (out[k].state === "active") out[k] = {
            state: "failed",
            detail: "Cancelled before this step completed"
          };else if (out[k].state === "pending") out[k] = {
            state: "skipped"
          };
        });
        return out;
      });
      setStatus("cancelled");
    };
    const list = deploySteps(kind);
    const vals = list.map(s => steps[s.key].state);
    const doneCount = vals.filter(v => v === "done").length;
    const activeCount = vals.filter(v => v === "active").length;
    const base = doneCount / list.length;
    const span = activeCount ? 1 / list.length : 0;
    const title = status === "live" ? "Agent deployed" : status === "cancelled" ? "Hire cancelled" : "Deploying " + (label || "agent");
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-dp-anim",
      onClick: e => {
        if (e.target === e.currentTarget && status !== "provisioning") (onClose || onReset)();
      },
      style: {
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "grid",
        placeItems: "center",
        padding: 16,
        background: "rgba(6,8,10,0.62)",
        backdropFilter: "blur(3px)",
        animation: "flDpFade 160ms ease-out"
      }
    }, /*#__PURE__*/React.createElement("div", {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": title,
      className: "fl-dp-anim",
      style: {
        width: "100%",
        maxWidth: 440,
        display: "grid",
        gap: 16,
        padding: 20,
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        border: "1px solid var(--border-card)",
        boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
        animation: "flDpIn 200ms cubic-bezier(.2,.8,.2,1)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-md)/1.2 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, title), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, doneCount, "/", list.length)), /*#__PURE__*/React.createElement(LinearProgress, {
      base: base,
      span: span,
      color: color,
      running: status === "provisioning",
      failed: status === "cancelled"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, agentId)), /*#__PURE__*/React.createElement(DeployProgress, {
      kind: kind,
      steps: steps,
      color: color
    }), status === "cancelled" ? /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0,
        font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, "Cancellation recorded. Any session already granted is revoked; funds stay in your wallet.") : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 10
      }
    }, status === "provisioning" ? /*#__PURE__*/React.createElement("button", {
      type: "button",
      style: outlineBtn(color),
      onClick: cancel
    }, "Cancel hire safely") : null, status === "cancelled" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
      type: "button",
      style: outlineBtn("var(--line-1)"),
      onClick: onClose || onReset
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--ink-1)"
      }
    }, "Close")), /*#__PURE__*/React.createElement("button", {
      type: "button",
      style: solidBtn(color),
      onClick: onReset
    }, "Start a new hire")) : null, status === "live" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
      type: "button",
      style: outlineBtn("var(--line-1)"),
      onClick: onClose
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--ink-1)"
      }
    }, "Close")), /*#__PURE__*/React.createElement("button", {
      type: "button",
      style: solidBtn(color),
      onClick: onOpenAgent
    }, "Open the agent page")) : null)));
  }
  Object.assign(window, {
    DeployProgress,
    DeployRun,
    deploySteps,
    StepMark,
    LinearProgress
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/DeployProgress.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/GridExplainer.jsx
try { (() => {
(function () {
  const SCENES = [{
    t: 0,
    title: "Your budget becomes a ladder",
    body: "The capital you delegate is split into price levels above and below the market. Nothing outside it is touched."
  }, {
    t: 1500,
    title: "Buys sit below, sells sit above",
    body: "Each level is a narrow resting position on PancakeSwap v3 — USDT waiting to buy below the price, BNB waiting to sell above it."
  }, {
    t: 3100,
    title: "Price drops into a buy level",
    body: "BNB trades down to $608. That level converts your USDT into BNB and the agent settles it."
  }, {
    t: 4900,
    title: "A sell is armed one level up",
    body: "Right after the fill, the matching sell goes out at $616. The ladder is always two-sided."
  }, {
    t: 6400,
    title: "Price comes back, the sell fills",
    body: "The BNB is sold at $616. The spread, minus swap fees and gas, is realized profit."
  }, {
    t: 8200,
    title: "The buy re-arms, and it repeats",
    body: "Every completed round trip banks a spread. A price that keeps moving sideways is what the agent feeds on."
  }];
  const TOTAL = 10000;
  const LEVELS = [{
    p: 640,
    side: "sell"
  }, {
    p: 632,
    side: "sell"
  }, {
    p: 624,
    side: "sell"
  }, {
    p: 608,
    side: "buy"
  }, {
    p: 600,
    side: "buy"
  }, {
    p: 592,
    side: "buy"
  }];
  const FILLS = [{
    t: 4200,
    tone: "buy",
    text: "Bought 0.42 BNB at $608.00",
    sub: "grid level 3 · fee $0.18"
  }, {
    t: 7500,
    tone: "sell",
    text: "Sold 0.42 BNB at $616.00",
    sub: "round trip closed · +$5.82"
  }];
  const X0 = 66,
    X1 = 560,
    N = 170,
    VW = 700,
    VH = 292;
  const y = p => 262 - (p - 588) * (222 / 60);
  const BUY = "var(--cat-lp)",
    SELL = "var(--warn)";
  function GridExplainer({
    pair = "BNB / USDT",
    protocol = "PancakeSwap v3",
    budget = "500 USDT"
  }) {
    const [e, setE] = React.useState(0);
    const [playing, setPlaying] = React.useState(true);
    const [pts, setPts] = React.useState(() => new Array(N).fill(y(616)));
    const st = React.useRef({
      e: 0,
      cur: y(616),
      last: 0,
      playing: true,
      seed: 0
    });
    st.current.playing = playing;
    React.useEffect(() => {
      let raf;
      const loop = ts => {
        const s = st.current;
        const dt = s.last ? Math.min(64, ts - s.last) : 16;
        s.last = ts;
        if (s.playing) s.e = (s.e + dt) % TOTAL;
        const ev = s.e;
        const target = ev < 3100 ? 616 : ev < 4900 ? 607.4 : ev < 6400 ? 610 : ev < 8400 ? 616.6 : 616;
        s.seed += dt / 1000;
        const jitter = Math.sin(s.seed * 2.1) * 1.6 + Math.sin(s.seed * 6.7) * 0.9 + Math.sin(s.seed * 17.3) * 0.4;
        s.cur += (y(target + jitter) - s.cur) * 0.12;
        setPts(prev => {
          const nx = prev.slice(1);
          nx.push(s.cur);
          return nx;
        });
        setE(ev);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    }, []);
    const sceneIdx = SCENES.reduce((acc, s, i) => e >= s.t ? i : acc, 0);
    const scene = SCENES[sceneIdx];
    const jump = i => {
      st.current.e = SCENES[i].t + 1;
      setE(SCENES[i].t + 1);
    };
    const state = lv => {
      if (lv.p === 608) return e < 4200 ? "armed" : e < 8400 ? "filled" : "armed";
      if (lv.p === 616) return e < 5100 ? "hidden" : e < 7500 ? "armed" : e < 8400 ? "filled" : "hidden";
      return "armed";
    };
    const rows = [...LEVELS, {
      p: 616,
      side: "sell",
      derived: true
    }];
    const path = pts.map((py, i) => `${(X0 + i * (X1 - X0) / (N - 1)).toFixed(1)},${py.toFixed(1)}`).join(" ");
    const headY = pts[pts.length - 1];
    const pulse = FILLS.find(f => e >= f.t && e < f.t + 650);
    const feed = FILLS.filter(f => e >= f.t);
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 20px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, "How this agent works"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, pair, " \xB7 ", protocol), /*#__PURE__*/React.createElement("button", {
      onClick: () => setPlaying(p => !p),
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-muted)",
        background: "none",
        border: "1px solid var(--line-2)",
        borderRadius: 999,
        padding: "3px 10px",
        cursor: "pointer"
      }
    }, playing ? "Pause" : "Play"))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "8px 12px 0"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${VW} ${VH}`,
      style: {
        display: "block",
        width: "100%",
        height: "auto"
      }
    }, /*#__PURE__*/React.createElement("text", {
      x: X0 - 6,
      y: y(616) - 84,
      textAnchor: "end",
      style: {
        font: "var(--type-mono-xs)",
        fill: "var(--warn)"
      }
    }, "SELLS"), /*#__PURE__*/React.createElement("text", {
      x: X0 - 6,
      y: y(616) + 96,
      textAnchor: "end",
      style: {
        font: "var(--type-mono-xs)",
        fill: "var(--cat-lp)"
      }
    }, "BUYS"), rows.map((lv, i) => {
      const s = state(lv);
      if (s === "hidden") return null;
      const born = lv.derived ? 0 : 120 + i * 90;
      const on = e > born;
      const c = lv.side === "buy" ? BUY : SELL;
      return /*#__PURE__*/React.createElement("g", {
        key: lv.p,
        style: {
          opacity: on ? s === "filled" ? 0.34 : 1 : 0,
          transition: "opacity .5s ease"
        }
      }, /*#__PURE__*/React.createElement("line", {
        x1: X0,
        y1: y(lv.p),
        x2: X1,
        y2: y(lv.p),
        stroke: c,
        strokeWidth: "2.5",
        strokeLinecap: "round",
        style: {
          transition: "stroke-dasharray .3s ease"
        },
        strokeDasharray: s === "filled" ? "3 6" : undefined
      }), /*#__PURE__*/React.createElement("text", {
        x: X1 + 12,
        y: y(lv.p) + 4,
        style: {
          font: "var(--type-mono-xs)",
          fill: s === "filled" ? "var(--text-subtle)" : c
        }
      }, "$", lv.p, " ", s === "filled" ? "FILLED" : lv.side === "buy" ? "BUY" : "SELL"));
    }), /*#__PURE__*/React.createElement("polyline", {
      points: path,
      fill: "none",
      stroke: "var(--brand)",
      strokeWidth: "1.8",
      strokeLinejoin: "round"
    }), pulse && /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: y(pulse.tone === "buy" ? 608 : 616),
      r: 10 + (e - pulse.t) / 650 * 26,
      fill: "none",
      stroke: pulse.tone === "buy" ? BUY : SELL,
      strokeWidth: "1.5",
      opacity: 1 - (e - pulse.t) / 650
    }), /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: "4.5",
      fill: "var(--brand)"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: "11",
      fill: "none",
      stroke: "var(--brand-line)"
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        padding: "4px 20px 0",
        flexWrap: "wrap"
      }
    }, feed.map(f => /*#__PURE__*/React.createElement("span", {
      key: f.t,
      style: {
        display: "inline-flex",
        gap: 8,
        alignItems: "baseline",
        font: "var(--type-mono-xs)",
        padding: "5px 10px",
        borderRadius: "var(--radius-sm)",
        border: `1px solid ${f.tone === "buy" ? "var(--cat-lp-tint)" : "var(--warn-tint)"}`,
        background: f.tone === "buy" ? "var(--cat-lp-tint)" : "var(--warn-tint)",
        color: "var(--ink-1)"
      }
    }, f.text, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, f.sub)))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 20,
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "STEP ", sceneIdx + 1, " / ", SCENES.length), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, scene.title), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "70ch",
        textWrap: "pretty"
      }
    }, scene.body)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${SCENES.length},1fr)`,
        gap: 6,
        padding: "0 20px 20px"
      }
    }, SCENES.map((s, i) => /*#__PURE__*/React.createElement("button", {
      key: s.t,
      onClick: () => jump(i),
      title: s.title,
      style: {
        height: 3,
        borderRadius: 999,
        border: "none",
        padding: 0,
        cursor: "pointer",
        background: i === sceneIdx ? "var(--brand)" : "var(--line-2)",
        transition: "background .3s ease"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "1px solid var(--line-1)",
        padding: "14px 20px",
        display: "flex",
        gap: 24,
        flexWrap: "wrap",
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "LADDER ", budget), /*#__PURE__*/React.createElement("span", null, "SPACING $8"), /*#__PURE__*/React.createElement("span", null, "SKIPS TRADES BELOW ITS FEE FLOOR")));
  }
  Object.assign(window, {
    GridExplainer
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/GridExplainer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/Header-standalone.jsx
try { (() => {
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const IconButton = p => {
    const C = NS().IconButton;
    return C ? React.createElement(C, p) : null;
  };
  const Input = p => {
    const C = NS().Input;
    return C ? React.createElement(C, p) : null;
  };
  function KitHeader({
    route,
    go,
    connected,
    onConnect
  }) {
    const [netOpen, setNetOpen] = React.useState(false);
    const nav = [["/", "Marketplace"], ["/my", "Account"]];
    const isOn = href => route.startsWith(href) && (href !== "/" || route === "/");
    const linkBase = {
      padding: "0 10px",
      height: 28,
      display: "flex",
      alignItems: "center",
      gap: 6,
      borderRadius: "var(--radius-sm)",
      font: "var(--weight-medium) var(--text-base)/1 var(--font-sans)",
      textDecoration: "none"
    };
    return /*#__PURE__*/React.createElement("header", {
      className: "fl-header"
    }, /*#__PURE__*/React.createElement("a", {
      href: "#",
      onClick: e => {
        e.preventDefault();
        go("/");
      },
      style: {
        display: "flex",
        alignItems: "center",
        gap: 9,
        textDecoration: "none"
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: window.__resources && window.__resources.brandLogo || ((window.__resources&&window.__resources["a_4lpha_logo_official_png"])||"../../assets/4lpha-logo-official.png"),
      alt: "",
      style: {
        width: 150,
        height: 150,
        borderRadius: "var(--radius-sm)"
      }
    })), /*#__PURE__*/React.createElement("nav", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 2
      }
    }, nav.map(([href, label]) => /*#__PURE__*/React.createElement("a", {
      key: href,
      href: "#",
      className: "fl-navlink" + (isOn(href) ? " fl-navlink--active" : ""),
      onClick: e => {
        e.preventDefault();
        go(href);
      },
      style: {
        ...linkBase,
        color: isOn(href) ? "var(--brand)" : "var(--text-muted)"
      }
    }, label)), /*#__PURE__*/React.createElement("span", {
      "aria-disabled": "true",
      title: "Available after the hackathon",
      style: {
        ...linkBase,
        color: "var(--text-disabled)",
        background: "transparent",
        cursor: "not-allowed"
      }
    }, "List your agent"), /*#__PURE__*/React.createElement("a", {
      href: "https://x.com",
      target: "_blank",
      rel: "noreferrer",
      className: "fl-navlink",
      style: {
        ...linkBase,
        color: "var(--text-muted)"
      }
    }, "X"), /*#__PURE__*/React.createElement("a", {
      href: "#",
      onClick: e => e.preventDefault(),
      className: "fl-navlink",
      style: {
        ...linkBase,
        color: "var(--text-muted)"
      }
    }, "Docs", /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 12
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        maxWidth: 320
      }
    }, /*#__PURE__*/React.createElement(Input, {
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "search",
        size: 15
      }),
      placeholder: "Search agents",
      "aria-label": "Search agents"
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        marginLeft: "auto"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        position: "relative"
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-haspopup": "listbox",
      "aria-expanded": netOpen,
      onClick: () => setNetOpen(!netOpen),
      className: "fl-netbtn"
    }, /*#__PURE__*/React.createElement("img", {
      src: window.__resources && window.__resources.pBnbChain || ((window.__resources&&window.__resources["a_protocols_bnb_chain_png"])||"../../assets/protocols/bnb-chain.png"),
      alt: "",
      style: {
        width: 16,
        height: 16,
        flex: "0 0 auto"
      }
    }), /*#__PURE__*/React.createElement("span", null, "BNB CHAIN"), /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-down",
      size: 14
    })), netOpen && /*#__PURE__*/React.createElement("ul", {
      role: "listbox",
      className: "fl-netmenu"
    }, /*#__PURE__*/React.createElement("li", {
      role: "option",
      "aria-selected": "true",
      className: "fl-netmenu__opt"
    }, /*#__PURE__*/React.createElement("img", {
      src: window.__resources && window.__resources.pBnbChain || ((window.__resources&&window.__resources["a_protocols_bnb_chain_png"])||"../../assets/protocols/bnb-chain.png"),
      alt: "",
      style: {
        width: 16,
        height: 16,
        flex: "0 0 auto"
      }
    }), /*#__PURE__*/React.createElement("span", null, "BNB CHAIN")))), connected ? /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        height: 34,
        padding: "0 12px",
        border: "1px solid var(--line-2)",
        borderRadius: "var(--radius-sm)",
        background: "var(--raised)",
        font: "var(--type-metric-sm)",
        color: "var(--ink-1)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "wallet",
      size: 14
    }), "0x7a\u20264f2") : /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "wallet",
        size: 15
      }),
      onClick: onConnect
    }, "Connect wallet")));
  }
  Object.assign(window, {
    KitHeader
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/Header-standalone.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/Header.jsx
try { (() => {
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const IconButton = p => {
    const C = NS().IconButton;
    return C ? React.createElement(C, p) : null;
  };
  const Input = p => {
    const C = NS().Input;
    return C ? React.createElement(C, p) : null;
  };
  function KitHeader({
    route,
    go,
    connected,
    onConnect
  }) {
    const [netOpen, setNetOpen] = React.useState(false);
    const nav = [["/", "Marketplace"], ["/my", "Account"]];
    const isOn = href => route.startsWith(href) && (href !== "/" || route === "/");
    const linkBase = {
      padding: "0 10px",
      height: 28,
      display: "flex",
      alignItems: "center",
      gap: 6,
      borderRadius: "var(--radius-sm)",
      font: "var(--weight-medium) var(--text-base)/1 var(--font-sans)",
      textDecoration: "none"
    };
    return /*#__PURE__*/React.createElement("header", {
      className: "fl-header"
    }, /*#__PURE__*/React.createElement("a", {
      href: "#",
      onClick: e => {
        e.preventDefault();
        go("/");
      },
      style: {
        display: "flex",
        alignItems: "center",
        gap: 9,
        textDecoration: "none"
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: window.__resources && window.__resources.brandLogo || ((window.__resources&&window.__resources["a_4lpha_logo_official_png"])||"../../assets/4lpha-logo-official.png"),
      alt: "",
      style: {
        width: 150,
        height: 150,
        borderRadius: "var(--radius-sm)"
      }
    })), /*#__PURE__*/React.createElement("nav", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 2
      }
    }, nav.map(([href, label]) => /*#__PURE__*/React.createElement("a", {
      key: href,
      href: "#",
      className: "fl-navlink" + (isOn(href) ? " fl-navlink--active" : ""),
      onClick: e => {
        e.preventDefault();
        go(href);
      },
      style: {
        ...linkBase,
        color: isOn(href) ? "var(--brand)" : "var(--text-muted)"
      }
    }, label)), /*#__PURE__*/React.createElement("span", {
      "aria-disabled": "true",
      title: "Available after the hackathon",
      style: {
        ...linkBase,
        color: "var(--text-disabled)",
        background: "transparent",
        cursor: "not-allowed"
      }
    }, "List your agent"), /*#__PURE__*/React.createElement("a", {
      href: "https://x.com",
      target: "_blank",
      rel: "noreferrer",
      className: "fl-navlink",
      style: {
        ...linkBase,
        color: "var(--text-muted)"
      }
    }, "X"), /*#__PURE__*/React.createElement("a", {
      href: "#",
      onClick: e => e.preventDefault(),
      className: "fl-navlink",
      style: {
        ...linkBase,
        color: "var(--text-muted)"
      }
    }, "Docs", /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 12
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        maxWidth: 320
      }
    }, /*#__PURE__*/React.createElement(Input, {
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "search",
        size: 15
      }),
      placeholder: "Search agents",
      "aria-label": "Search agents"
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        marginLeft: "auto"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        position: "relative"
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-haspopup": "listbox",
      "aria-expanded": netOpen,
      onClick: () => setNetOpen(!netOpen),
      className: "fl-netbtn"
    }, /*#__PURE__*/React.createElement("img", {
      src: ((window.__resources&&window.__resources["a_protocols_bnb_chain_png"])||"../../assets/protocols/bnb-chain.png"),
      alt: "",
      style: {
        width: 16,
        height: 16,
        flex: "0 0 auto"
      }
    }), /*#__PURE__*/React.createElement("span", null, "BNB CHAIN"), /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-down",
      size: 14
    })), netOpen && /*#__PURE__*/React.createElement("ul", {
      role: "listbox",
      className: "fl-netmenu"
    }, /*#__PURE__*/React.createElement("li", {
      role: "option",
      "aria-selected": "true",
      className: "fl-netmenu__opt"
    }, /*#__PURE__*/React.createElement("img", {
      src: ((window.__resources&&window.__resources["a_protocols_bnb_chain_png"])||"../../assets/protocols/bnb-chain.png"),
      alt: "",
      style: {
        width: 16,
        height: 16,
        flex: "0 0 auto"
      }
    }), /*#__PURE__*/React.createElement("span", null, "BNB CHAIN")))), connected ? /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        height: 34,
        padding: "0 12px",
        border: "1px solid var(--line-2)",
        borderRadius: "var(--radius-sm)",
        background: "var(--raised)",
        font: "var(--type-metric-sm)",
        color: "var(--ink-1)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "wallet",
      size: 14
    }), "0x7a\u20264f2") : /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "wallet",
        size: 15
      }),
      onClick: onConnect
    }, "Connect wallet")));
  }
  Object.assign(window, {
    KitHeader
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/Header.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/HireFlow.jsx
try { (() => {
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Modal = p => {
    const C = NS().Modal;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const Input = p => {
    const C = NS().Input;
    return C ? React.createElement(C, p) : null;
  };
  const SegmentedToggle = p => {
    const C = NS().SegmentedToggle;
    return C ? React.createElement(C, p) : null;
  };
  const StepIndicator = p => {
    const C = NS().StepIndicator;
    return C ? React.createElement(C, p) : null;
  };
  const PermissionItem = p => {
    const C = NS().PermissionItem;
    return C ? React.createElement(C, p) : null;
  };
  const Checkbox = p => {
    const C = NS().Checkbox;
    return C ? React.createElement(C, p) : null;
  };
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Num = p => {
    const C = NS().Num;
    return C ? React.createElement(C, p) : null;
  };
  const STEPS = ["Fund", "Permissions", "Confirm"];
  function HireFlow({
    agent,
    sheet,
    onClose,
    onDone
  }) {
    const [step, setStep] = React.useState(0);
    const [amount, setAmount] = React.useState("500");
    const [mode, setMode] = React.useState("paper");
    const [notify, setNotify] = React.useState(true);
    const [done, setDone] = React.useState(false);
    const cat = (NS().Category || (() => ({})))(agent.categoryId);
    const cap = Math.max(1, Math.round(Number(amount || 0) / 2));
    if (done) {
      return /*#__PURE__*/React.createElement(Modal, {
        sheet: sheet,
        title: "",
        header: /*#__PURE__*/React.createElement("span", {
          className: "fl-modal__title"
        }, "Agent hired"),
        onClose: onClose,
        footer: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
          variant: "ghost",
          onClick: onClose
        }, "Back to marketplace"), /*#__PURE__*/React.createElement("span", {
          style: {
            flex: 1
          }
        }), /*#__PURE__*/React.createElement(Button, {
          variant: "primary",
          size: "lg",
          onClick: onDone
        }, "Open My agents"))
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          padding: "8px 0 4px",
          textAlign: "center"
        }
      }, /*#__PURE__*/React.createElement("span", {
        className: "fl-card__glyph",
        style: {
          width: 44,
          height: 44,
          color: "var(--live)",
          borderColor: "var(--live)",
          background: "var(--live-tint)"
        }
      }, /*#__PURE__*/React.createElement(Icon, {
        name: "success",
        size: 22
      })), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--type-section-title)"
        }
      }, "Agent is now watching your position."), /*#__PURE__*/React.createElement("p", {
        style: {
          font: "var(--type-body-md)",
          color: "var(--text-muted)",
          maxWidth: "40ch"
        }
      }, agent.name, " is ", mode === "live" ? "live" : "running in paper mode", " with $", amount, " USDT delegated. You will see its first action in your run log.")), /*#__PURE__*/React.createElement("div", {
        style: {
          borderTop: "1px solid var(--line-1)"
        }
      }, /*#__PURE__*/React.createElement(PermissionItem, {
        kind: "info",
        note: "Revoking is a single on-chain transaction."
      }, "You can pause or revoke it at any time from My agents.")));
    }
    const footer = /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: () => step === 0 ? onClose() : setStep(step - 1)
    }, step === 0 ? "Cancel" : "Back"), /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1
      }
    }), /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      size: "lg",
      onClick: () => step === 2 ? setDone(true) : setStep(step + 1)
    }, step === 0 ? "Continue" : step === 1 ? "Grant and continue" : `Confirm and hire ${agent.name}`));
    return /*#__PURE__*/React.createElement(Modal, {
      sheet: sheet,
      onClose: onClose,
      footer: footer,
      header: /*#__PURE__*/React.createElement(StepIndicator, {
        steps: STEPS,
        current: step,
        compact: sheet
      })
    }, step === 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Input, {
      label: "Capital to delegate",
      mono: true,
      prefix: "$",
      suffix: "USDT",
      value: amount,
      onChange: e => setAmount(e.target.value.replace(/[^\d.]/g, "")),
      hint: "Held in your own smart account. You can withdraw at any time."
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-field__label"
    }, "Mode"), /*#__PURE__*/React.createElement(SegmentedToggle, {
      accent: true,
      value: mode,
      onChange: setMode,
      options: [{
        value: "paper",
        label: "Paper"
      }, {
        value: "live",
        label: "Live"
      }]
    }), /*#__PURE__*/React.createElement("span", {
      className: "fl-field__hint"
    }, mode === "paper" ? "Paper mode uses live prices and no real funds. Switch to live whenever you want." : "Live mode moves real funds inside the limits you set next."))), step === 1 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        marginBottom: 6
      }
    }, agent.name, " will be able to do exactly this, and nothing else:"), /*#__PURE__*/React.createElement(PermissionItem, null, "Spend up to ", /*#__PURE__*/React.createElement("b", null, cap, " USDT"), " per day from the $", amount, " you delegated."), /*#__PURE__*/React.createElement(PermissionItem, null, "Trade only ", /*#__PURE__*/React.createElement("b", null, agent.pair || "BNB / USDT"), " on ", agent.protocol, "."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Send funds to any wallet but yours."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Touch the rest of your wallet."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info",
      note: "Revoking is a single on-chain transaction."
    }, "You can revoke anytime."), /*#__PURE__*/React.createElement("div", {
      style: {
        paddingTop: 14
      }
    }, /*#__PURE__*/React.createElement(Checkbox, {
      checked: notify,
      onChange: setNotify
    }, "Email me if this agent pauses itself."))), step === 2 && /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: 14,
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-card__glyph",
      style: {
        color: cat.color,
        borderColor: cat.color,
        background: cat.tint
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: cat.icon,
      size: 17
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "fl-card__name"
    }, agent.name), /*#__PURE__*/React.createElement("div", {
      className: "fl-cat",
      style: {
        marginTop: 3
      }
    }, cat.label, " \xB7 ", agent.protocol))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10
      }
    }, [["Capital delegated", `$${amount} USDT`], ["Mode", mode === "live" ? "Live" : "Paper"], ["Daily spending limit", `${cap} USDT`], ["Fee", `${agent.price} ${agent.priceUnit}`], ["You keep control of", "Withdrawals and revoking"]].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
      key: k,
      style: {
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        font: "var(--type-body-md)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, k), /*#__PURE__*/React.createElement(Num, {
      value: v,
      tone: "flat",
      style: {
        color: "var(--ink-1)"
      }
    })))), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info",
      note: "One signature. No token approvals to unknown contracts."
    }, "Confirming grants a scoped session key, not wallet access.")));
  }
  Object.assign(window, {
    HireFlow
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/HireFlow.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/HiredAgentScreen.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const Num = p => {
    const C = NS().Num;
    return C ? React.createElement(C, p) : null;
  };
  const MetricTile = p => {
    const C = NS().MetricTile;
    return C ? React.createElement(C, p) : null;
  };
  const ActivityRow = p => {
    const C = NS().ActivityRow;
    return C ? React.createElement(C, p) : null;
  };
  const PermissionItem = p => {
    const C = NS().PermissionItem;
    return C ? React.createElement(C, p) : null;
  };
  const StatusBadge = p => {
    const C = NS().StatusBadge;
    return C ? React.createElement(C, p) : null;
  };
  const SegmentedToggle = p => {
    const C = NS().SegmentedToggle;
    return C ? React.createElement(C, p) : null;
  };
  const ChartFrame = p => {
    const C = NS().ChartFrame;
    return C ? React.createElement(C, p) : null;
  };
  const RUNS = [{
    title: "Repaid 240.00 USDT of the guarded account's debt",
    detail: "Health factor 1.18 → 1.62 · re-read on-chain",
    time: "09:41",
    txHash: "0x11be…7a2",
    tone: "warning"
  }, {
    title: "Repaid 90.00 USDT — partial",
    detail: "Health factor 1.19 → 1.38 · reserve capacity was 90.00 USDT",
    time: "06:20",
    txHash: "0x84c1…0d5",
    tone: "warning"
  }, {
    title: "Reserve armed",
    detail: "0.8000 BNB swapped and supplied to Venus (vUSDT)",
    time: "12 Jun",
    txHash: "0x36ac…91e",
    tone: "live"
  }, {
    title: "Agent hired",
    detail: "Guarding 0x7C4d…9fA1 on Venus Core",
    time: "12 Jun",
    txHash: "0x9a02…31c",
    tone: "default"
  }];
  const TRADING_RUNS = [{
    title: "TP1 filled on ASTER — sold half",
    detail: "+40.2% · stop moved to break-even",
    time: "18:46",
    txHash: "0x4b71…9de",
    tone: "live"
  }, {
    title: "Entered 0.005 BNB of ASTER",
    detail: "Confidence 84 · MC $42M · slot 2 of 3",
    time: "16:34",
    txHash: "0x8f2a…c41",
    tone: "live"
  }, {
    title: "Closed LIRA at the stop",
    detail: "-24.8% · held 1h 12m",
    time: "14:20",
    txHash: "0xc730…5aa",
    tone: "warning"
  }, {
    title: "Skipped 3 candidates",
    detail: "Under MC floor, low confidence, already held",
    time: "13:55",
    tone: "default"
  }, {
    title: "Agent hired",
    detail: "3,100 USDT placed under management",
    time: "12 Jun",
    txHash: "0x9a02…31c",
    tone: "default"
  }];
  const LP_RUNS = [{
    title: "Compounded 2.14 USD of fees into WBNB/USDT",
    detail: "Position value $62.98 · 61% through the band",
    time: "6h ago",
    txHash: "0x71cd…4a2",
    tone: "live"
  }, {
    title: "SOL/WBNB drifted out of range",
    detail: "Price rose above the upper bound · rebalance queued",
    time: "9h ago",
    txHash: "0x2f19…dd0",
    tone: "warning"
  }, {
    title: "Opened WBNB/USDT position",
    detail: "Range 598.40 – 648.10 · routed to highest fee tier",
    time: "2d ago",
    txHash: "0x36ac…91e",
    tone: "live"
  }, {
    title: "Rebalanced SOL/WBNB range",
    detail: "Both-ways mode · new band 214.20 – 236.60",
    time: "3d ago",
    txHash: "0x9b04…a13",
    tone: "default"
  }, {
    title: "Agent hired",
    detail: "3,100 USDT of collateral placed under watch",
    time: "12 Jun",
    txHash: "0x9a02…31c",
    tone: "default"
  }];
  const PRICE = [601.2, 602.4, 601.6, 603.1, 602.2, 603.8, 602.9, 604.4, 603.2, 602.1, 603.0, 601.4, 600.2, 599.1, 598.4, 599.6, 598.9, 600.1, 599.4, 600.8, 601.6, 600.9, 602.0, 601.3, 602.4, 601.8, 602.9, 602.2, 603.4, 602.7];
  const FILLS = [{
    i: 6,
    side: "buy"
  }, {
    i: 14,
    side: "buy"
  }, {
    i: 20,
    side: "sell"
  }, {
    i: 26,
    side: "sell"
  }];
  const FEED = [{
    side: "buy",
    size: "0.41 BNB",
    price: "598.40",
    pnl: "+$1.86",
    time: "4m ago",
    tx: "0x8f2a…c41"
  }, {
    side: "sell",
    size: "0.41 BNB",
    price: "602.10",
    pnl: "+$1.52",
    time: "38m ago",
    tx: "0x4d19…0b8"
  }, {
    side: "buy",
    size: "0.33 BNB",
    price: "599.05",
    pnl: "+$0.94",
    time: "1h 12m ago",
    tx: "0xc730…5aa"
  }, {
    side: "sell",
    size: "0.33 BNB",
    price: "603.60",
    pnl: "+$1.50",
    time: "2h 04m ago",
    tx: "0x11be…7a2"
  }];
  const TICKS = [3, 5, 4, 7, 6, 9, 8, 12, 10, 14, "bid", 18, 16, 22, "active", 20, 17, 15, "ask", 19, 13, 11, 9, 7, 8, 6, 5, 4, 3, 2];
  const TICK_STEP = 0.8625,
    TICK_ACTIVE_I = 14,
    TICK_ACTIVE_PRICE = 601.85;
  const tickPrice = i => TICK_ACTIVE_PRICE + (i - TICK_ACTIVE_I) * TICK_STEP;
  const POSITIONS = [{
    pair: "WBNB / USDT",
    id: "0x36696…1D0E",
    kind: "GRID ORDER",
    age: "0d 4h 12m",
    amount: "318.40",
    token: "USDT",
    price: "598.40",
    side: "bid",
    asset: "BID USDT",
    fill: 62,
    fees: "$0.74",
    pnl: "+$1.86"
  }, {
    pair: "WBNB / USDT",
    id: "0x47a90…84FF",
    kind: "GRID ORDER",
    age: "0d 4h 12m",
    amount: "0.5310",
    token: "WBNB",
    price: "604.10",
    side: "ask",
    asset: "ASK WBNB",
    fill: 41,
    fees: "$0.51",
    pnl: "+$0.92"
  }];
  const TICK_ASK = "var(--warn)",
    TICK_BID = "var(--cat-grid)";
  function Panel({
    title,
    right,
    children,
    pad = 0
  }) {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, title ? /*#__PURE__*/React.createElement("header", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, title), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, right)) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: pad
      }
    }, children));
  }
  function PoolPriceChart() {
    const w = 720,
      h = 190,
      min = Math.min(...PRICE) - 1.2,
      max = Math.max(...PRICE) + 1.2;
    const x = i => i / (PRICE.length - 1) * w;
    const y = v => h - (v - min) / (max - min) * h;
    const d = PRICE.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const bid = 598.40,
      ask = 604.10;
    return /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${w} ${h}`,
      preserveAspectRatio: "none",
      style: {
        width: "100%",
        height: 200,
        display: "block"
      }
    }, /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(ask),
      y2: y(ask),
      stroke: TICK_ASK,
      strokeWidth: "1",
      strokeDasharray: "4 4",
      opacity: "0.75"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(bid),
      y2: y(bid),
      stroke: TICK_BID,
      strokeWidth: "1",
      strokeDasharray: "4 4",
      opacity: "0.75"
    }), /*#__PURE__*/React.createElement("path", {
      d: d,
      fill: "none",
      stroke: "var(--live)",
      strokeWidth: "1.6",
      vectorEffect: "non-scaling-stroke"
    }), FILLS.map(f => /*#__PURE__*/React.createElement("circle", {
      key: f.i,
      cx: x(f.i),
      cy: y(PRICE[f.i]),
      r: "4",
      fill: f.side === "buy" ? TICK_BID : TICK_ASK,
      stroke: "var(--surface-card)",
      strokeWidth: "1.5"
    })));
  }
  function LiquidityTicks() {
    const [hover, setHover] = React.useState(null);
    const info = (t, i) => ({
      tick: 88420 + (i - TICK_ACTIVE_I) * 10,
      price: tickPrice(i).toFixed(6),
      liquidity: "$" + (8 + (typeof t === "string" ? 14 : t) * 1.3).toFixed(2) + "K",
      yours: t === "bid" ? "$318.40" : t === "ask" ? "$321.06" : "$0.00"
    });
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12,
        padding: 16,
        position: "relative"
      }
    }, hover !== null ? (() => {
      const d = info(TICKS[hover], hover);
      return /*#__PURE__*/React.createElement("div", {
        style: {
          position: "absolute",
          left: `calc(${(hover + 0.5) / TICKS.length * 100}% - 96px)`,
          top: -6,
          zIndex: 5,
          width: 192,
          padding: "10px 12px",
          background: "var(--surface-card)",
          border: "1px solid var(--brand)",
          borderRadius: "var(--radius-sm)",
          display: "grid",
          gap: 5,
          pointerEvents: "none",
          boxShadow: "var(--shadow-2, 0 8px 24px rgb(0 0 0 / 0.45))"
        }
      }, [["TICK", d.tick], ["PRICE", d.price], ["LIQUIDITY", d.liquidity], ["YOUR LIQUIDITY", d.yours]].map(([k, v]) => /*#__PURE__*/React.createElement("span", {
        key: k,
        style: {
          display: "flex",
          justifyContent: "space-between",
          gap: 12
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
          color: "var(--text-subtle)",
          letterSpacing: "0.05em"
        }
      }, k), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, v))));
    })() : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-end",
        gap: 3,
        height: 96
      },
      onMouseLeave: () => setHover(null)
    }, TICKS.map((t, i) => {
      const special = typeof t === "string";
      const height = special ? 96 : 26 + t * 4;
      const bg = t === "bid" ? TICK_BID : t === "ask" ? TICK_ASK : t === "active" ? "var(--ink-2)" : "var(--raised-3)";
      return /*#__PURE__*/React.createElement("div", {
        key: i,
        onMouseEnter: () => setHover(i),
        style: {
          flex: 1,
          display: "grid",
          gap: 6,
          justifyItems: "center",
          cursor: "crosshair"
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          width: "100%",
          height,
          background: bg,
          borderRadius: 2,
          outline: hover === i ? "1px solid var(--brand)" : "none",
          outlineOffset: 1
        }
      }), special ? /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
          color: "var(--text-subtle)",
          whiteSpace: "nowrap"
        }
      }, "$" + tickPrice(i).toFixed(2)) : null);
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 16,
        flexWrap: "wrap",
        paddingTop: 10,
        borderTop: "1px solid var(--line-1)",
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)",
        letterSpacing: "0.04em"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        background: TICK_ASK,
        borderRadius: 1
      }
    }), "ASKS \xB7 SELL WBNB"), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        background: TICK_BID,
        borderRadius: 1
      }
    }), "BIDS \xB7 BUY WBNB"), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        background: "var(--ink-2)",
        borderRadius: 1
      }
    }), "ACTIVE TICK"), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        display: "flex",
        gap: 18,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", null, "ACTIVE TICK 88420"), /*#__PURE__*/React.createElement("span", null, "TICK SPACING 10"), /*#__PURE__*/React.createElement("span", null, "QUOTES 598.40 \u2013 605.30 USDT"), /*#__PURE__*/React.createElement("span", null, "50% WBNB \xB7 50% USDT"), /*#__PURE__*/React.createElement("span", null, "2 LIVE ORDERS"))));
  }
  function GridDetail() {
    const [posTab, setPosTab] = React.useState("Open positions");
    const [showCharts, setShowCharts] = React.useState(false);
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: showCharts ? "secondary" : "ghost",
      size: "sm",
      onClick: () => setShowCharts(!showCharts),
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "grid-trading",
        size: 14
      })
    }, showCharts ? "Hide charts" : "Show charts")), showCharts ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,2fr) minmax(280px,1fr)",
        gap: 16,
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement(Panel, {
      title: "WBNB / USDT pool price",
      right: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        style: {
          display: "flex",
          alignItems: "center",
          gap: 6,
          font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
          color: "var(--text-subtle)",
          letterSpacing: "0.04em"
        }
      }, /*#__PURE__*/React.createElement("i", {
        style: {
          width: 8,
          height: 8,
          borderRadius: 999,
          background: TICK_BID
        }
      }), "BUY FILL"), /*#__PURE__*/React.createElement("span", {
        style: {
          display: "flex",
          alignItems: "center",
          gap: 6,
          font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
          color: "var(--text-subtle)",
          letterSpacing: "0.04em"
        }
      }, /*#__PURE__*/React.createElement("i", {
        style: {
          width: 8,
          height: 8,
          borderRadius: 999,
          background: TICK_ASK
        }
      }), "SELL FILL"), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, "$601.85"))
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "14px 16px 10px",
        display: "block"
      }
    }, /*#__PURE__*/React.createElement(PoolPriceChart, null), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginTop: 8,
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "11:20"), /*#__PURE__*/React.createElement("span", null, "14:00"), /*#__PURE__*/React.createElement("span", null, "16:35"), /*#__PURE__*/React.createElement("span", null, "19:22")))), /*#__PURE__*/React.createElement(Panel, {
      title: "Fill feed",
      right: /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
          color: "var(--text-subtle)"
        }
      }, "4 FILLS")
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid"
      }
    }, FEED.map((f, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        display: "grid",
        gridTemplateColumns: "1fr auto",
        gap: 4,
        padding: "11px 16px",
        borderBottom: i < FEED.length - 1 ? "1px solid var(--line-1)" : "none"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 7,
        height: 7,
        borderRadius: 999,
        background: f.side === "buy" ? TICK_BID : TICK_ASK
      }
    }), f.side === "buy" ? "Bought" : "Sold", " ", f.size), /*#__PURE__*/React.createElement(Num, {
      value: f.pnl,
      tone: "profit",
      size: "sm"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "@ ", f.price, " USDT \xB7 ", f.time), /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com",
      target: "_blank",
      rel: "noreferrer",
      style: {
        display: "flex",
        gap: 4,
        alignItems: "center",
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, f.tx, /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 11
    }))))))), /*#__PURE__*/React.createElement(Panel, {
      title: "Liquidity",
      right: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
          color: "var(--text-subtle)"
        }
      }, "WBNB / USDT \xB7 PANCAKESWAP V3"))
    }, /*#__PURE__*/React.createElement(LiquidityTicks, null))) : null, /*#__PURE__*/React.createElement(Panel, null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        borderBottom: "1px solid var(--line-1)",
        height: 28
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      style: {
        marginLeft: "auto"
      },
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "refresh",
        size: 14
      })
    }, "Refresh")), /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: "1.3fr 1fr 1.2fr 1fr 0.9fr 0.9fr auto"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Position"), /*#__PURE__*/React.createElement("span", null, "Age"), /*#__PURE__*/React.createElement("span", null, "Size"), /*#__PURE__*/React.createElement("span", null, "Side"), /*#__PURE__*/React.createElement("span", null, "Fees"), /*#__PURE__*/React.createElement("span", null, "Unrealised"), /*#__PURE__*/React.createElement("span", null, "Actions")), (posTab === "Open positions" ? POSITIONS : []).map(p => /*#__PURE__*/React.createElement("div", {
      key: p.id,
      className: "fl-row",
      style: {
        gridTemplateColumns: "1.3fr 1fr 1.2fr 1fr 0.9fr 0.9fr auto",
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, p.pair), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, p.id, " \xB7 ", p.kind)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-muted)"
      }
    }, p.age), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.amount, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, p.token)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "@ ", p.price, " USDT"), /*#__PURE__*/React.createElement("span", {
      style: {
        height: 4,
        borderRadius: 2,
        background: "var(--raised-3)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        display: "block",
        height: "100%",
        width: p.fill + "%",
        background: p.side === "bid" ? TICK_BID : TICK_ASK
      }
    }))), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--ink-1)",
        letterSpacing: "0.04em"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 7,
        height: 7,
        borderRadius: 999,
        background: p.side === "bid" ? TICK_BID : TICK_ASK
      }
    }), p.asset), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "Open order")), /*#__PURE__*/React.createElement(Num, {
      value: p.fees,
      tone: "flat",
      size: "sm"
    }), /*#__PURE__*/React.createElement(Num, {
      value: p.pnl,
      tone: "profit",
      size: "sm"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx")))), posTab === "Closed positions" ? /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 28,
        textAlign: "center",
        font: "var(--type-body-md)",
        color: "var(--text-subtle)"
      }
    }, "No closed positions yet.") : null));
  }
  const AGENT_PRESET_ID = {
    trading: "small",
    grid: "balanced",
    lp: "wide",
    health: "balanced"
  };

  /** Lending state is derived, never a stored label: breach / consecutive count / pending submission / hold. */
  const LENDING_STATE = {
    armed: {
      status: "live",
      label: "armed"
    },
    watching: {
      status: "live",
      label: "Watching"
    },
    confirming: {
      status: "warning",
      label: "Confirming breach"
    },
    repaying: {
      status: "warning",
      label: "Repaying"
    },
    held: {
      status: "warning",
      label: "Held"
    }
  };
  const LENDING_FIXTURE_STATE = "armed";
  function HiredAgentScreen({
    agent,
    go
  }) {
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
    const presetLabel = (presetList.find(p => p.id === presetId) || {}).label;
    const presetNote = presetList.length ? presetList.map(p => p.label).join(" · ") : undefined;
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: () => go("/my")
    }, "My agents"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 24,
        flexWrap: "wrap",
        margin: "16px 0 24px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-card__glyph",
      style: {
        width: 44,
        height: 44,
        color: cat.color,
        borderColor: cat.color,
        background: cat.tint
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: cat.icon,
      size: 22
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)"
      }
    }, isHealth ? "lending-agent-01-3" : agent.name), isHealth ? /*#__PURE__*/React.createElement(StatusBadge, _extends({
      pill: true
    }, LENDING_STATE[LENDING_FIXTURE_STATE])) : /*#__PURE__*/React.createElement(StatusBadge, {
      status: agent.status,
      pill: true,
      label: agent.status === "warning" ? "Handling risk event" : undefined
    })), isHealth ? /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com",
      target: "_blank",
      rel: "noreferrer",
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "ERC-8004 #340548") : null)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8
      }
    }, !isHealth ? /*#__PURE__*/React.createElement(Button, {
      variant: editing ? "primary" : "secondary",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "settings",
        size: 15
      }),
      onClick: canEdit ? () => setEditing(v => !v) : undefined
    }, editing ? "Editing" : "Edit") : null, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "pause",
        size: 15
      })
    }, "Pause"), isHealth ? /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "wallet",
        size: 15
      })
    }, "Retire reserve") : null, /*#__PURE__*/React.createElement(Button, {
      variant: "danger",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "revoke",
        size: 15
      })
    }, "Remove"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: presetLabel ? "repeat(5,1fr)" : "repeat(4,1fr)",
        gap: 16,
        marginBottom: 20
      }
    }, /*#__PURE__*/React.createElement(MetricTile, {
      label: isHealth ? "Reserve budget" : "Delegated",
      value: isHealth ? "0.02 BNB" : "$3,100",
      note: isHealth ? undefined : hasOverview ? undefined : "your smart account"
    }), presetLabel && !isHealth ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Execution model",
      value: presetLabel,
      note: presetNote
    }) : null, isHealth ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Debt repaid to date",
      value: "\u2014"
    }) : null, !isHealth && /*#__PURE__*/React.createElement(MetricTile, {
      label: "PnL since hire",
      value: agent.value || "+$0.00",
      tone: agent.value && agent.value.startsWith("+$0") ? "flat" : agent.value && agent.value.startsWith("-") ? "loss" : "profit",
      note: hasOverview ? undefined : "net of fees"
    }), isGrid ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "PNL by percent",
      value: "+0.38%",
      tone: "profit"
    }) : null, isTrading ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Win rate",
      value: "64%",
      note: "38 closed trades"
    }) : null, isLp ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Fees earned",
      value: "+$5.43",
      tone: "profit",
      note: "7d \xB7 net of gas"
    }) : null, !hasOverview ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Actions taken",
      value: "18",
      note: "4 defensive"
    }) : null, isGrid ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "HODL benchmark",
      value: "+1.42%",
      tone: "profit"
    }) : null, isTrading ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Open positions",
      value: "2 / 3",
      note: "1 slot free"
    }) : null, isLp ? isFinder ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Open positions",
      value: "0 / -"
    }) : /*#__PURE__*/React.createElement(MetricTile, {
      label: "Time in range",
      value: "86%",
      note: "last 7 days"
    }) : null, isHealth ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Health factor",
      value: "1.49",
      tone: "profit"
    }) : null, isHealth ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Repay capacity",
      value: "$14.59"
    }) : null, isHealth ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Repays made",
      value: "0"
    }) : null, !hasOverview ? /*#__PURE__*/React.createElement(MetricTile, {
      label: "Next check",
      value: "in 3m",
      note: "every 15 minutes"
    }) : null), canEdit && editing ? window.DeployAgentScreen ? /*#__PURE__*/React.createElement(window.DeployAgentScreen, {
      kind: agent.categoryId,
      embedded: true,
      initialPreset: presetId,
      onSave: () => setEditing(false),
      onCancel: () => setEditing(false)
    }) : null : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tab,
      onChange: setTab,
      options: isTrading ? ["Open Positions", "Closed Positions", "Run log"] : isHealth ? ["Overview", "Run log", "Permissions"] : hasOverview ? isFinder ? ["Overview", "Closed Positions", "Run log"] : ["Overview", "Run log"] : ["Run log", "Permissions", "Billing"]
    })), isGrid && tab === "Overview" && /*#__PURE__*/React.createElement(GridDetail, null), isLp && tab === "Overview" && (window.LpDetail ? /*#__PURE__*/React.createElement(window.LpDetail, null) : null), isHealth && tab === "Overview" && (window.LendingDetail ? /*#__PURE__*/React.createElement(window.LendingDetail, null) : null), isTrading && tab === "Open Positions" && (window.TradingDetail ? /*#__PURE__*/React.createElement(window.TradingDetail, null) : null), (isTrading || isFinder) && tab === "Closed Positions" && (window.TradingClosed ? /*#__PURE__*/React.createElement(window.TradingClosed, null) : null), tab === "Run log" && /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: hasOverview ? "minmax(0,1fr)" : "minmax(0,1.4fr) minmax(0,1fr)",
        gap: 16,
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        padding: "8px 20px 16px"
      }
    }, (isTrading ? TRADING_RUNS : isLp ? LP_RUNS : RUNS).map((r, i) => /*#__PURE__*/React.createElement(ActivityRow, _extends({
      key: i,
      timeline: true
    }, r, {
      href: "https://bscscan.com"
    })))), isHealth && window.LendingRescueLog ? /*#__PURE__*/React.createElement(window.LendingRescueLog, null) : null, hasOverview ? null : /*#__PURE__*/React.createElement(ChartFrame, {
      title: "Health factor",
      value: "1.62",
      height: 150,
      color: "var(--cat-health)",
      series: [1.51, 1.48, 1.44, 1.34, 1.28, 1.18, 1.42, 1.55, 1.62],
      axis: ["04:00", "09:41", "now"],
      stale: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Icon, {
        name: "clock",
        size: 13
      }), "Data as of 5 min ago \u2014 BscScan indexer is lagging.")
    })), tab === "Permissions" && /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        padding: 20,
        maxWidth: 620
      }
    }, /*#__PURE__*/React.createElement(PermissionItem, null, "Spend up to ", /*#__PURE__*/React.createElement("b", null, "500 USDT"), " and ", /*#__PURE__*/React.createElement("b", null, "0.30 BNB"), " per day out of the agent wallet. The USDT cap counts every approve \u2014 arming, repaying and retiring alike, so it is a daily USDT spend cap, not a repay cap."), /*#__PURE__*/React.createElement(PermissionItem, null, "Repay the guarded account's USDT and BNB debt on Venus, supply and redeem vUSDT, and swap between BNB and USDT through the PancakeSwap V3 router."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Borrow, enter markets, or make the agent wallet's supply collateral."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Touch your Venus position itself, or any asset outside the reserve."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info"
    }, "Nothing constrains where a spend goes beyond those two daily caps and the session expiry: a leaked session key could approve another spender on USDT or name another recipient on the router. Total exposure over the 7-day session is ", /*#__PURE__*/React.createElement("b", null, "3,500 USDT + 2.10 BNB"), "."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info",
      note: "Granted 12 Jun 2026 \xB7 expires 19 Jun 2026 \xB7 7-day maximum"
    }, "Session key 0x7a41\u2026c8e2"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 10,
        marginTop: 18
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "danger",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "key",
        size: 15
      })
    }, "Remove session key"), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 14
      })
    }, "View on BscScan"))), tab === "Billing" && /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        maxWidth: 620
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: "1fr auto auto"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Period"), /*#__PURE__*/React.createElement("span", null, "Fee"), /*#__PURE__*/React.createElement("span", null, "Status")), [["Jul 2026", "$8.00", "Paid", "0x51ac…9b2"], ["Jun 2026", "$8.00", "Paid", "0x2f80…7d1"], ["Aug 2026", "$8.00", "Due 12 Aug", null]].map(([p, f, s, tx]) => /*#__PURE__*/React.createElement("div", {
      key: p,
      className: "fl-row",
      style: {
        gridTemplateColumns: "1fr auto auto",
        cursor: "default"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-body-md)"
      }
    }, p), /*#__PURE__*/React.createElement(Num, {
      value: f,
      tone: "flat"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)",
        minWidth: 120,
        justifyContent: "flex-end"
      }
    }, s, tx && /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com",
      target: "_blank",
      rel: "noreferrer",
      style: {
        display: "flex",
        gap: 4,
        alignItems: "center"
      }
    }, tx, /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 12
    }))))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 16,
        borderTop: "1px solid var(--line-1)",
        font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "Fees are taken from your funding balance. Removing the agent stops billing at the end of the current period."))));
  }
  Object.assign(window, {
    HiredAgentScreen
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/HiredAgentScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/LendingDetail.jsx
try { (() => {
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const StatusBadge = p => {
    const C = NS().StatusBadge;
    return C ? React.createElement(C, p) : null;
  };
  const HEALTH = "var(--cat-health)";
  const mono = {
    font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
    color: "var(--text-subtle)",
    letterSpacing: "0.04em"
  };
  const label = {
    font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
    color: "var(--text-subtle)",
    letterSpacing: "0.06em",
    textTransform: "uppercase"
  };
  const val = {
    font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
    color: "var(--ink-1)"
  };
  const body = {
    font: "var(--weight-regular) var(--text-sm)/1.2 var(--font-sans)",
    color: "var(--text-muted)"
  };

  /** Nothing is invented: every unsourced cell renders a dash and says why. */
  function Dash({
    reason
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        justifyItems: "end"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "\u2014"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        textAlign: "right"
      }
    }, reason));
  }
  const HF = {
    now: 1.49,
    trigger: 1.40,
    target: 1.50,
    distance: "+49.1%"
  };
  const MARKETS = [{
    symbol: "BNB",
    vToken: "vBNB",
    supply: "0.02",
    borrow: "0",
    collateral: true,
    lt: "80%",
    pinned: false
  }, {
    symbol: "USDT",
    vToken: "vUSDT",
    supply: "0",
    borrow: "8.0004",
    collateral: true,
    lt: "80%",
    pinned: true
  }];
  const CONDITIONS = [];
  const RESCUES = [{
    time: "09:41",
    kind: "repay",
    market: "vUSDT",
    amount: "240.00 USDT",
    before: 1.18,
    after: 1.62,
    effect: "changed",
    note: "Reached your 1.50 target",
    tx: "0x11be…7a2"
  }, {
    time: "06:20",
    kind: "repay",
    market: "vUSDT",
    amount: "90.00 USDT",
    before: 1.19,
    after: 1.38,
    effect: "partial",
    note: "Partial — reserve capacity was 90.00 USDT",
    tx: "0x84c1…0d5"
  }, {
    time: "12 Jun",
    kind: "arm",
    market: null,
    amount: "0.8000 BNB supplied to Venus",
    before: null,
    after: null,
    effect: "armed",
    note: "Swapped to USDT and minted vUSDT",
    tx: "0x36ac…91e"
  }];
  const RULES = [["Max per repay", "7.99 USDT"], ["Cooldown", "300 s"], ["Gas reserved for", "6 repays"], ["Checks every", "30 s"], ["Reserve split", "20% BNB"]];
  function Panel({
    title,
    right,
    children,
    fill
  }) {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden",
        display: fill ? "flex" : "block",
        flexDirection: "column",
        height: fill ? "100%" : undefined
      }
    }, title ? /*#__PURE__*/React.createElement("header", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, title), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, right)) : null, children);
  }

  /** Current factor placed on its own thresholds — no time series, nothing beyond the snapshot. */
  function HealthScale() {
    const lo = 1.0,
      hi = 2.0;
    const at = v => (v - lo) / (hi - lo) * 100;
    const zones = [{
      from: 1.0,
      to: 1.20,
      color: "var(--loss)",
      op: 0.5,
      k: "risk",
      cap: "DANGER 1.00 – 1.20"
    }, {
      from: 1.20,
      to: HF.target,
      color: "var(--warn)",
      op: 0.5,
      k: "act",
      cap: "AGENT REPAYS 1.40"
    }, {
      from: HF.target,
      to: hi,
      color: "var(--profit)",
      op: 0.42,
      k: "safe",
      cap: "SAFE 1.50 AND UP"
    }];
    const ticks = [{
      k: "trigger",
      v: HF.trigger,
      color: "var(--warn)",
      cap: "TRIGGER 1.40"
    }, {
      k: "target",
      v: HF.target,
      color: "var(--profit)",
      cap: "TARGET 1.50"
    }, {
      k: "you",
      v: HF.now,
      color: "var(--ink-1)",
      cap: "YOU 1.49"
    }];
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "18px 20px 16px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        height: 16
      }
    }, [{
      v: 1.0,
      t: "<1",
      j: "flex-start"
    }, {
      v: 1.2,
      t: "1.2",
      j: "center"
    }, {
      v: 1.5,
      t: "1.5",
      j: "center"
    }, {
      v: 2.0,
      t: ">2",
      j: "flex-end"
    }].map(m => /*#__PURE__*/React.createElement("span", {
      key: m.t,
      style: {
        position: "absolute",
        left: at(m.v) + "%",
        top: 0,
        transform: m.j === "flex-start" ? "none" : m.j === "flex-end" ? "translateX(-100%)" : "translateX(-50%)",
        ...mono
      }
    }, m.t))), /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        display: "flex",
        height: 14,
        borderRadius: 3,
        overflow: "hidden"
      }
    }, zones.map(z => /*#__PURE__*/React.createElement("i", {
      key: z.k,
      style: {
        width: at(z.to) - at(z.from) + "%",
        background: z.color,
        opacity: z.op
      }
    })), ticks.map(t => /*#__PURE__*/React.createElement("i", {
      key: t.k,
      style: {
        position: "absolute",
        left: at(t.v) + "%",
        top: 0,
        bottom: 0,
        width: 2,
        marginLeft: -1,
        background: t.color
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexWrap: "wrap",
        gap: "8px 22px",
        marginTop: 10
      }
    }, ticks.map(t => /*#__PURE__*/React.createElement("span", {
      key: t.k,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 2,
        height: 12,
        background: t.color
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: t.color,
        letterSpacing: "0.03em"
      }
    }, t.cap)))), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-md)/1.6 var(--font-sans)",
        color: "var(--text-muted)",
        margin: "16px 0 0",
        textWrap: "pretty"
      }
    }, "Health factor is your collateral, discounted by each asset's liquidation threshold, divided by what you owe. At ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, "1.00"), " Venus can liquidate you. This guard repays your debt when the factor sits below ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, "1.40"), " for two finalized reads one worker interval apart, and stops once it is back at ", /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--ink-1)"
      }
    }, "1.50"), ". An account already liquidatable races bots and usually loses."));
  }
  function HealthPanel() {
    const facts = [["Net APY", "+2.41%", null, "Supply interest minus borrow cost, across your account and the agent reserve."], ["Daily earning", "<$0.01", null, "Net interest per day at today's rate. Under a cent shows as <$0.01."], ["Total supply", "$26.41", null, "All supply on Venus: your collateral plus the agent reserve."], ["Total borrowed", "$8.00", null, "All debt on Venus, pinned markets and not."]];
    const apyTone = facts[0][1].trim().startsWith("-") ? "var(--loss)" : "var(--profit)";
    return /*#__PURE__*/React.createElement(Panel, {
      fill: true,
      title: "Health factor",
      right: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-3xl)/1 var(--font-mono)",
          color: "var(--profit)"
        }
      }, "1.49"), /*#__PURE__*/React.createElement(StatusBadge, {
        pill: true,
        status: "live",
        label: "Above your trigger"
      }))
    }, /*#__PURE__*/React.createElement(HealthScale, null), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
        borderTop: "1px solid var(--line-1)",
        background: "var(--surface-sunken)",
        marginTop: "auto"
      }
    }, facts.map(([k, v, note, help], i) => /*#__PURE__*/React.createElement("span", {
      key: k,
      style: {
        display: "grid",
        gap: 9,
        alignContent: "start",
        justifyItems: "center",
        textAlign: "center",
        padding: "16px",
        borderRight: i < facts.length - 1 ? "1px solid var(--line-1)" : "none"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...label,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, k, help ? /*#__PURE__*/React.createElement("span", {
      title: help,
      style: {
        display: "inline-flex",
        color: "var(--text-subtle)",
        cursor: "help"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "info",
      size: 13
    })) : null), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-xl)/1.1 var(--font-mono)",
        color: k === "Net APY" ? apyTone : v === "—" ? "var(--text-subtle)" : "var(--ink-1)"
      }
    }, v), note ? /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0,
        lineHeight: 1.4
      }
    }, note) : null))));
  }
  function ReservePanel() {
    const rows = [["Supplied on Venus", "11.82 USDT", "vUSDT · earns while it waits"], ["Idle in the agent wallet", "0.12 USDT", "swap surplus, still reserve"], ["BNB tier", "0.003555 BNB", "relay gas, and BNB repays"]];
    return /*#__PURE__*/React.createElement(Panel, {
      fill: true,
      title: "Rescue reserve",
      right: /*#__PURE__*/React.createElement("span", {
        style: mono
      }, "0x3aef\u2026ebdc \xB7 YOURS\xA0\xA0 SESSION 6d 23h")
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "16px",
        display: "grid",
        gap: 14,
        alignContent: "start",
        height: "100%"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: label
    }, /*#__PURE__*/React.createElement("strong", null, "Reserve value")), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-3xl)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "$14.59"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0
      }
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: label
    }, "Coverage of the pinned debt"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "182.4%"), /*#__PURE__*/React.createElement("div", {
      style: {
        height: 6,
        borderRadius: 3,
        background: "var(--raised-3)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        display: "block",
        height: "100%",
        width: "100%",
        background: HEALTH
      }
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0
      }
    }, "$14.59 reserve against $8.00 of pinned debt")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 11,
        paddingTop: 12,
        borderTop: "1px solid var(--line-1)"
      }
    }, rows.map(([k, v, note]) => /*#__PURE__*/React.createElement("span", {
      key: k,
      style: {
        display: "grid",
        gridTemplateColumns: "1fr auto",
        gap: 3
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: body
    }, k), /*#__PURE__*/React.createElement("span", {
      style: val
    }, v), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        gridColumn: "1 / -1"
      }
    }, note))), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gridTemplateColumns: "1fr auto",
        gap: 3,
        paddingTop: 11,
        borderTop: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: body
    }, "Daily USDT spend cap"), /*#__PURE__*/React.createElement("span", {
      style: val
    }, "30.54 USDT")))));
  }
  const COLS = "minmax(140px,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,0.7fr) minmax(0,0.8fr) 140px";
  function PositionPanel() {
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Guarded account position",
      right: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        style: mono
      }, "0xD7E0\u2026a966"), /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        iconRight: /*#__PURE__*/React.createElement(Icon, {
          name: "external",
          size: 13
        })
      }, "BscScan"))
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: COLS
      }
    }, /*#__PURE__*/React.createElement("span", null, "Market"), /*#__PURE__*/React.createElement("span", null, "Supplied"), /*#__PURE__*/React.createElement("span", null, "Borrowed"), /*#__PURE__*/React.createElement("span", null, "Collateral"), /*#__PURE__*/React.createElement("span", null, "Liq. threshold"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Guard can repay")), MARKETS.map(m => /*#__PURE__*/React.createElement("div", {
      key: m.vToken,
      className: "fl-row",
      style: {
        gridTemplateColumns: COLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, m.symbol), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, m.vToken)), /*#__PURE__*/React.createElement("span", {
      style: val
    }, m.supply), /*#__PURE__*/React.createElement("span", {
      style: val
    }, m.borrow), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, m.collateral ? "YES" : "NO"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, m.lt), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(StatusBadge, {
      pill: true,
      status: m.pinned ? "live" : "warning",
      label: m.pinned ? "Pinned" : "Not pinned"
    })))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 20,
        flexWrap: "wrap",
        padding: "12px 16px",
        borderTop: "1px solid var(--line-1)",
        background: "var(--surface-sunken)",
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "1 PINNED MARKET"), /*#__PURE__*/React.createElement("span", null, "DEBT IN AN UNPINNED MARKET IS OUTSIDE THIS GUARD BUT STILL COUNTS AGAINST YOUR HEALTH FACTOR"), /*#__PURE__*/React.createElement("span", null, "USDT DECIMALS 18")));
  }
  const RCOLS = "88px minmax(0,1.5fr) minmax(0,0.9fr) minmax(0,1.6fr) 110px";
  function RescuePanel() {
    const tone = e => e === "partial" ? "var(--warn)" : e === "armed" ? "var(--text-subtle)" : "var(--profit)";
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Repay history",
      right: /*#__PURE__*/React.createElement("span", {
        style: mono
      }, "2 REPAYS \xB7 LAST 09:41 \xB7 EFFECT RE-READ ON-CHAIN")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: RCOLS
      }
    }, /*#__PURE__*/React.createElement("span", null, "Time"), /*#__PURE__*/React.createElement("span", null, "Action"), /*#__PURE__*/React.createElement("span", null, "Health factor"), /*#__PURE__*/React.createElement("span", null, "Result"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Proof")), RESCUES.map(r => /*#__PURE__*/React.createElement("div", {
      key: r.tx,
      className: "fl-row",
      style: {
        gridTemplateColumns: RCOLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: mono
    }, r.time), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, r.kind === "arm" ? "Reserve armed" : "Repaid " + r.amount), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, r.kind === "arm" ? r.amount : r.market + " · repayBorrowBehalf")), r.before ? /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        ...val
      }
    }, r.before.toFixed(2), /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 13,
      style: {
        color: "var(--text-subtle)"
      }
    }), r.after.toFixed(2)) : /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...val,
        color: "var(--text-subtle)"
      }
    }, "\u2014"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, "no repay in this row")), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        font: "var(--weight-regular) var(--text-sm)/1.35 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 7,
        height: 7,
        borderRadius: 999,
        flex: "0 0 auto",
        background: tone(r.effect)
      }
    }), r.note), /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com",
      target: "_blank",
      rel: "noreferrer",
      style: {
        ...mono,
        justifySelf: "end",
        display: "flex",
        gap: 5,
        alignItems: "center"
      }
    }, r.tx, /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 11
    })))));
  }
  function RulesStrip() {
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Guard rules"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))"
      }
    }, RULES.map(([k, v], i) => /*#__PURE__*/React.createElement("span", {
      key: k,
      style: {
        display: "grid",
        gap: 7,
        padding: "14px 16px",
        borderRight: i < RULES.length - 1 ? "1px solid var(--line-1)" : "none"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: label
    }, k), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, v)))));
  }

  /** Rendered only when the view reports conditions; this fixture reports none. */
  function Conditions({
    items = []
  }) {
    if (!items.length) return null;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
        gap: 12
      }
    }, items.map(c => /*#__PURE__*/React.createElement("div", {
      key: c.code,
      style: {
        gridColumn: "1 / -1",
        display: "flex",
        gap: 10,
        padding: "12px 14px",
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--line-1)",
        background: "var(--surface-card)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: c.tone === "warn" ? "var(--warn)" : "var(--text-subtle)",
        flex: "0 0 auto",
        marginTop: 1
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: c.tone === "warn" ? "warning" : "info",
      size: 16
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, c.code), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.45 var(--font-sans)",
        color: "var(--text-muted)",
        textWrap: "pretty"
      }
    }, c.body), c.detail ? /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0,
        lineHeight: 1.4
      }
    }, c.detail) : null))));
  }
  function LendingDetail({
    conditions = CONDITIONS
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(Conditions, {
      items: conditions
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "minmax(0,1.9fr) minmax(300px,1fr)",
        gap: 16,
        alignItems: "stretch"
      }
    }, /*#__PURE__*/React.createElement(HealthPanel, null), /*#__PURE__*/React.createElement(ReservePanel, null)), /*#__PURE__*/React.createElement(PositionPanel, null), /*#__PURE__*/React.createElement(RulesStrip, null));
  }
  Object.assign(window, {
    LendingDetail,
    LendingRescueLog: RescuePanel
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/LendingDetail.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/LendingExplainer.jsx
try { (() => {
(function () {
  const SCENES = [{
    t: 0,
    title: "It watches your health factor, not your positions",
    body: "Health factor is collateral vs. debt on Venus. Above 1.0 you're safe; at 1.0 you're liquidated."
  }, {
    t: 1600,
    title: "The market moves, your factor drifts down",
    body: "No action yet — a dip alone isn't the trigger."
  }, {
    t: 3300,
    title: "It crosses your trigger line",
    body: "You set this line above the danger zone, e.g. 1.15, so there's room to act before it's too late."
  }, {
    t: 4900,
    title: "It repays your largest debt first",
    body: "Using only the wallet balance you hold for this, never new borrowing, never your other assets."
  }, {
    t: 6400,
    title: "It re-reads the real result on-chain",
    body: "Not an estimate — the actual health factor after the repay lands, confirmed before it stops."
  }, {
    t: 8200,
    title: "Back above your target, then it waits again",
    body: "Recovered past your target factor. Every repay is logged, and it does this again next time you drift."
  }];
  const TOTAL = 10000;
  const DRIFT_AT = 1600,
    TRIGGER_AT = 3300,
    REPAY_AT = 4900,
    CONFIRM_AT = 6400,
    DONE_AT = 8200;
  const X0 = 84,
    X1 = 560,
    VW = 700,
    VH = 292;
  const yTop = 40,
    yBot = 232;
  const HF_MAX = 2.2,
    HF_MIN = 0.9;
  const yOf = hf => yTop + (HF_MAX - hf) / (HF_MAX - HF_MIN) * (yBot - yTop);
  const TRIGGER = 1.15,
    TARGET = 1.55,
    START = 1.9,
    LOW = 1.08,
    RECOVERED = 1.62;
  const N = 170;
  const LOSS = "var(--loss)",
    LP = "var(--cat-lp)";
  function LendingExplainer({
    protocol = "Venus"
  }) {
    const [e, setE] = React.useState(0);
    const [playing, setPlaying] = React.useState(true);
    const [pts, setPts] = React.useState(() => new Array(N).fill(yOf(START)));
    const st = React.useRef({
      e: 0,
      cur: yOf(START),
      last: 0,
      playing: true
    });
    st.current.playing = playing;
    React.useEffect(() => {
      let raf;
      const loop = ts => {
        const s = st.current;
        const dt = s.last ? Math.min(64, ts - s.last) : 16;
        s.last = ts;
        if (s.playing) {
          const prev = s.e;
          s.e = (s.e + dt) % TOTAL;
          if (s.e < prev) s.cur = yOf(START);
        }
        const ev = s.e;
        let target = START;
        if (ev >= DRIFT_AT && ev < REPAY_AT) target = LOW + (START - LOW) * Math.max(0, 1 - (ev - DRIFT_AT) / (REPAY_AT - DRIFT_AT));else if (ev >= REPAY_AT && ev < CONFIRM_AT) target = LOW + (RECOVERED - LOW) * ((ev - REPAY_AT) / (CONFIRM_AT - REPAY_AT));else if (ev >= CONFIRM_AT) target = RECOVERED;
        s.cur += (yOf(target) - s.cur) * 0.14;
        setPts(prev => {
          const nx = prev.slice(1);
          nx.push(s.cur);
          return nx;
        });
        setE(ev);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    }, []);
    const sceneIdx = SCENES.reduce((acc, s, i) => e >= s.t ? i : acc, 0);
    const scene = SCENES[sceneIdx];
    const jump = i => {
      const t = SCENES[i].t + 1;
      st.current.e = t;
      setE(t);
    };
    const path = pts.map((py, i) => `${(X0 + i * (X1 - X0) / (N - 1)).toFixed(1)},${py.toFixed(1)}`).join(" ");
    const headY = pts[pts.length - 1];
    const danger = e >= TRIGGER_AT && e < CONFIRM_AT;
    const repaying = e >= REPAY_AT && e < CONFIRM_AT;
    const hfNow = e >= CONFIRM_AT ? RECOVERED : e >= REPAY_AT ? LOW + (RECOVERED - LOW) * ((e - REPAY_AT) / (CONFIRM_AT - REPAY_AT)) : e >= DRIFT_AT ? LOW + (START - LOW) * Math.max(0, 1 - (e - DRIFT_AT) / (REPAY_AT - DRIFT_AT)) : START;
    const FILLS = [{
      t: TRIGGER_AT + 300,
      tone: "warn",
      text: "HF 1.14 crossed trigger 1.15",
      sub: "repay queued"
    }, {
      t: REPAY_AT + 300,
      tone: "lp",
      text: "Repaid 42 USDT of vUSDT debt",
      sub: "largest debt market \u00b7 wallet balance only"
    }, {
      t: CONFIRM_AT + 300,
      tone: "ok",
      text: "HF confirmed 1.62 on-chain",
      sub: "0x91c4\u2026a02 \u00b7 journaled"
    }];
    const pulse = FILLS.find(f => e >= f.t && e < f.t + 650);
    const feed = FILLS.filter(f => e >= f.t);
    const tint = t => t === "warn" ? "var(--warn-tint)" : t === "ok" ? "var(--live-tint)" : "var(--cat-lp-tint)";
    const tone = t => t === "warn" ? "var(--warn)" : t === "ok" ? "var(--profit)" : LP;
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 20px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, "How this agent works"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, protocol, " lending"), /*#__PURE__*/React.createElement("button", {
      onClick: () => setPlaying(p => !p),
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-muted)",
        background: "none",
        border: "1px solid var(--line-2)",
        borderRadius: 999,
        padding: "3px 10px",
        cursor: "pointer"
      }
    }, playing ? "Pause" : "Play"))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "8px 12px 0"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${VW} ${VH}`,
      style: {
        display: "block",
        width: "100%",
        height: "auto"
      }
    }, /*#__PURE__*/React.createElement("rect", {
      x: X0,
      y: yOf(1.0),
      width: X1 - X0,
      height: yBot - yOf(1.0),
      fill: "var(--loss)",
      opacity: "0.08"
    }), /*#__PURE__*/React.createElement("text", {
      x: X0,
      y: yBot + 16,
      style: {
        font: "var(--type-mono-xs)",
        fill: LOSS
      }
    }, "LIQUIDATION AT 1.00"), /*#__PURE__*/React.createElement("line", {
      x1: X0,
      y1: yOf(TRIGGER),
      x2: X1,
      y2: yOf(TRIGGER),
      stroke: danger ? LOSS : "var(--ink-2)",
      strokeWidth: "1.5",
      strokeDasharray: "4 4",
      style: {
        transition: "stroke .3s ease"
      }
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 + 10,
      y: yOf(TRIGGER) + 4,
      style: {
        font: "var(--type-mono-xs)",
        fill: danger ? LOSS : "var(--text-subtle)"
      }
    }, "TRIGGER 1.15"), /*#__PURE__*/React.createElement("line", {
      x1: X0,
      y1: yOf(TARGET),
      x2: X1,
      y2: yOf(TARGET),
      stroke: LP,
      strokeWidth: "1.5",
      strokeDasharray: "4 4",
      opacity: "0.7"
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 + 10,
      y: yOf(TARGET) + 4,
      style: {
        font: "var(--type-mono-xs)",
        fill: LP
      }
    }, "TARGET 1.55"), /*#__PURE__*/React.createElement("polyline", {
      points: path,
      fill: "none",
      stroke: danger ? LOSS : "var(--brand)",
      strokeWidth: "1.8",
      strokeLinejoin: "round",
      style: {
        transition: "stroke .3s ease"
      }
    }), pulse && /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: 10 + (e - pulse.t) / 650 * 28,
      fill: "none",
      stroke: tone(pulse.tone),
      strokeWidth: "1.5",
      opacity: 1 - (e - pulse.t) / 650
    }), /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: "4.5",
      fill: danger ? LOSS : "var(--brand)"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: "11",
      fill: "none",
      stroke: "var(--brand-line)"
    }), /*#__PURE__*/React.createElement("text", {
      x: X0,
      y: 24,
      style: {
        font: "var(--type-mono-xs)",
        fill: danger ? LOSS : "var(--profit)"
      }
    }, "HF ", hfNow.toFixed(2), repaying ? " \u00b7 REPAYING" : danger ? " \u00b7 BELOW TRIGGER" : ""))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        padding: "4px 20px 0",
        flexWrap: "wrap"
      }
    }, feed.map(f => /*#__PURE__*/React.createElement("span", {
      key: f.t,
      style: {
        display: "inline-flex",
        gap: 8,
        alignItems: "baseline",
        font: "var(--type-mono-xs)",
        padding: "5px 10px",
        borderRadius: "var(--radius-sm)",
        border: `1px solid ${tint(f.tone)}`,
        background: tint(f.tone),
        color: "var(--ink-1)"
      }
    }, f.text, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, f.sub)))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 20,
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "STEP ", sceneIdx + 1, " / ", SCENES.length), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, scene.title), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "70ch",
        textWrap: "pretty"
      }
    }, scene.body)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${SCENES.length},1fr)`,
        gap: 6,
        padding: "0 20px 20px"
      }
    }, SCENES.map((s, i) => /*#__PURE__*/React.createElement("button", {
      key: s.t,
      onClick: () => jump(i),
      title: s.title,
      style: {
        height: 3,
        borderRadius: 999,
        border: "none",
        padding: 0,
        cursor: "pointer",
        background: i === sceneIdx ? "var(--brand)" : "var(--line-2)",
        transition: "background .3s ease"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "1px solid var(--line-1)",
        padding: "14px 20px",
        display: "flex",
        gap: 24,
        flexWrap: "wrap",
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "TRIGGER HF 1.15"), /*#__PURE__*/React.createElement("span", null, "TARGET HF 1.55"), /*#__PURE__*/React.createElement("span", null, "REPAYS FROM WALLET BALANCE ONLY")));
  }
  Object.assign(window, {
    LendingExplainer
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/LendingExplainer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/ListAgentScreen.jsx
try { (() => {
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Input = p => {
    const C = NS().Input;
    return C ? React.createElement(C, p) : null;
  };
  const Select = p => {
    const C = NS().Select;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const PermissionItem = p => {
    const C = NS().PermissionItem;
    return C ? React.createElement(C, p) : null;
  };
  const Toast = p => {
    const C = NS().Toast;
    return C ? React.createElement(C, p) : null;
  };
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  function ListAgentScreen({
    go
  }) {
    const [sent, setSent] = React.useState(false);
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell",
      style: {
        maxWidth: 720
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 8,
        marginBottom: 28
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)"
      }
    }, "List your agent"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "58ch"
      }
    }, "Already registered under ERC-8004? Give us the id and an endpoint and your agent appears in the catalogue as a Registry listing. Verification comes later, after an audit.")), /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        padding: 24,
        display: "grid",
        gap: 20
      }
    }, /*#__PURE__*/React.createElement(Input, {
      label: "Agent name",
      placeholder: "Range Pilot",
      hint: "Shown on the card. Keep it under 20 characters."
    }), /*#__PURE__*/React.createElement(Input, {
      label: "ERC-8004 agent id",
      mono: true,
      placeholder: "8004:56:0x\u2026",
      hint: "We read your owner address and registration date from the registry."
    }), /*#__PURE__*/React.createElement(Input, {
      label: "Endpoint",
      mono: true,
      placeholder: "https://agent.example.com/act",
      hint: "Must answer a signed health check within 2 seconds."
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 20
      }
    }, /*#__PURE__*/React.createElement(Select, {
      label: "Category",
      options: (NS().CATEGORY_LIST || []).map(c => ({
        value: c.id,
        label: c.label
      })),
      hint: "Sets the headline metric on your card."
    }), /*#__PURE__*/React.createElement(Input, {
      label: "Pricing",
      placeholder: "0.8% performance fee",
      hint: "Flat monthly or a share of profit."
    })), /*#__PURE__*/React.createElement(Input, {
      label: "One-line tagline",
      placeholder: "Moves your liquidity back into range when the price drifts.",
      hint: "Plain language. No tickers, no acronyms."
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "1px solid var(--line-1)",
        paddingTop: 6
      }
    }, /*#__PURE__*/React.createElement(PermissionItem, null, "Your agent gets a scoped session key per user, never wallet access."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "deny"
    }, "Registry listings cannot request withdrawal permissions."), /*#__PURE__*/React.createElement(PermissionItem, {
      kind: "info",
      note: "Usually within 2 business days."
    }, "We run a paper-mode trial before your card goes live.")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 10,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      size: "lg",
      onClick: () => setSent(true)
    }, "Submit for review"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: () => go("/")
    }, "Cancel"))), sent && /*#__PURE__*/React.createElement("div", {
      style: {
        position: "fixed",
        right: 24,
        bottom: 24,
        zIndex: 70
      }
    }, /*#__PURE__*/React.createElement(Toast, {
      title: "Submitted for review.",
      detail: "We will email you when the paper-mode trial starts.",
      action: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        iconRight: /*#__PURE__*/React.createElement(Icon, {
          name: "external",
          size: 13
        })
      }, "Registry"),
      onClose: () => setSent(false)
    })));
  }
  Object.assign(window, {
    ListAgentScreen
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/ListAgentScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/LpDetail.jsx
try { (() => {
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const Num = p => {
    const C = NS().Num;
    return C ? React.createElement(C, p) : null;
  };
  const StatusBadge = p => {
    const C = NS().StatusBadge;
    return C ? React.createElement(C, p) : null;
  };
  const LP_COLOR = "var(--cat-lp)";
  const mono = {
    font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
    color: "var(--text-subtle)",
    letterSpacing: "0.04em"
  };
  const POSITIONS = [{
    pair: "WBNB / USDT",
    id: "0x36696…1D0E",
    fee: "V3 · 0.05%",
    age: "2d 4h 10m",
    deposited: "0.0512 WBNB / 30.84 USDT",
    split: "50% / 50%",
    value: "$62.98",
    feesEarned: "+$4.82",
    il: "-$0.34",
    apr: "38.2%",
    min: 598.40,
    max: 648.10,
    current: 612.85,
    inRange: true,
    curve: [601, 603, 605, 604, 607, 609, 608, 611, 610, 613, 612, 615, 614, 617, 616, 613, 611, 613, 612, 611, 613, 612, 613],
    events: ["AUTO-COMPOUND 6H AGO", "REBALANCE MODE: BOTH WAYS", "61% THROUGH BAND"]
  }, {
    pair: "SOL / WBNB",
    id: "0xA2F4…31BD",
    fee: "V3 · 0.05%",
    age: "0d 9h 40m",
    deposited: "1.80 SOL / 0.031 WBNB",
    split: "65% / 35%",
    value: "$19.40",
    feesEarned: "+$0.61",
    il: "-$0.88",
    apr: "22.4%",
    min: 214.20,
    max: 236.60,
    current: 241.10,
    inRange: false,
    curve: [218, 220, 222, 225, 228, 231, 233, 236, 238, 240, 239, 241, 240, 242, 241, 243, 242, 244, 243, 244, 243, 244, 241],
    events: ["OUT OF RANGE · ABOVE BAND", "REBALANCE PENDING NEXT CHECK", "NOT EARNING FEES"]
  }];
  function RangeChart({
    p
  }) {
    const w = 720,
      h = 150;
    const pad = (p.max - p.min) * 0.4;
    const min = Math.min(p.min - pad, ...p.curve);
    const max = Math.max(p.max + pad, ...p.curve);
    const x = i => i / (p.curve.length - 1) * w;
    const y = v => h - (v - min) / (max - min) * h;
    const d = p.curve.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const live = p.inRange ? "var(--live)" : "var(--warn)";
    return /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${w} ${h}`,
      preserveAspectRatio: "none",
      style: {
        width: "100%",
        height: 160,
        display: "block"
      }
    }, /*#__PURE__*/React.createElement("rect", {
      x: "0",
      y: y(p.max),
      width: w,
      height: y(p.min) - y(p.max),
      fill: LP_COLOR,
      opacity: "0.14"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(p.max),
      y2: y(p.max),
      stroke: LP_COLOR,
      strokeWidth: "1",
      strokeDasharray: "4 4",
      opacity: "0.7"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(p.min),
      y2: y(p.min),
      stroke: LP_COLOR,
      strokeWidth: "1",
      strokeDasharray: "4 4",
      opacity: "0.7"
    }), /*#__PURE__*/React.createElement("path", {
      d: d,
      fill: "none",
      stroke: live,
      strokeWidth: "1.6",
      vectorEffect: "non-scaling-stroke"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: x(p.curve.length - 1),
      cy: y(p.curve[p.curve.length - 1]),
      r: "4",
      fill: live,
      stroke: "var(--surface-card)",
      strokeWidth: "1.5"
    }));
  }
  const fmtPrice = v => v >= 100 ? v.toFixed(2) : v >= 1 ? v.toFixed(4) : v.toPrecision(4);
  function ChartRow({
    p
  }) {
    const [inv, setInv] = React.useState(false);
    const [base, quote] = p.pair.split(" / ");
    const d = inv ? {
      ...p,
      min: 1 / p.max,
      max: 1 / p.min,
      current: 1 / p.current,
      curve: p.curve.map(v => 1 / v)
    } : p;
    const unit = inv ? `${base} per ${quote}` : `${quote} per ${base}`;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "16px 20px 18px",
        borderBottom: "1px solid var(--line-1)",
        background: "var(--surface-sunken)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14,
        marginBottom: 10
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, inv ? `${quote} / ${base}` : p.pair, " position range"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      onClick: () => setInv(!inv),
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "refresh",
        size: 13
      })
    }, unit), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 2,
        background: LP_COLOR,
        opacity: 0.5
      }
    }), "RANGE BAND"), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: p.inRange ? "var(--profit)" : "var(--warn)"
      }
    }, p.inRange ? "IN RANGE" : "OUT OF RANGE")), /*#__PURE__*/React.createElement(RangeChart, {
      p: d
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginTop: 8,
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "MIN ", fmtPrice(d.min)), /*#__PURE__*/React.createElement("span", null, "CURRENT ", fmtPrice(d.current)), /*#__PURE__*/React.createElement("span", null, "MAX ", fmtPrice(d.max))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 18,
        flexWrap: "wrap",
        marginTop: 12,
        paddingTop: 10,
        borderTop: "1px solid var(--line-1)",
        ...mono
      }
    }, p.events.map(f => /*#__PURE__*/React.createElement("span", {
      key: f
    }, f))));
  }
  const COLS = "minmax(215px,1.15fr) minmax(0,0.95fr) minmax(220px,1.7fr) minmax(0,0.6fr) minmax(0,0.8fr) 64px 130px";
  function LpDetail() {
    const [open, setOpen] = React.useState(null);
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        borderBottom: "1px solid var(--line-1)",
        height: 28
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      style: {
        marginLeft: "auto"
      },
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "refresh",
        size: 14
      })
    }, "Refresh")), /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: COLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Position"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "center",
        textAlign: "center"
      }
    }, "Value"), /*#__PURE__*/React.createElement("span", null, "Deposited"), /*#__PURE__*/React.createElement("span", null, "APR"), /*#__PURE__*/React.createElement("span", null, "Fees earned"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "center",
        textAlign: "center"
      }
    }, "Range"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end",
        textAlign: "right"
      }
    }, "Actions")), POSITIONS.map(p => /*#__PURE__*/React.createElement(React.Fragment, {
      key: p.id
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row",
      style: {
        gridTemplateColumns: COLS,
        cursor: "default",
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)",
        whiteSpace: "nowrap"
      }
    }, p.pair), /*#__PURE__*/React.createElement(StatusBadge, {
      pill: true,
      status: p.inRange ? "live" : "warning",
      label: p.inRange ? "In range" : "Out of range",
      style: p.inRange ? undefined : {
        color: "#EC0E0E",
        "--warn": "#FD1212"
      }
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        whiteSpace: "nowrap"
      }
    }, p.id, " \xB7 ", p.fee)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)",
        fontSize: 14,
        textAlign: "center",
        justifySelf: "center"
      }
    }, p.value), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)",
        whiteSpace: "nowrap"
      }
    }, p.deposited), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, p.split)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)",
        fontSize: 14
      }
    }, p.apr), /*#__PURE__*/React.createElement(Num, {
      value: p.feesEarned,
      tone: "profit",
      size: "sm"
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => setOpen(open === p.id ? null : p.id),
      "aria-label": "Range for " + p.pair,
      "aria-pressed": open === p.id,
      style: {
        display: "grid",
        placeItems: "center",
        justifySelf: "center",
        width: 32,
        height: 32,
        padding: 0,
        borderRadius: "var(--radius-sm)",
        cursor: "pointer",
        background: open === p.id ? "var(--raised-3)" : "transparent",
        border: "1px solid " + (open === p.id ? "var(--line-3)" : "transparent"),
        color: open === p.id ? "var(--ink-1)" : "var(--text-muted)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "lp-rebalance",
      size: 20
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        gap: 8,
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm"
    }, "Withdraw"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx"))), open === p.id ? /*#__PURE__*/React.createElement(ChartRow, {
      p: p
    }) : null)));
  }
  Object.assign(window, {
    LpDetail
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/LpDetail.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/MarketplaceScreen.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const AgentCard = p => {
    const C = NS().AgentCard;
    return C ? React.createElement(C, p) : null;
  };
  const FilterChip = p => {
    const C = NS().FilterChip;
    return C ? React.createElement(C, p) : null;
  };
  const Select = p => {
    const C = NS().Select;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const SkeletonCard = p => {
    const C = NS().SkeletonCard;
    return C ? React.createElement(C, p) : null;
  };
  const EmptyState = p => {
    const C = NS().EmptyState;
    return C ? React.createElement(C, p) : null;
  };
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  function MarketplaceScreen({
    go,
    onHire
  }) {
    const [filter, setFilter] = React.useState("all");
    const [loading, setLoading] = React.useState(false);
    const [sort, setSort] = React.useState(window.SORTS[0]);
    const list = filter === "all" ? window.AGENTS : window.AGENTS.filter(a => a.categoryId === filter);
    const count = id => window.AGENTS.filter(a => a.categoryId === id).length;
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, window.DeployAgentSection ? /*#__PURE__*/React.createElement(window.DeployAgentSection, {
      go: go
    }) : null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 24,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)"
      }
    }, "Hire an agent"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "56ch"
      }
    }, "Autonomous agents that work your DeFi positions on BNB Chain."))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap",
        margin: "24px 0 20px"
      }
    }, /*#__PURE__*/React.createElement(FilterChip, {
      active: filter === "all",
      count: window.AGENTS.length,
      onClick: () => setFilter("all")
    }), (NS().CATEGORY_LIST || []).map(c => /*#__PURE__*/React.createElement(FilterChip, {
      key: c.id,
      categoryId: c.id,
      count: count(c.id),
      active: filter === c.id,
      onClick: () => setFilter(c.id)
    }))), loading ? /*#__PURE__*/React.createElement("div", {
      className: "fl-grid"
    }, [0, 1, 2, 3, 4, 5].map(i => /*#__PURE__*/React.createElement(SkeletonCard, {
      key: i
    }))) : list.length ? /*#__PURE__*/React.createElement("div", {
      className: "fl-grid"
    }, list.map(a => /*#__PURE__*/React.createElement(AgentCard, _extends({
      key: a.id
    }, a, {
      onOpen: () => go(`/agent/${a.id}`),
      onHire: () => onHire(a),
      style: {
        cursor: "pointer"
      },
      onClick: e => {
        if (!e.target.closest("button")) go(`/agent/${a.id}`);
      }
    })))) : /*#__PURE__*/React.createElement(EmptyState, {
      icon: "search",
      title: "No agents match these filters",
      action: /*#__PURE__*/React.createElement(Button, {
        variant: "primary",
        onClick: () => setFilter("all")
      }, "Show all agents")
    }, "Try clearing a filter, or browse all ", window.AGENTS.length, " agents."));
  }
  Object.assign(window, {
    MarketplaceScreen
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/MarketplaceScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/MyAgentsScreen.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const DenseRow = p => {
    const C = NS().DenseRow;
    return C ? React.createElement(C, p) : null;
  };
  const DenseRowHeader = p => {
    const C = NS().DenseRowHeader;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const EmptyState = p => {
    const C = NS().EmptyState;
    return C ? React.createElement(C, p) : null;
  };
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Toast = p => {
    const C = NS().Toast;
    return C ? React.createElement(C, p) : null;
  };
  const SegmentedToggle = p => {
    const C = NS().SegmentedToggle;
    return C ? React.createElement(C, p) : null;
  };
  const IconButton = p => {
    const C = NS().IconButton;
    return C ? React.createElement(C, p) : null;
  };
  const Modal = p => {
    const C = NS().Modal;
    return C ? React.createElement(C, p) : null;
  };
  const Input = p => {
    const C = NS().Input;
    return C ? React.createElement(C, p) : null;
  };
  const RATE = 612;
  const AGENT_WALLET = "0x9b31f2a4c8e2b1a4f6d9c8e2b7f309458e6dcf1";
  const CONNECTED_WALLET = "0x7a41f83c9e2ab1d604f9c8a3e5b71d2c9f4a8e2";
  const trunc = a => a.slice(0, 6) + "…" + a.slice(-4);
  const MetricTile = p => {
    const C = NS().MetricTile;
    return C ? React.createElement(C, p) : null;
  };
  const OWNER_PASSKEY = "0x8cbE4f1a9d2e7b3c5a6f0d1e2c3b4a5f6e7d1F18";
  const ACCOUNTS = [{
    label: "Trading agent 2",
    wallet: "0xdc1d7a3f9e2b4c6d8a1f3e5c7b9d2a4f6e8c2c4b"
  }, {
    label: "Main account",
    wallet: "0x9b31f2a4c8e2b1a4f6d9c8e2b7f309458e6dcf1"
  }];

  /** Passkey account switcher (web/components/AccountSwitcher.tsx). */
  function AccountSwitcher({
    active,
    setActive
  }) {
    const [mode, setMode] = React.useState(null);
    const [name, setName] = React.useState("");
    const inputStyle = {
      padding: 10,
      color: "var(--ink-1)",
      background: "var(--raised)",
      border: "1px solid var(--line-1)",
      borderRadius: 6,
      font: "var(--type-body-sm)"
    };
    return /*#__PURE__*/React.createElement("section", {
      "aria-label": "Account management",
      style: {
        marginBottom: 20
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        alignItems: "center",
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        marginRight: "auto",
        font: "var(--type-body-md)",
        color: "var(--text-muted)"
      }
    }, ACCOUNTS[active].label), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      onClick: () => setMode(mode === "switch" ? null : "switch")
    }, "Switch account"), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      onClick: () => setMode(mode === "create" ? null : "create")
    }, "Create account")), mode && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 12,
        padding: 16,
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-lg)",
        background: "var(--raised)",
        display: "grid",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0,
        font: "var(--type-body-sm)",
        color: "var(--text-muted)"
      }
    }, "Each account has its own passkey and agent wallet. Connected wallets only fund it. Switching changes all tabs; existing agents keep running and submitted transactions continue."), mode === "switch" ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 8
      }
    }, ACCOUNTS.map((acc, i) => /*#__PURE__*/React.createElement("div", {
      key: acc.wallet,
      style: {
        display: "flex",
        gap: 8,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      style: {
        flex: 1,
        minWidth: 0,
        justifyContent: "flex-start"
      },
      disabled: i === active,
      onClick: () => {
        setActive(i);
        setMode(null);
      }
    }, acc.label, " \xB7 ", trunc(acc.wallet), i === active ? " · Current" : ""), /*#__PURE__*/React.createElement(IconButton, {
      label: "Rename " + acc.label
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "settings",
      size: 14
    })))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Button, {
      variant: "primary"
    }, "Use another passkey"))) : /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("label", {
      style: {
        display: "grid",
        gap: 8,
        font: "var(--type-body-sm)",
        color: "var(--ink-1)"
      }
    }, "Account name", /*#__PURE__*/React.createElement("input", {
      value: name,
      maxLength: 64,
      onChange: e => setName(e.target.value),
      placeholder: "e.g. Trading account",
      style: inputStyle
    })), /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0,
        font: "var(--type-body-sm)",
        color: "var(--text-muted)"
      }
    }, "Creates a new, empty wallet with a separate passkey. Your existing account and funds stay where they are. Keep this browser\u2019s site data until the new wallet is registered on-chain; recovery on another device may be unavailable before then."), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      disabled: !name.trim()
    }, "Create with passkey"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      onClick: () => setMode(null)
    }, "Cancel"))));
  }

  /** "Powered by Altana" footer strip. */
  function PoweredByAltana() {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        marginTop: 28,
        padding: "18px 16px 4px"
      }
    }, NS().AgenticWalletBadge ? React.createElement(NS().AgenticWalletBadge) : null, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        letterSpacing: "var(--tracking-caps)",
        color: "var(--text-muted)"
      }
    }), /*#__PURE__*/React.createElement("img", {
      src: ((window.__resources&&window.__resources["a_protocols_altana_png"])||"../../assets/protocols/altana.png"),
      alt: "",
      style: {
        height: 26,
        width: "auto",
        display: "block"
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-base)/1 var(--font-sans)",
        color: "var(--ink-1)",
        letterSpacing: "-0.01em"
      }
    }, "Altana"));
  }
  function PortfolioPanel({
    wallet,
    activeCount,
    onCopy,
    onDeposit,
    onWithdraw
  }) {
    const [unit, setUnit] = React.useState("USD");
    const fmt = usd => unit === "USD" ? "$" + usd.toFixed(2) : (usd / RATE).toFixed(4) + " BNB";
    const available = 4.71,
      deployed = 0,
      total = available + deployed;
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-lg)",
        background: "var(--raised)",
        overflow: "hidden",
        marginBottom: 20
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "12px 16px",
        borderBottom: "1px solid var(--line-1)",
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: ((window.__resources&&window.__resources["a_protocols_altana_png"])||"../../assets/protocols/altana.png"),
      alt: "",
      style: {
        height: 26,
        width: "auto",
        display: "block",
        objectFit: "fill"
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 5,
        marginRight: "auto",
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("h2", {
      style: {
        font: "var(--weight-semibold) var(--text-lg)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "Agent portfolio"), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 6,
        minWidth: 0,
        font: "var(--type-mono-xs)",
        color: "var(--text-muted)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      title: wallet
    }, trunc(wallet)), /*#__PURE__*/React.createElement(IconButton, {
      label: "Copy agent wallet address",
      onClick: () => onCopy(wallet, "Agent wallet")
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "copy",
      size: 13
    }))), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "Signed in with passkey ", trunc(OWNER_PASSKEY), " \xB7 funds from ", trunc(CONNECTED_WALLET))), /*#__PURE__*/React.createElement(SegmentedToggle, {
      options: [{
        value: "USD",
        label: "USD"
      }, {
        value: "BNB",
        label: "BNB"
      }],
      value: unit,
      onChange: setUnit
    }), /*#__PURE__*/React.createElement(IconButton, {
      label: "Refresh balances"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "activity",
      size: 15
    })), /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      onClick: onDeposit
    }, "Deposit"), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      onClick: onWithdraw
    }, "Withdraw")), /*#__PURE__*/React.createElement("div", {
      style: {
        overflowX: "auto",
        overscrollBehaviorInline: "contain"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
        gap: 12,
        minWidth: 900,
        padding: 16
      }
    }, /*#__PURE__*/React.createElement(MetricTile, {
      size: "sm",
      label: "Total",
      value: fmt(total),
      note: "Available plus deployed.",
      style: {
        height: "100%",
        minHeight: 112
      }
    }), /*#__PURE__*/React.createElement(MetricTile, {
      size: "sm",
      label: "Available",
      value: fmt(available),
      note: "Liquid in the agent wallet.",
      style: {
        height: "100%",
        minHeight: 112
      }
    }), /*#__PURE__*/React.createElement(MetricTile, {
      size: "sm",
      label: "Deployed",
      value: fmt(deployed),
      note: "0.00% allocated",
      style: {
        height: "100%",
        minHeight: 112
      }
    }), /*#__PURE__*/React.createElement(MetricTile, {
      size: "sm",
      label: "PNL",
      value: "\u2014",
      tone: "flat",
      note: "No eligible LP basis",
      style: {
        height: "100%",
        minHeight: 112
      }
    }), /*#__PURE__*/React.createElement(MetricTile, {
      size: "sm",
      label: "Active agents",
      value: String(activeCount),
      note: "Live now",
      style: {
        height: "100%",
        minHeight: 112
      }
    }))));
  }
  function FundsModal({
    mode,
    available,
    deployed,
    onClose,
    onDeposit,
    onWithdraw
  }) {
    const [tab, setTab] = React.useState(mode);
    const [amount, setAmount] = React.useState("");
    const [dest, setDest] = React.useState(CONNECTED_WALLET);
    const num = parseFloat(amount) || 0;
    const maxWithdraw = available / RATE;
    const tooMuch = tab === "Withdraw" && num > maxWithdraw + 1e-9;
    return /*#__PURE__*/React.createElement(Modal, {
      width: 460,
      title: "",
      onClose: onClose,
      header: /*#__PURE__*/React.createElement("span", {
        className: "fl-modal__title"
      }, tab === "Deposit" ? "Deposit to agent wallet" : "Withdraw from agent wallet"),
      footer: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        onClick: onClose
      }, "Cancel"), /*#__PURE__*/React.createElement("span", {
        style: {
          flex: 1
        }
      }), tab === "Deposit" ? /*#__PURE__*/React.createElement(Button, {
        variant: "primary",
        size: "lg",
        disabled: !num,
        onClick: () => onDeposit(num)
      }, "Deposit ", num ? num.toFixed(3) + " BNB" : "BNB") : /*#__PURE__*/React.createElement(Button, {
        variant: "primary",
        size: "lg",
        disabled: !num || tooMuch || !dest.trim(),
        onClick: () => onWithdraw(num, dest)
      }, "Confirm with passkey"))
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 18
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      options: [{
        value: "Deposit",
        label: "Deposit"
      }, {
        value: "Withdraw",
        label: "Withdraw"
      }],
      value: tab,
      onChange: v => {
        setTab(v);
        setAmount("");
      }
    }), /*#__PURE__*/React.createElement(Input, {
      label: "Amount",
      mono: true,
      inputMode: "decimal",
      placeholder: "0.000",
      suffix: "BNB",
      value: amount,
      onChange: e => setAmount(e.target.value.replace(/[^0-9.]/g, "")),
      error: tooMuch ? "More than " + maxWithdraw.toFixed(3) + " BNB available" : undefined,
      hint: !tooMuch && num ? "≈ $" + (num * RATE).toLocaleString("en-US", {
        maximumFractionDigits: 2
      }) : undefined
    }), tab === "Deposit" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "12px 14px",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-md)",
        background: "var(--raised-2)",
        font: "var(--type-mono-xs)",
        color: "var(--text-muted)"
      }
    }, /*#__PURE__*/React.createElement("span", null, trunc(CONNECTED_WALLET)), /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 13
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--ink-1)"
      }
    }, trunc(AGENT_WALLET))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8
      }
    }, [0.25, 0.5, 0.75, 1].map(f => /*#__PURE__*/React.createElement("button", {
      key: f,
      type: "button",
      className: "fl-chip",
      style: {
        flex: 1,
        justifyContent: "center",
        cursor: "pointer"
      },
      onClick: () => setAmount((maxWithdraw * f).toFixed(3))
    }, f === 1 ? "MAX" : f * 100 + "%"))), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "Confirms in your connected wallet.")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8
      }
    }, [0.25, 0.5, 0.75, 1].map(f => /*#__PURE__*/React.createElement("button", {
      key: f,
      type: "button",
      className: "fl-chip",
      style: {
        flex: 1,
        justifyContent: "center",
        cursor: "pointer"
      },
      onClick: () => setAmount((maxWithdraw * f).toFixed(3))
    }, f === 1 ? "MAX" : f * 100 + "%"))), /*#__PURE__*/React.createElement(Input, {
      label: "Destination",
      mono: true,
      value: dest,
      onChange: e => setDest(e.target.value)
    }), deployed > 0 && /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        gap: 8,
        alignItems: "flex-start",
        font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)",
        color: "var(--warn)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "warning",
      size: 15
    }), (deployed / RATE).toFixed(3), " BNB is deployed in open positions and can't be withdrawn until agents using it are paused."), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "Confirm with passkey."))));
  }
  function MyAgentsScreen({
    go,
    hired,
    onRevoke,
    empty,
    setEmpty
  }) {
    const [toast, setToast] = React.useState(null);
    const [funds, setFunds] = React.useState(null);
    const [narrow, setNarrow] = React.useState(false);
    const [account, setAccount] = React.useState(0);
    React.useEffect(() => {
      const mq = window.matchMedia("(max-width: 900px)");
      const on = () => setNarrow(mq.matches);
      on();
      mq.addEventListener("change", on);
      return () => mq.removeEventListener("change", on);
    }, []);
    const rows = hired.map(h => ({
      ...(window.AGENTS || []).find(a => a.id === h.id),
      ...h
    }));
    const deployed = empty ? 0 : 4820;
    const available = empty ? 0 : 1180;
    const copyAddress = (address, label) => {
      if (navigator.clipboard) navigator.clipboard.writeText(address).catch(() => {});
      setToast({
        tone: "success",
        title: `${label} address copied`,
        detail: trunc(address)
      });
    };
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 24,
        marginBottom: 24,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)"
      }
    }, "Account"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)"
      }
    })), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      style: {
        color: "#F6F8F9"
      },
      onClick: () => setEmpty(!empty)
    }, empty ? "Show hired agents" : "Show empty state")), /*#__PURE__*/React.createElement(AccountSwitcher, {
      active: account,
      setActive: setAccount
    }), /*#__PURE__*/React.createElement(PortfolioPanel, {
      wallet: ACCOUNTS[account].wallet,
      onCopy: copyAddress,
      activeCount: empty ? 0 : rows.filter(r => r.status !== "paused").length,
      onDeposit: () => setFunds("Deposit"),
      onWithdraw: () => setFunds("Withdraw")
    }), window.ObserveAgenticWallet ? /*#__PURE__*/React.createElement(window.ObserveAgenticWallet, {
      go: go
    }) : null, funds && /*#__PURE__*/React.createElement(FundsModal, {
      mode: funds,
      available: available,
      deployed: deployed,
      onClose: () => setFunds(null),
      onDeposit: amt => {
        setFunds(null);
        setToast({
          tone: "success",
          title: "Deposit submitted",
          detail: amt.toFixed(3) + " BNB — confirm in your connected wallet."
        });
      },
      onWithdraw: (amt, dest) => {
        setFunds(null);
        setToast({
          tone: "info",
          title: "Withdrawal submitted",
          detail: amt.toFixed(3) + " BNB to " + trunc(dest) + "."
        });
      }
    }), empty ? /*#__PURE__*/React.createElement(EmptyState, {
      icon: "wallet",
      title: "No agents hired yet",
      action: /*#__PURE__*/React.createElement(Button, {
        variant: "primary",
        onClick: () => go("/")
      }, "Browse the marketplace")
    }, "Pick an agent, set a spending limit, and it starts working on your position. You can remove it at any time.") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "fl-rows"
    }, /*#__PURE__*/React.createElement(DenseRowHeader, {
      columns: ["Agent", "PnL", ""]
    }), rows.map(r => /*#__PURE__*/React.createElement(DenseRow, {
      key: r.id,
      name: r.name,
      categoryId: r.categoryId,
      status: r.status,
      warning: r.warning,
      statusLine: r.statusLine,
      value: r.value,
      valueTone: r.valueTone,
      valueSub: r.valueSub,
      onClick: e => {
        if (!e.target.closest("button")) go(`/my/${r.id}`);
      },
      style: {
        cursor: "pointer"
      },
      actions: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
        variant: "secondary",
        size: "sm",
        onClick: () => setToast({
          tone: "info",
          title: `${r.name} ${r.status === "paused" ? "resumed" : "paused"}.`,
          detail: r.status === "paused" ? "It will resume from its last state." : "Your position is untouched."
        })
      }, r.status === "paused" ? "Resume" : "Pause"), /*#__PURE__*/React.createElement(Button, {
        variant: "danger",
        size: "sm",
        onClick: () => {
          onRevoke(r.id);
          setToast({
            tone: "danger",
            title: "Agent removed.",
            detail: `${r.name} can no longer trade.`
          });
        }
      }, "Remove"))
    }))), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)",
        color: "var(--text-subtle)",
        marginTop: 14
      }
    })), /*#__PURE__*/React.createElement(PoweredByAltana, null), toast && /*#__PURE__*/React.createElement("div", {
      style: {
        position: "fixed",
        right: 24,
        bottom: 24,
        zIndex: 70
      }
    }, /*#__PURE__*/React.createElement(Toast, _extends({}, toast, {
      onClose: () => setToast(null)
    }))));
  }
  Object.assign(window, {
    MyAgentsScreen
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/MyAgentsScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/RangeExplainer.jsx
try { (() => {
(function () {
  const SCENES = [{
    t: 0,
    title: "Your liquidity sits inside a price band",
    body: "The capital you delegate becomes one position on PancakeSwap v3, quoting between a lower and an upper price you choose."
  }, {
    t: 1600,
    title: "It earns fees only while the price is inside",
    body: "Every swap that routes through your band pays you a share of the fee. In range is the only state that earns."
  }, {
    t: 3300,
    title: "The price drifts out of the band",
    body: "BNB trades above your upper bound. The position stops earning and is now sitting in one asset."
  }, {
    t: 4900,
    title: "It waits out your drift trigger",
    body: "A brief spike is not a reason to pay gas. The agent only acts after the drift and cooldown you set are both cleared."
  }, {
    t: 6400,
    title: "Then it re-ranges, once",
    body: "One rotation: withdraw, collect the fees earned, swap only what balancing needs, and mint a new band around the current price."
  }, {
    t: 8200,
    title: "Back in range, earning again",
    body: "Fees resume. You keep the position; the agent only moves where it quotes."
  }];
  const TOTAL = 10000;
  const OUT_AT = 3400,
    ROTATE_AT = 6400,
    BACK_AT = 6900;
  const X0 = 66,
    X1 = 560,
    N = 170,
    VW = 700,
    VH = 292;
  const y = p => 262 - (p - 596) * (222 / 52);
  const BAND = "var(--cat-lp)",
    WARN = "var(--warn)";
  const B1 = {
      lo: 606,
      hi: 626
    },
    B2 = {
      lo: 624,
      hi: 644
    };
  function RangeExplainer({
    pair = "BNB / USDT",
    protocol = "PancakeSwap v3"
  }) {
    const [e, setE] = React.useState(0);
    const [playing, setPlaying] = React.useState(true);
    const [pts, setPts] = React.useState(() => new Array(N).fill(y(616)));
    const st = React.useRef({
      e: 0,
      cur: y(616),
      last: 0,
      playing: true,
      seed: 0
    });
    st.current.playing = playing;
    React.useEffect(() => {
      let raf;
      const loop = ts => {
        const s = st.current;
        const dt = s.last ? Math.min(64, ts - s.last) : 16;
        s.last = ts;
        if (s.playing) {
          const prev = s.e;
          s.e = (s.e + dt) % TOTAL;
          if (s.e < prev) s.cur = y(616);
        }
        const ev = s.e;
        const target = ev < 3300 ? 616 : ev < 4900 ? 633 : 634.5;
        s.seed += dt / 1000;
        const jitter = Math.sin(s.seed * 2.3) * 1.5 + Math.sin(s.seed * 6.1) * 0.8 + Math.sin(s.seed * 16.9) * 0.35;
        s.cur += (y(target + jitter) - s.cur) * 0.12;
        setPts(prev => {
          const nx = prev.slice(1);
          nx.push(s.cur);
          return nx;
        });
        setE(ev);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    }, []);
    const sceneIdx = SCENES.reduce((acc, s, i) => e >= s.t ? i : acc, 0);
    const scene = SCENES[sceneIdx];
    const jump = i => {
      const t = SCENES[i].t + 1;
      st.current.e = t;
      st.current.cur = y(t < 3300 ? 616 : t < 4900 ? 633 : 634.5);
      setE(t);
    };
    const rotated = e >= ROTATE_AT;
    const band = rotated ? B2 : B1;
    const inRange = e < OUT_AT || e >= BACK_AT;
    const shift = y(band.hi) - y(B1.hi);
    const fees = e < ROTATE_AT ? 12.4 * Math.min(e, OUT_AT) / OUT_AT : 1.9 * Math.max(0, Math.min(1, (e - BACK_AT) / (TOTAL - BACK_AT)));
    const path = pts.map((py, i) => `${(X0 + i * (X1 - X0) / (N - 1)).toFixed(1)},${py.toFixed(1)}`).join(" ");
    const headY = pts[pts.length - 1];
    const FILLS = [{
      t: OUT_AT,
      tone: "warn",
      text: "Out of range at $632.10",
      sub: "fees stopped accruing"
    }, {
      t: ROTATE_AT,
      tone: "band",
      text: "Re-ranged to $624 – $644",
      sub: "collected $12.40 in fees · 1 rotation"
    }];
    const pulse = FILLS.find(f => e >= f.t && e < f.t + 650);
    const feed = FILLS.filter(f => e >= f.t);
    const bandC = inRange ? BAND : WARN;
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 20px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, "How this agent works"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, pair, " \xB7 ", protocol), /*#__PURE__*/React.createElement("button", {
      onClick: () => setPlaying(p => !p),
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-muted)",
        background: "none",
        border: "1px solid var(--line-2)",
        borderRadius: 999,
        padding: "3px 10px",
        cursor: "pointer"
      }
    }, playing ? "Pause" : "Play"))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "8px 12px 0"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${VW} ${VH}`,
      style: {
        display: "block",
        width: "100%",
        height: "auto"
      }
    }, /*#__PURE__*/React.createElement("g", {
      style: {
        transform: `translateY(${shift}px)`,
        transition: "transform .85s var(--ease-out)"
      }
    }, /*#__PURE__*/React.createElement("rect", {
      x: X0,
      y: y(B1.hi),
      width: X1 - X0,
      height: y(B1.lo) - y(B1.hi),
      fill: inRange ? "var(--cat-lp-tint)" : "var(--warn-tint)",
      stroke: "none",
      style: {
        transition: "fill .5s ease"
      }
    }), /*#__PURE__*/React.createElement("line", {
      x1: X0,
      y1: y(B1.hi),
      x2: X1,
      y2: y(B1.hi),
      stroke: bandC,
      strokeWidth: "2",
      strokeLinecap: "round",
      style: {
        transition: "stroke .5s ease"
      }
    }), /*#__PURE__*/React.createElement("line", {
      x1: X0,
      y1: y(B1.lo),
      x2: X1,
      y2: y(B1.lo),
      stroke: bandC,
      strokeWidth: "2",
      strokeLinecap: "round",
      style: {
        transition: "stroke .5s ease"
      }
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 + 12,
      y: y(B1.hi) + 4,
      style: {
        font: "var(--type-mono-xs)",
        fill: bandC,
        transition: "fill .5s ease"
      }
    }, "$", band.hi), /*#__PURE__*/React.createElement("text", {
      x: X1 + 12,
      y: y(B1.lo) + 4,
      style: {
        font: "var(--type-mono-xs)",
        fill: bandC,
        transition: "fill .5s ease"
      }
    }, "$", band.lo), /*#__PURE__*/React.createElement("text", {
      x: X0 + 8,
      y: y(B1.hi) + 20,
      style: {
        font: "var(--type-mono-xs)",
        fill: bandC,
        transition: "fill .5s ease"
      }
    }, inRange ? "YOUR RANGE · EARNING" : "YOUR RANGE · IDLE")), /*#__PURE__*/React.createElement("polyline", {
      points: path,
      fill: "none",
      stroke: "var(--brand)",
      strokeWidth: "1.8",
      strokeLinejoin: "round"
    }), pulse && /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: 10 + (e - pulse.t) / 650 * 28,
      fill: "none",
      stroke: pulse.tone === "warn" ? WARN : BAND,
      strokeWidth: "1.5",
      opacity: 1 - (e - pulse.t) / 650
    }), /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: "4.5",
      fill: "var(--brand)"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: "11",
      fill: "none",
      stroke: "var(--brand-line)"
    }), /*#__PURE__*/React.createElement("text", {
      x: X0,
      y: 26,
      style: {
        font: "var(--type-mono-xs)",
        fill: inRange ? "var(--profit)" : "var(--warn)"
      }
    }, inRange ? "IN RANGE" : "OUT OF RANGE", " \xB7 FEES $", fees.toFixed(2)))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        padding: "4px 20px 0",
        flexWrap: "wrap"
      }
    }, feed.map(f => /*#__PURE__*/React.createElement("span", {
      key: f.t,
      style: {
        display: "inline-flex",
        gap: 8,
        alignItems: "baseline",
        font: "var(--type-mono-xs)",
        padding: "5px 10px",
        borderRadius: "var(--radius-sm)",
        border: `1px solid ${f.tone === "warn" ? "var(--warn-tint)" : "var(--cat-lp-tint)"}`,
        background: f.tone === "warn" ? "var(--warn-tint)" : "var(--cat-lp-tint)",
        color: "var(--ink-1)"
      }
    }, f.text, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, f.sub)))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 20,
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "STEP ", sceneIdx + 1, " / ", SCENES.length), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, scene.title), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "70ch",
        textWrap: "pretty"
      }
    }, scene.body)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${SCENES.length},1fr)`,
        gap: 6,
        padding: "0 20px 20px"
      }
    }, SCENES.map((s, i) => /*#__PURE__*/React.createElement("button", {
      key: s.t,
      onClick: () => jump(i),
      title: s.title,
      style: {
        height: 3,
        borderRadius: 999,
        border: "none",
        padding: 0,
        cursor: "pointer",
        background: i === sceneIdx ? "var(--brand)" : "var(--line-2)",
        transition: "background .3s ease"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "1px solid var(--line-1)",
        padding: "14px 20px",
        display: "flex",
        gap: 24,
        flexWrap: "wrap",
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "BAND WIDTH \xB11.6%"), /*#__PURE__*/React.createElement("span", null, "DRIFT TRIGGER 1.0%"), /*#__PURE__*/React.createElement("span", null, "COOLDOWN 15M"), /*#__PURE__*/React.createElement("span", null, "ONE ROTATION PER TRIGGER")));
  }
  Object.assign(window, {
    RangeExplainer
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/RangeExplainer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/ScheduleDetail-standalone.jsx
try { (() => {
/* Schedule buy agent detail — imported from the live app (web/components/trade/TradeAgentDetail.tsx,
   `schedule` branch). One progress card carries the cycle state; charts toggle above the buys table. */
(function () {
  const {
    Icon,
    Button,
    Num,
    mono,
    kicker,
    card,
    Panel,
    Stepper,
    Field,
    EditGrid,
    Select,
    EditFooter,
    Hero,
    PositionChart,
    RunFeed,
    MetricRow,
    SegmentedToggle
  } = window.TradeKit;
  const TOKEN = "SPCXB";
  const TOKEN_LOGO = window.__resources && window.__resources.pBstocks || ((window.__resources&&window.__resources["a_protocols_bstocks_png"])||"../../assets/protocols/bstocks.png");
  const COLS = "68px minmax(0,1.15fr) minmax(0,1.15fr) minmax(0,1.05fr) minmax(0,1fr) 92px";
  const BUYS = [{
    cycle: 7,
    id: "0x3d90…11a4",
    when: "21 Sep · 05:20",
    age: "14h 02m",
    tokens: "0.211704",
    spent: "25 USDT",
    price: "118.09",
    value: "25.62 USDT"
  }, {
    cycle: 6,
    id: "0x8c12…7fe1",
    when: "20 Sep · 05:20",
    age: "1d 14h",
    tokens: "0.209886",
    spent: "25 USDT",
    price: "119.11",
    value: "25.41 USDT"
  }];

  /* Venue price across the last seven cycles, with the buys that filled on it. */
  const PRICE = [121.4, 120.8, 119.9, 120.6, 119.4, 118.2, 118.9, 119.11, 119.6, 120.2, 119.4, 118.6, 117.9, 118.09, 118.4, 119.1, 118.7, 119.3, 120.1, 121.0];
  const PRICE_MARKS = [{
    i: 7,
    kind: "entry"
  }, {
    i: 13,
    kind: "entry"
  }];
  const RUNS = [{
    id: "s-2214",
    tone: "ok",
    label: "Buy execution committed",
    counts: "Cycle 7 of 20 · 1 buy committed",
    time: "14 hours ago",
    meta: "21 Sep 2026, 05:20:04 · Run s-2214",
    raw: "entered;cycle=7",
    events: [{
      stage: "schedule gate",
      t: "0.4",
      code: "cycle due",
      reason: "Cycle 7 of 20 · market open · NAV premium +0.42% inside the 1.5% limit."
    }, {
      stage: "route",
      t: "1.2",
      code: "route selected",
      token: TOKEN,
      reason: "PancakeSwap V3 · USDT → " + TOKEN + " · 0.05% pool · 0.21% price impact."
    }, {
      stage: "buy",
      t: "3.8",
      code: "committed",
      token: TOKEN,
      reason: "25 USDT filled for 0.211704 " + TOKEN + ", verified on chain."
    }]
  }, {
    id: "s-2213",
    tone: "quiet",
    label: "Postponed: NAV premium too high",
    counts: "Cycle skipped · resumes next cycle",
    time: "1 day ago",
    meta: "20 Sep 2026, 05:20:02 · Run s-2213",
    raw: "schedule-premium-too-high;premiumBps=189",
    events: [{
      stage: "schedule gate",
      t: "0.5",
      code: "premium too high",
      token: TOKEN,
      reason: "Venue quote sat +1.89% over NAV. The buy is skipped for this period; the schedule resumes at the next cycle."
    }]
  }, {
    id: "s-2212",
    tone: "quiet",
    label: "Postponed: US market closed",
    counts: "Cycle skipped · resumes next cycle",
    time: "2 days ago",
    meta: "19 Sep 2026, 05:20:03 · Run s-2212",
    raw: "schedule-market-closed",
    events: [{
      stage: "schedule gate",
      t: "0.3",
      code: "market closed",
      reason: "Market hours only is on and the US session was closed. Exchange holidays are not modelled."
    }]
  }];
  function TokenCell({
    small
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: TOKEN_LOGO,
      alt: "",
      style: {
        width: 26,
        height: 26,
        borderRadius: 999,
        flex: "0 0 auto",
        background: "var(--raised-3)"
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, TOKEN, " / USDT"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, small)));
  }

  /** Budget + cycle state in one card: spend bar, cycle ticks, next buy. */
  function ProgressCard() {
    const done = 7,
      planned = 20,
      postponed = 3;
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        display: "grid",
        gridTemplateColumns: "minmax(0,1.9fr) minmax(240px,0.9fr)",
        gridTemplateRows: "auto auto",
        marginBottom: 18
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 1,
        gridRow: 1,
        padding: "20px 24px 16px",
        display: "grid",
        gap: 16,
        alignContent: "start",
        height: 70
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-3xl)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "175"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-lg)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "/ 500 USDT spent"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        marginLeft: "auto",
        fontWeight: 600,
        fontSize: 14,
        color: "var(--ink-1)"
      }
    }, "25 USDT PER BUY \xB7 DAILY \xB7 UNTIL BUDGET IS SPENT")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 3,
        height: 10
      }
    }, Array.from({
      length: planned
    }, (_, i) => /*#__PURE__*/React.createElement("i", {
      key: i,
      style: {
        flex: 1,
        borderRadius: 2,
        background: i < done ? "var(--brand)" : "var(--raised-3)"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, done, " OF ", planned, " BUYS DONE")))), /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 1,
        gridRow: 2,
        padding: "14px 24px 18px",
        borderTop: "1px solid var(--line-1)",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        fontWeight: 600,
        fontSize: 14,
        color: "var(--ink-1)"
      }
    }, "REMAINING 325 USDT")), /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 2,
        gridRow: 1,
        borderLeft: "1px solid var(--line-1)",
        background: "var(--surface-sunken)",
        padding: "20px 24px 16px",
        display: "grid",
        gap: 8,
        alignContent: "start",
        height: 70
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Next buy"), /*#__PURE__*/React.createElement("strong", {
      style: {
        font: "var(--weight-semibold) var(--text-2xl, var(--text-xl))/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "in 14h 22m")), /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 2,
        gridRow: 2,
        borderLeft: "1px solid var(--line-1)",
        background: "var(--surface-sunken)",
        borderTop: "1px solid var(--line-1)",
        padding: "14px 24px 18px",
        display: "grid",
        gap: 7,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Execution model"), /*#__PURE__*/React.createElement("strong", {
      style: {
        font: "var(--weight-medium) var(--text-lg)/1.2 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "TradFi \xB7 Schedule Buy")));
  }
  function PriceChart() {
    return /*#__PURE__*/React.createElement(Panel, {
      title: TOKEN + " / USDT venue price",
      right: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        style: {
          ...mono,
          display: "flex",
          alignItems: "center",
          gap: 6
        }
      }, /*#__PURE__*/React.createElement("i", {
        style: {
          width: 8,
          height: 8,
          borderRadius: 999,
          background: "var(--ink-2)"
        }
      }), "SCHEDULED BUY"), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, "121.00 USDT")),
      style: {
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "14px 16px 12px"
      }
    }, /*#__PURE__*/React.createElement(PositionChart, {
      curve: PRICE,
      marks: PRICE_MARKS,
      stop: 0,
      min: 116,
      max: 123
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginTop: 8,
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "15 SEP"), /*#__PURE__*/React.createElement("span", null, "18 SEP"), /*#__PURE__*/React.createElement("span", null, "20 SEP \xB7 BUY"), /*#__PURE__*/React.createElement("span", null, "21 SEP \xB7 BUY"), /*#__PURE__*/React.createElement("span", null, "NOW")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 18,
        flexWrap: "wrap",
        marginTop: 12,
        paddingTop: 10,
        borderTop: "1px solid var(--line-1)",
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "AVERAGE PRICE PAID 118.06 USDT"), /*#__PURE__*/React.createElement("span", null, "NAV PREMIUM +0.42%"), /*#__PURE__*/React.createElement("span", null, "PREMIUM LIMIT 1.5%"), /*#__PURE__*/React.createElement("span", null, "MARKET HOURS ONLY"))));
  }
  function BuysTable() {
    return /*#__PURE__*/React.createElement(Panel, {
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 14
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: COLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Cycle"), /*#__PURE__*/React.createElement("span", null, "Token"), /*#__PURE__*/React.createElement("span", null, "TIME"), /*#__PURE__*/React.createElement("span", null, "Size"), /*#__PURE__*/React.createElement("span", null, "FILL PRICE"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Tx")), BUYS.map(p => /*#__PURE__*/React.createElement("div", {
      key: p.id,
      className: "fl-row",
      style: {
        gridTemplateColumns: COLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.cycle, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, "/ 20")), /*#__PURE__*/React.createElement(TokenCell, {
      small: p.id
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, p.when), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, p.age, " AGO")), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.tokens, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, TOKEN)), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, p.spent)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.price, " USDT")), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx")))));
  }
  function EditPanel({
    onCancel
  }) {
    const [freq, setFreq] = React.useState("86400");
    const [slip, setSlip] = React.useState(1);
    const [premium, setPremium] = React.useState(1.5);
    const [hours, setHours] = React.useState(true);
    const [endKind, setEndKind] = React.useState("budget");
    const [runs, setRuns] = React.useState(20);
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        padding: "20px 22px 22px",
        display: "grid",
        gap: 20
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Schedule buy"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)",
        color: "var(--text-muted)",
        margin: 0
      }
    }, "Live deployment settings. Only the controls enabled below can change.")), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 3
    }, /*#__PURE__*/React.createElement(Field, {
      label: "Frequency",
      note: "Cycles keep counting from the hire time under the new frequency; the signed BNB cap does not change."
    }, /*#__PURE__*/React.createElement(Select, {
      value: freq,
      onChange: setFreq,
      options: [{
        value: "3600",
        label: "1 hour"
      }, {
        value: "14400",
        label: "4 hours"
      }, {
        value: "28800",
        label: "8 hours"
      }, {
        value: "43200",
        label: "12 hours"
      }, {
        value: "86400",
        label: "Daily"
      }]
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Slippage tolerance",
      note: "Between 0.5% and 5%."
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: slip,
      suffix: "%",
      min: 0.5,
      max: 5,
      step: 0.5,
      onChange: setSlip
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Max premium to NAV",
      note: "Between 0.5% and 1.5%; the platform never buys above +1.5% regardless."
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: premium,
      suffix: "%",
      min: 0.5,
      max: 1.5,
      step: 0.1,
      onChange: setPremium
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Market hours only",
      check: true,
      checked: hours,
      onCheck: setHours,
      note: "Exchange holidays are not modelled."
    })), /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Finish"), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 3
    }, /*#__PURE__*/React.createElement(Field, {
      label: "End rule"
    }, /*#__PURE__*/React.createElement(Select, {
      value: endKind,
      onChange: setEndKind,
      options: [{
        value: "budget",
        label: "Run until the budget is spent"
      }, {
        value: "date",
        label: "Run until a date"
      }, {
        value: "runs",
        label: "Run a set number of times"
      }]
    })), endKind === "date" ? /*#__PURE__*/React.createElement(Field, {
      label: "End date"
    }, /*#__PURE__*/React.createElement("input", {
      type: "date",
      defaultValue: "2026-12-31",
      style: window.TradeKit.inputStyle
    })) : null, endKind === "runs" ? /*#__PURE__*/React.createElement(Field, {
      label: "Number of runs"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: runs,
      suffix: "runs",
      min: 1,
      max: 1000,
      onChange: setRuns
    })) : null), /*#__PURE__*/React.createElement(EditFooter, {
      onCancel: onCancel
    }));
  }
  function ScheduleDetail({
    go
  }) {
    const [tab, setTab] = React.useState("Buys");
    const [editing, setEditing] = React.useState(false);
    const [showChart, setShowChart] = React.useState(false);
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: go
    }, "My agents"), /*#__PURE__*/React.createElement(Hero, {
      name: "Schedule buy · " + TOKEN,
      glyph: "clock",
      color: "var(--cat-yield)",
      tint: "color-mix(in oklab, var(--cat-yield) 12%, transparent)",
      status: "live",
      session: "SESSION 5D 11H LEFT",
      editing: editing,
      onEdit: () => setEditing(v => !v),
      sub: "sched-agent-02-1 \xB7 ERC-8004 #340655",
      extraAction: /*#__PURE__*/React.createElement(Button, {
        variant: "secondary",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "key",
          size: 15
        })
      }, "Renew session")
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        height: 8
      }
    }), /*#__PURE__*/React.createElement(ProgressCard, null), /*#__PURE__*/React.createElement(MetricRow, {
      items: [{
        label: "Delegated",
        value: "500 USDT"
      }, {
        label: "Holdings",
        value: "1.482041 " + TOKEN,
        note: "≈ 178.94 USDT"
      }, {
        label: "PnL since hire",
        value: "+3.94 USDT",
        tone: "profit",
        note: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "var(--profit)"
          }
        }, "+0.79%")
      }, {
        label: "Average price",
        value: "118.06 USDT"
      }, {
        label: "Market price",
        value: "121.00 USDT",
        note: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "var(--text-subtle)"
          }
        })
      }]
    }), editing ? /*#__PURE__*/React.createElement(EditPanel, {
      onCancel: () => setEditing(false)
    }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tab,
      onChange: setTab,
      options: ["Buys", "Run log"]
    })), tab === "Buys" ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        marginBottom: 12
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: showChart ? "secondary" : "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "yield",
        size: 14
      }),
      onClick: () => setShowChart(!showChart)
    }, showChart ? "Hide chart" : "Show chart")) : null, tab === "Buys" ? /*#__PURE__*/React.createElement(React.Fragment, null, showChart ? /*#__PURE__*/React.createElement(PriceChart, null) : null, /*#__PURE__*/React.createElement(BuysTable, null)) : null, tab === "Run log" ? /*#__PURE__*/React.createElement(Panel, {
      title: "Run log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement(RunFeed, {
      runs: RUNS,
      filters: ["All cycles", "Succeeded", "Postponed", "Buys"]
    })) : null));
  }
  Object.assign(window, {
    ScheduleDetail
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/ScheduleDetail-standalone.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/ScheduleDetail.jsx
try { (() => {
/* Schedule buy agent detail — imported from the live app (web/components/trade/TradeAgentDetail.tsx,
   `schedule` branch). One progress card carries the cycle state; charts toggle above the buys table. */
(function () {
  const {
    Icon,
    Button,
    Num,
    mono,
    kicker,
    card,
    Panel,
    Stepper,
    Field,
    EditGrid,
    Select,
    EditFooter,
    Hero,
    PositionChart,
    RunFeed,
    MetricRow,
    SegmentedToggle
  } = window.TradeKit;
  const TOKEN = "SPCXB";
  const TOKEN_LOGO = window.__resources && window.__resources.pBstocks || ((window.__resources&&window.__resources["a_protocols_bstocks_png"])||"../../assets/protocols/bstocks.png");
  const COLS = "68px minmax(0,1.15fr) minmax(0,1.15fr) minmax(0,1.05fr) minmax(0,1fr) 92px";
  const BUYS = [{
    cycle: 7,
    id: "0x3d90…11a4",
    when: "21 Sep · 05:20",
    age: "14h 02m",
    tokens: "0.211704",
    spent: "25 USDT",
    price: "118.09",
    value: "25.62 USDT"
  }, {
    cycle: 6,
    id: "0x8c12…7fe1",
    when: "20 Sep · 05:20",
    age: "1d 14h",
    tokens: "0.209886",
    spent: "25 USDT",
    price: "119.11",
    value: "25.41 USDT"
  }];

  /* Venue price across the last seven cycles, with the buys that filled on it. */
  const PRICE = [121.4, 120.8, 119.9, 120.6, 119.4, 118.2, 118.9, 119.11, 119.6, 120.2, 119.4, 118.6, 117.9, 118.09, 118.4, 119.1, 118.7, 119.3, 120.1, 121.0];
  const PRICE_MARKS = [{
    i: 7,
    kind: "entry"
  }, {
    i: 13,
    kind: "entry"
  }];
  const RUNS = [{
    id: "s-2214",
    tone: "ok",
    label: "Buy execution committed",
    counts: "Cycle 7 of 20 · 1 buy committed",
    time: "14 hours ago",
    meta: "21 Sep 2026, 05:20:04 · Run s-2214",
    raw: "entered;cycle=7",
    events: [{
      stage: "schedule gate",
      t: "0.4",
      code: "cycle due",
      reason: "Cycle 7 of 20 · market open · NAV premium +0.42% inside the 1.5% limit."
    }, {
      stage: "route",
      t: "1.2",
      code: "route selected",
      token: TOKEN,
      reason: "PancakeSwap V3 · USDT → " + TOKEN + " · 0.05% pool · 0.21% price impact."
    }, {
      stage: "buy",
      t: "3.8",
      code: "committed",
      token: TOKEN,
      reason: "25 USDT filled for 0.211704 " + TOKEN + ", verified on chain."
    }]
  }, {
    id: "s-2213",
    tone: "quiet",
    label: "Postponed: NAV premium too high",
    counts: "Cycle skipped · resumes next cycle",
    time: "1 day ago",
    meta: "20 Sep 2026, 05:20:02 · Run s-2213",
    raw: "schedule-premium-too-high;premiumBps=189",
    events: [{
      stage: "schedule gate",
      t: "0.5",
      code: "premium too high",
      token: TOKEN,
      reason: "Venue quote sat +1.89% over NAV. The buy is skipped for this period; the schedule resumes at the next cycle."
    }]
  }, {
    id: "s-2212",
    tone: "quiet",
    label: "Postponed: US market closed",
    counts: "Cycle skipped · resumes next cycle",
    time: "2 days ago",
    meta: "19 Sep 2026, 05:20:03 · Run s-2212",
    raw: "schedule-market-closed",
    events: [{
      stage: "schedule gate",
      t: "0.3",
      code: "market closed",
      reason: "Market hours only is on and the US session was closed. Exchange holidays are not modelled."
    }]
  }];
  function TokenCell({
    small
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: TOKEN_LOGO,
      alt: "",
      style: {
        width: 26,
        height: 26,
        borderRadius: 999,
        flex: "0 0 auto",
        background: "var(--raised-3)"
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, TOKEN, " / USDT"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, small)));
  }

  /** Budget + cycle state in one card: spend bar, cycle ticks, next buy. */
  function ProgressCard() {
    const done = 7,
      planned = 20,
      postponed = 3;
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        display: "grid",
        gridTemplateColumns: "minmax(0,1.9fr) minmax(240px,0.9fr)",
        gridTemplateRows: "auto auto",
        marginBottom: 18
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 1,
        gridRow: 1,
        padding: "20px 24px 16px",
        display: "grid",
        gap: 16,
        alignContent: "start",
        height: 70
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-3xl)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "175"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-lg)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "/ 500 USDT spent"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        marginLeft: "auto",
        fontWeight: 600,
        fontSize: 14,
        color: "var(--ink-1)"
      }
    }, "25 USDT PER BUY \xB7 DAILY \xB7 UNTIL BUDGET IS SPENT")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 3,
        height: 10
      }
    }, Array.from({
      length: planned
    }, (_, i) => /*#__PURE__*/React.createElement("i", {
      key: i,
      style: {
        flex: 1,
        borderRadius: 2,
        background: i < done ? "var(--brand)" : "var(--raised-3)"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, done, " OF ", planned, " BUYS DONE")))), /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 1,
        gridRow: 2,
        padding: "14px 24px 18px",
        borderTop: "1px solid var(--line-1)",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        fontWeight: 600,
        fontSize: 14,
        color: "var(--ink-1)"
      }
    }, "REMAINING 325 USDT")), /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 2,
        gridRow: 1,
        borderLeft: "1px solid var(--line-1)",
        background: "var(--surface-sunken)",
        padding: "20px 24px 16px",
        display: "grid",
        gap: 8,
        alignContent: "start",
        height: 70
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Next buy"), /*#__PURE__*/React.createElement("strong", {
      style: {
        font: "var(--weight-semibold) var(--text-2xl, var(--text-xl))/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "in 14h 22m")), /*#__PURE__*/React.createElement("div", {
      style: {
        gridColumn: 2,
        gridRow: 2,
        borderLeft: "1px solid var(--line-1)",
        background: "var(--surface-sunken)",
        borderTop: "1px solid var(--line-1)",
        padding: "14px 24px 18px",
        display: "grid",
        gap: 7,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Execution model"), /*#__PURE__*/React.createElement("strong", {
      style: {
        font: "var(--weight-medium) var(--text-lg)/1.2 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, "TradFi \xB7 Schedule Buy")));
  }
  function PriceChart() {
    return /*#__PURE__*/React.createElement(Panel, {
      title: TOKEN + " / USDT venue price",
      right: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
        style: {
          ...mono,
          display: "flex",
          alignItems: "center",
          gap: 6
        }
      }, /*#__PURE__*/React.createElement("i", {
        style: {
          width: 8,
          height: 8,
          borderRadius: 999,
          background: "var(--ink-2)"
        }
      }), "SCHEDULED BUY"), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, "121.00 USDT")),
      style: {
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "14px 16px 12px"
      }
    }, /*#__PURE__*/React.createElement(PositionChart, {
      curve: PRICE,
      marks: PRICE_MARKS,
      stop: 0,
      min: 116,
      max: 123
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginTop: 8,
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "15 SEP"), /*#__PURE__*/React.createElement("span", null, "18 SEP"), /*#__PURE__*/React.createElement("span", null, "20 SEP \xB7 BUY"), /*#__PURE__*/React.createElement("span", null, "21 SEP \xB7 BUY"), /*#__PURE__*/React.createElement("span", null, "NOW")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 18,
        flexWrap: "wrap",
        marginTop: 12,
        paddingTop: 10,
        borderTop: "1px solid var(--line-1)",
        ...mono
      }
    }, /*#__PURE__*/React.createElement("span", null, "AVERAGE PRICE PAID 118.06 USDT"), /*#__PURE__*/React.createElement("span", null, "NAV PREMIUM +0.42%"), /*#__PURE__*/React.createElement("span", null, "PREMIUM LIMIT 1.5%"), /*#__PURE__*/React.createElement("span", null, "MARKET HOURS ONLY"))));
  }
  function BuysTable() {
    return /*#__PURE__*/React.createElement(Panel, {
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 14
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: COLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Cycle"), /*#__PURE__*/React.createElement("span", null, "Token"), /*#__PURE__*/React.createElement("span", null, "TIME"), /*#__PURE__*/React.createElement("span", null, "Size"), /*#__PURE__*/React.createElement("span", null, "FILL PRICE"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Tx")), BUYS.map(p => /*#__PURE__*/React.createElement("div", {
      key: p.id,
      className: "fl-row",
      style: {
        gridTemplateColumns: COLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.cycle, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, "/ 20")), /*#__PURE__*/React.createElement(TokenCell, {
      small: p.id
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, p.when), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, p.age, " AGO")), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.tokens, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, TOKEN)), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, p.spent)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.price, " USDT")), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx")))));
  }
  function EditPanel({
    onCancel
  }) {
    const [freq, setFreq] = React.useState("86400");
    const [slip, setSlip] = React.useState(1);
    const [premium, setPremium] = React.useState(1.5);
    const [hours, setHours] = React.useState(true);
    const [endKind, setEndKind] = React.useState("budget");
    const [runs, setRuns] = React.useState(20);
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        padding: "20px 22px 22px",
        display: "grid",
        gap: 20
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Schedule buy"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)",
        color: "var(--text-muted)",
        margin: 0
      }
    }, "Live deployment settings. Only the controls enabled below can change.")), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 3
    }, /*#__PURE__*/React.createElement(Field, {
      label: "Frequency",
      note: "Cycles keep counting from the hire time under the new frequency; the signed BNB cap does not change."
    }, /*#__PURE__*/React.createElement(Select, {
      value: freq,
      onChange: setFreq,
      options: [{
        value: "3600",
        label: "1 hour"
      }, {
        value: "14400",
        label: "4 hours"
      }, {
        value: "28800",
        label: "8 hours"
      }, {
        value: "43200",
        label: "12 hours"
      }, {
        value: "86400",
        label: "Daily"
      }]
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Slippage tolerance",
      note: "Between 0.5% and 5%."
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: slip,
      suffix: "%",
      min: 0.5,
      max: 5,
      step: 0.5,
      onChange: setSlip
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Max premium to NAV",
      note: "Between 0.5% and 1.5%; the platform never buys above +1.5% regardless."
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: premium,
      suffix: "%",
      min: 0.5,
      max: 1.5,
      step: 0.1,
      onChange: setPremium
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Market hours only",
      check: true,
      checked: hours,
      onCheck: setHours,
      note: "Exchange holidays are not modelled."
    })), /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Finish"), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 3
    }, /*#__PURE__*/React.createElement(Field, {
      label: "End rule"
    }, /*#__PURE__*/React.createElement(Select, {
      value: endKind,
      onChange: setEndKind,
      options: [{
        value: "budget",
        label: "Run until the budget is spent"
      }, {
        value: "date",
        label: "Run until a date"
      }, {
        value: "runs",
        label: "Run a set number of times"
      }]
    })), endKind === "date" ? /*#__PURE__*/React.createElement(Field, {
      label: "End date"
    }, /*#__PURE__*/React.createElement("input", {
      type: "date",
      defaultValue: "2026-12-31",
      style: window.TradeKit.inputStyle
    })) : null, endKind === "runs" ? /*#__PURE__*/React.createElement(Field, {
      label: "Number of runs"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: runs,
      suffix: "runs",
      min: 1,
      max: 1000,
      onChange: setRuns
    })) : null), /*#__PURE__*/React.createElement(EditFooter, {
      onCancel: onCancel
    }));
  }
  function ScheduleDetail({
    go
  }) {
    const [tab, setTab] = React.useState("Buys");
    const [editing, setEditing] = React.useState(false);
    const [showChart, setShowChart] = React.useState(false);
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: go
    }, "My agents"), /*#__PURE__*/React.createElement(Hero, {
      name: "Schedule buy · " + TOKEN,
      glyph: "clock",
      color: "var(--cat-yield)",
      tint: "color-mix(in oklab, var(--cat-yield) 12%, transparent)",
      status: "live",
      session: "SESSION 5D 11H LEFT",
      editing: editing,
      onEdit: () => setEditing(v => !v),
      sub: "sched-agent-02-1 \xB7 ERC-8004 #340655",
      extraAction: /*#__PURE__*/React.createElement(Button, {
        variant: "secondary",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "key",
          size: 15
        })
      }, "Renew session")
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        height: 8
      }
    }), /*#__PURE__*/React.createElement(ProgressCard, null), /*#__PURE__*/React.createElement(MetricRow, {
      items: [{
        label: "Delegated",
        value: "500 USDT"
      }, {
        label: "Holdings",
        value: "1.482041 " + TOKEN,
        note: "≈ 178.94 USDT"
      }, {
        label: "PnL since hire",
        value: "+3.94 USDT",
        tone: "profit",
        note: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "var(--profit)"
          }
        }, "+0.79%")
      }, {
        label: "Average price",
        value: "118.06 USDT"
      }, {
        label: "Market price",
        value: "121.00 USDT",
        note: /*#__PURE__*/React.createElement("span", {
          style: {
            color: "var(--text-subtle)"
          }
        })
      }]
    }), editing ? /*#__PURE__*/React.createElement(EditPanel, {
      onCancel: () => setEditing(false)
    }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tab,
      onChange: setTab,
      options: ["Buys", "Run log"]
    })), tab === "Buys" ? /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        marginBottom: 12
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: showChart ? "secondary" : "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "yield",
        size: 14
      }),
      onClick: () => setShowChart(!showChart)
    }, showChart ? "Hide chart" : "Show chart")) : null, tab === "Buys" ? /*#__PURE__*/React.createElement(React.Fragment, null, showChart ? /*#__PURE__*/React.createElement(PriceChart, null) : null, /*#__PURE__*/React.createElement(BuysTable, null)) : null, tab === "Run log" ? /*#__PURE__*/React.createElement(Panel, {
      title: "Run log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement(RunFeed, {
      runs: RUNS,
      filters: ["All cycles", "Succeeded", "Postponed", "Buys"]
    })) : null));
  }
  Object.assign(window, {
    ScheduleDetail
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/ScheduleDetail.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/ScheduleExplainer.jsx
try { (() => {
(function () {
  /* TradFi · Schedule buy explainer. Mirrors the worker cycle in TRADFI-SCHEDULE-BUY-SPEC §2:
     one bStock, fixed USDT per buy, one slot per interval, NAV-premium + market-hours gates
     postpone a slot (never made up), buy only, stop on the finish rule. */
  const TOKEN = "SPCXB";
  const PER_BUY = 25,
    BUDGET = 150,
    LIMIT = 1.5;
  const SCENES = [{
    t: 0,
    title: "You pick one bStock, an amount and a frequency",
    body: "25 USDT of " + TOKEN + ", daily, from a 150 USDT budget. No model picks tokens and there is no take-profit or stop-loss: it only buys."
  }, {
    t: 1300,
    title: "Each cycle starts with the NAV premium",
    body: "Before buying, it compares the venue price with the stock's NAV. A buy only goes ahead inside your premium limit, and never above +1.5%."
  }, {
    t: 2500,
    title: "Inside the limit, it buys your fixed amount",
    body: "It quotes the route, checks the premium again at the real fill size, and buys inside your slippage cap. One buy per cycle, never more."
  }, {
    t: 3650,
    title: "Outside it, that cycle is postponed",
    body: "Premium over your limit, or the US market closed with market hours only on: the buy is skipped for that period and not made up later. The schedule resumes at the next cycle."
  }, {
    t: 5950,
    title: "Every fill stays in your wallet",
    body: "Holdings accumulate in your passkey wallet. The agent never sells, and revoking it leaves the tokens where they are."
  }, {
    t: 9350,
    title: "It stops at your finish rule",
    body: "Budget spent, end date reached or number of runs done, whichever you chose. Any USDT too small for one more buy stays in your wallet."
  }];
  const T0 = 1400,
    STEP = 1150,
    TOTAL = 12000;
  /* premium % per cycle; kind: buy | premium | closed */
  const CYCLES = [{
    p: 0.42,
    kind: "buy",
    out: 0.2104
  }, {
    p: 0.61,
    kind: "buy",
    out: 0.2098
  }, {
    p: 1.89,
    kind: "premium"
  }, {
    p: 0.74,
    kind: "buy",
    out: 0.2112
  }, {
    p: 0.35,
    kind: "buy",
    out: 0.2121
  }, {
    p: 0.52,
    kind: "closed"
  }, {
    p: 0.88,
    kind: "buy",
    out: 0.2107
  }, {
    p: 0.47,
    kind: "buy",
    out: 0.2117
  }].map((c, i) => ({
    ...c,
    i,
    at: T0 + i * STEP
  }));
  const FINISH_AT = CYCLES[CYCLES.length - 1].at + 700;
  const VW = 700,
    VH = 292,
    X0 = 28,
    X1 = 470,
    RX = 500;
  const cx = i => X0 + 30 + i * ((X1 - X0 - 60) / (CYCLES.length - 1));
  const yP = p => 150 - (p + 0.5) * (106 / 3);
  const YELLOW = "var(--cat-yield)";
  const mono = {
    font: "var(--type-mono-xs)"
  };
  const KNOTS = [{
    x: X0,
    p: 0.55
  }, ...CYCLES.map(c => ({
    x: cx(c.i),
    p: c.p
  })), {
    x: X1,
    p: 0.5
  }];
  function premAt(x) {
    let k = 0;
    while (k < KNOTS.length - 2 && x > KNOTS[k + 1].x) k++;
    const a = KNOTS[k],
      b = KNOTS[k + 1];
    const u = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x)));
    const s = (1 - Math.cos(u * Math.PI)) / 2;
    return a.p + (b.p - a.p) * s + Math.sin(x * 0.19) * 0.05 * Math.sin(u * Math.PI);
  }
  function headX(e) {
    if (e < T0) return X0 + e / T0 * (cx(0) - X0);
    const last = CYCLES.length - 1;
    const f = Math.min(last, (e - T0) / STEP);
    return cx(0) + f * (cx(1) - cx(0));
  }
  function ScheduleExplainer({
    protocol = "PancakeSwap v3"
  }) {
    const [e, setE] = React.useState(0);
    const [playing, setPlaying] = React.useState(true);
    const st = React.useRef({
      e: 0,
      last: 0,
      playing: true
    });
    st.current.playing = playing;
    React.useEffect(() => {
      let raf;
      const loop = ts => {
        const s = st.current;
        const dt = s.last ? Math.min(64, ts - s.last) : 16;
        s.last = ts;
        if (s.playing) s.e = (s.e + dt) % TOTAL;
        setE(s.e);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    }, []);
    const sceneIdx = SCENES.reduce((acc, s, i) => e >= s.t ? i : acc, 0);
    const scene = SCENES[sceneIdx];
    const jump = i => {
      const t = SCENES[i].t + 1;
      st.current.e = t;
      setE(t);
    };
    const hx = headX(e);
    const done = CYCLES.filter(c => e >= c.at);
    const buys = done.filter(c => c.kind === "buy");
    const postponed = done.length - buys.length;
    const spent = buys.length * PER_BUY;
    const held = buys.reduce((a, c) => a + c.out, 0);
    const finished = e >= FINISH_AT;
    const current = CYCLES.find(c => e < c.at);
    const pts = [];
    for (let x = X0; x <= hx; x += 3) pts.push(`${x.toFixed(1)},${yP(premAt(x)).toFixed(1)}`);
    pts.push(`${hx.toFixed(1)},${yP(premAt(hx)).toFixed(1)}`);
    const headY = yP(premAt(hx));
    const FEED = [...CYCLES.map(c => c.kind === "buy" ? {
      t: c.at,
      tone: "ok",
      text: `C${c.i + 1} · bought ${c.out.toFixed(4)} ${TOKEN}`,
      sub: `${PER_BUY} USDT · premium +${c.p.toFixed(2)}% · ${protocol}`
    } : {
      t: c.at,
      tone: "y",
      text: `C${c.i + 1} · postponed`,
      sub: c.kind === "premium" ? `premium +${c.p.toFixed(2)}% over your ${LIMIT}% limit` : "US market closed · market hours only"
    }), {
      t: FINISH_AT,
      tone: "ok",
      text: "Schedule finished",
      sub: `budget spent · ${buys.length} buys · ${held.toFixed(4)} ${TOKEN} held`
    }];
    const feed = FEED.filter(f => e >= f.t).slice(-3);
    const pulse = FEED.find(f => e >= f.t && e < f.t + 600);
    const tone = t => t === "ok" ? "var(--profit)" : YELLOW;
    const tint = t => t === "ok" ? "var(--live-tint)" : "var(--cat-yield-tint)";
    const closedX = cx(5);
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 20px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, "How this agent works"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "TradFi \xB7 Schedule buy \xB7 ", protocol), /*#__PURE__*/React.createElement("button", {
      onClick: () => setPlaying(p => !p),
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-muted)",
        background: "none",
        border: "1px solid var(--line-2)",
        borderRadius: 999,
        padding: "3px 10px",
        cursor: "pointer"
      }
    }, playing ? "Pause" : "Play"))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "8px 12px 0"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${VW} ${VH}`,
      style: {
        display: "block",
        width: "100%",
        height: "auto"
      }
    }, /*#__PURE__*/React.createElement("text", {
      x: X0,
      y: 24,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, TOKEN, " \xB7 PREMIUM TO NAV"), /*#__PURE__*/React.createElement("rect", {
      x: closedX - 27,
      y: 40,
      width: 54,
      height: 172,
      rx: "3",
      fill: "var(--surface-sunken)"
    }), /*#__PURE__*/React.createElement("text", {
      x: closedX,
      y: 52,
      textAnchor: "middle",
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "US CLOSED"), /*#__PURE__*/React.createElement("line", {
      x1: X0,
      x2: X1,
      y1: yP(LIMIT),
      y2: yP(LIMIT),
      stroke: YELLOW,
      strokeWidth: "1.5",
      strokeDasharray: "4 4"
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 - 2,
      y: yP(LIMIT) - 6,
      textAnchor: "end",
      style: {
        ...mono,
        fill: YELLOW
      }
    }, "MAX PREMIUM +", LIMIT, "%"), /*#__PURE__*/React.createElement("line", {
      x1: X0,
      x2: X1,
      y1: yP(0),
      y2: yP(0),
      stroke: "var(--line-3)",
      strokeWidth: "1"
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 - 2,
      y: yP(0) + 14,
      textAnchor: "end",
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "NAV"), /*#__PURE__*/React.createElement("polyline", {
      points: pts.join(" "),
      fill: "none",
      stroke: "var(--brand)",
      strokeWidth: "1.8",
      strokeLinejoin: "round"
    }), done.map(c => {
      const y = yP(premAt(cx(c.i)));
      return c.kind === "buy" ? /*#__PURE__*/React.createElement("circle", {
        key: c.i,
        cx: cx(c.i),
        cy: y,
        r: "4.5",
        fill: "var(--profit)",
        stroke: "var(--surface-card)",
        strokeWidth: "1.5"
      }) : /*#__PURE__*/React.createElement("g", {
        key: c.i
      }, /*#__PURE__*/React.createElement("circle", {
        cx: cx(c.i),
        cy: y,
        r: "4.5",
        fill: "var(--surface-card)",
        stroke: YELLOW,
        strokeWidth: "1.5"
      }), c.kind === "premium" && /*#__PURE__*/React.createElement("text", {
        x: cx(c.i),
        y: y - 10,
        textAnchor: "middle",
        style: {
          ...mono,
          fill: YELLOW
        }
      }, "+", c.p.toFixed(2), "%"));
    }), !finished && /*#__PURE__*/React.createElement("line", {
      x1: hx,
      x2: hx,
      y1: 40,
      y2: 212,
      stroke: "var(--brand-line)",
      strokeWidth: "1"
    }), pulse && !finished && /*#__PURE__*/React.createElement("circle", {
      cx: hx,
      cy: headY,
      r: 9 + (e - pulse.t) / 600 * 24,
      fill: "none",
      stroke: tone(pulse.tone),
      strokeWidth: "1.5",
      opacity: 1 - (e - pulse.t) / 600
    }), !finished && /*#__PURE__*/React.createElement("circle", {
      cx: hx,
      cy: headY,
      r: "4",
      fill: "var(--brand)"
    }), CYCLES.map(c => {
      const judged = e >= c.at;
      const buy = c.kind === "buy";
      const fill = !judged ? "var(--surface-sunken)" : buy ? "var(--live-tint)" : "var(--cat-yield-tint)";
      const stroke = !judged ? current && current.i === c.i ? "var(--brand-line)" : "var(--line-2)" : buy ? "var(--profit)" : YELLOW;
      return /*#__PURE__*/React.createElement("g", {
        key: c.i
      }, /*#__PURE__*/React.createElement("rect", {
        x: cx(c.i) - 23,
        y: 176,
        width: 46,
        height: 32,
        rx: "4",
        fill: fill,
        stroke: stroke,
        strokeDasharray: judged && !buy ? "3 3" : undefined
      }), /*#__PURE__*/React.createElement("text", {
        x: cx(c.i),
        y: 189,
        textAnchor: "middle",
        style: {
          ...mono,
          fill: "var(--text-subtle)"
        }
      }, "C", c.i + 1), /*#__PURE__*/React.createElement("text", {
        x: cx(c.i),
        y: 202,
        textAnchor: "middle",
        style: {
          ...mono,
          fill: !judged ? "var(--ink-4)" : buy ? "var(--profit)" : YELLOW
        }
      }, !judged ? "—" : buy ? "BUY" : "SKIP"));
    }), /*#__PURE__*/React.createElement("text", {
      x: X0,
      y: 236,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "ONE CYCLE PER DAY \xB7 ", PER_BUY, " USDT PER BUY \xB7 A SKIPPED CYCLE IS NOT MADE UP"), /*#__PURE__*/React.createElement("line", {
      x1: RX - 12,
      x2: RX - 12,
      y1: 14,
      y2: 250,
      stroke: "var(--line-1)"
    }), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 24,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "HOLDINGS"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 52,
      style: {
        font: "var(--weight-semibold) 20px/1 var(--font-mono)",
        fill: "var(--ink-1)"
      }
    }, held.toFixed(4)), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 70,
      style: {
        ...mono,
        fill: "var(--text-muted)"
      }
    }, TOKEN, " \xB7 IN YOUR WALLET"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 104,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "BUDGET"), /*#__PURE__*/React.createElement("rect", {
      x: RX,
      y: 114,
      width: 180,
      height: 8,
      rx: "2",
      fill: "var(--raised-3)"
    }), /*#__PURE__*/React.createElement("rect", {
      x: RX,
      y: 114,
      width: 180 * (spent / BUDGET),
      height: 8,
      rx: "2",
      fill: "var(--brand)",
      style: {
        transition: "width .4s var(--ease-out)"
      }
    }), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 140,
      style: {
        ...mono,
        fill: "var(--ink-1)"
      }
    }, spent, " / ", BUDGET, " USDT SPENT"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 174,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "BUYS"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 192,
      style: {
        ...mono,
        fill: "var(--ink-1)"
      }
    }, buys.length, " OF ", BUDGET / PER_BUY, " DONE \xB7 ", postponed, " POSTPONED"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 226,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, finished ? "STATUS" : "NEXT BUY"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 244,
      style: {
        ...mono,
        fill: finished ? "var(--profit)" : "var(--ink-1)"
      }
    }, finished ? "FINISHED · BUDGET SPENT" : current ? `CYCLE ${current.i + 1} · ${current.i === 5 ? "MARKET CLOSED" : "DUE"}` : "CHECKING…"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 272,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "SELLS \xB7 NEVER"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        padding: "4px 20px 0",
        flexWrap: "wrap",
        minHeight: 27
      }
    }, feed.map(f => /*#__PURE__*/React.createElement("span", {
      key: f.t,
      style: {
        display: "inline-flex",
        gap: 8,
        alignItems: "baseline",
        font: "var(--type-mono-xs)",
        padding: "5px 10px",
        borderRadius: "var(--radius-sm)",
        border: `1px solid ${tint(f.tone)}`,
        background: tint(f.tone),
        color: "var(--ink-1)"
      }
    }, f.text, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, f.sub)))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 20,
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "STEP ", sceneIdx + 1, " / ", SCENES.length), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, scene.title), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "70ch",
        textWrap: "pretty"
      }
    }, scene.body)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${SCENES.length},1fr)`,
        gap: 6,
        padding: "0 20px 20px"
      }
    }, SCENES.map((s, i) => /*#__PURE__*/React.createElement("button", {
      key: s.t,
      onClick: () => jump(i),
      title: s.title,
      style: {
        height: 3,
        borderRadius: 999,
        border: "none",
        padding: 0,
        cursor: "pointer",
        background: i === sceneIdx ? "var(--brand)" : "var(--line-2)",
        transition: "background .3s ease"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "1px solid var(--line-1)",
        padding: "14px 20px",
        display: "flex",
        gap: 24,
        flexWrap: "wrap",
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "BSTOCKS ONLY"), /*#__PURE__*/React.createElement("span", null, "EVERY 1H \u2013 DAILY"), /*#__PURE__*/React.createElement("span", null, "MAX PREMIUM 0.5 \u2013 1.5%"), /*#__PURE__*/React.createElement("span", null, "BUY ONLY \xB7 NO SELLS"), /*#__PURE__*/React.createElement("span", null, "7-DAY SESSION")));
  }
  Object.assign(window, {
    ScheduleExplainer
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/ScheduleExplainer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/SmartExplainer.jsx
try { (() => {
(function () {
  /* TradFi · Smart Portfolio explainer. Mirrors the deploy form's `smart` section: total capital,
     allocation template + target weights, rebalance when drift exceeds X%, check every N days,
     min rebalance trade, auto-invest new deposits, rebalance only while markets are open. */
  const BASKET = [{
    sym: "NVDAB",
    target: 30
  }, {
    sym: "TSLAB",
    target: 25
  }, {
    sym: "AAPLB",
    target: 25
  }, {
    sym: "SPYB",
    target: 20
  }];
  const BAND = 5,
    MIN_TRADE = 25;
  const SCENES = [{
    t: 0,
    title: "You set a basket and its target weights",
    body: "1,000 USDT across four bStocks at 30 / 25 / 25 / 20. Start from equal weight, market-cap weighted, or set your own."
  }, {
    t: 1500,
    title: "Prices move, and the weights drift",
    body: "When one stock outruns the others, its share of the basket grows past target. The agent checks on your schedule, every day by default."
  }, {
    t: 3000,
    title: "Inside the drift band, it holds",
    body: "If every weight is still within 5% of target, the check ends there. No trade, no gas spent on noise."
  }, {
    t: 6000,
    title: "Past the band, it rebalances to target",
    body: "It sells the overweight stock and buys the underweight ones on the venue, inside your slippage cap."
  }, {
    t: 7300,
    title: "Small legs are skipped",
    body: "Any leg under your $25 minimum rebalance trade is left alone, because it would cost more in gas than it corrects."
  }, {
    t: 9400,
    title: "New deposits go straight into the weights",
    body: "With auto-invest on, new USDT is split across the basket instead of sitting idle. With market hours on, it only trades while the underlying markets are open."
  }];
  const TOTAL = 12000;
  const KEYS = [{
    t: 0,
    w: [30, 25, 25, 20],
    v: 1000
  }, {
    t: 2800,
    w: [32.4, 24.1, 24.6, 18.9],
    v: 1031
  }, {
    t: 3000,
    w: [32.4, 24.1, 24.6, 18.9],
    v: 1031
  }, {
    t: 5800,
    w: [37.2, 21.9, 24.2, 16.7],
    v: 1062
  }, {
    t: 6000,
    w: [37.2, 21.9, 24.2, 16.7],
    v: 1062
  }, {
    t: 6900,
    w: [30.8, 25, 24.2, 20],
    v: 1061
  }, {
    t: 9400,
    w: [30.8, 25, 24.2, 20],
    v: 1061
  }, {
    t: 10200,
    w: [30.3, 25, 24.9, 19.8],
    v: 1261
  }, {
    t: TOTAL,
    w: [30.3, 25, 24.9, 19.8],
    v: 1261
  }];
  const CHECKS = [{
    t: 3000,
    act: "hold"
  }, {
    t: 6000,
    act: "rebalance"
  }, {
    t: 8400,
    act: "hold"
  }];
  const sgn = d => {
    const r = Math.round(d * 10) / 10;
    return (r < 0 ? "−" : "+") + Math.abs(r).toFixed(1);
  };
  const DEPOSIT_AT = 9400;
  function stateAt(t) {
    let k = 0;
    while (k < KEYS.length - 2 && t > KEYS[k + 1].t) k++;
    const a = KEYS[k],
      b = KEYS[k + 1];
    const u = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
    const s = (1 - Math.cos(u * Math.PI)) / 2;
    const wig = i => b.t - a.t > 1500 ? Math.sin(t * 0.004 + i * 1.7) * 0.25 * Math.sin(u * Math.PI) : 0;
    return {
      w: a.w.map((x, i) => x + (b.w[i] - x) * s + wig(i)),
      v: a.v + (b.v - a.v) * s
    };
  }
  const VW = 700,
    VH = 292,
    BX0 = 118,
    BX1 = 404,
    RX = 492,
    TL0 = 118,
    TL1 = 404;
  const bx = pct => BX0 + pct / 45 * (BX1 - BX0);
  const tx = t => TL0 + t / TOTAL * (TL1 - TL0);
  const YELLOW = "var(--cat-yield)";
  const mono = {
    font: "var(--type-mono-xs)"
  };
  function SmartExplainer({
    protocol = "PancakeSwap v3"
  }) {
    const [e, setE] = React.useState(0);
    const [playing, setPlaying] = React.useState(true);
    const st = React.useRef({
      e: 0,
      last: 0,
      playing: true
    });
    st.current.playing = playing;
    React.useEffect(() => {
      let raf;
      const loop = ts => {
        const s = st.current;
        const dt = s.last ? Math.min(64, ts - s.last) : 16;
        s.last = ts;
        if (s.playing) s.e = (s.e + dt) % TOTAL;
        setE(s.e);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    }, []);
    const sceneIdx = SCENES.reduce((acc, s, i) => e >= s.t ? i : acc, 0);
    const scene = SCENES[sceneIdx];
    const jump = i => {
      const t = SCENES[i].t + 1;
      st.current.e = t;
      setE(t);
    };
    const {
      w,
      v
    } = stateAt(e);
    const drifts = w.map((x, i) => x - BASKET[i].target);
    const maxIdx = drifts.reduce((m, d, i) => Math.abs(d) > Math.abs(drifts[m]) ? i : m, 0);
    const maxDrift = drifts[maxIdx];
    const lastCheck = CHECKS.filter(c => e >= c.t).slice(-1)[0];
    const nextCheck = CHECKS.find(c => e < c.t);
    const rebalancing = e >= 6000 && e < 6900;
    const FEED = [{
      t: 3000,
      tone: "ok",
      text: "Check 1 · hold",
      sub: "max drift +2.4% · inside the ±5% band"
    }, {
      t: 6000,
      tone: "y",
      text: "Check 2 · rebalance",
      sub: "NVDAB +7.2% over target"
    }, {
      t: 6300,
      tone: "ok",
      text: "Sold 68 USDT NVDAB · bought TSLAB 33 · SPYB 35",
      sub: protocol
    }, {
      t: 7300,
      tone: "y",
      text: "AAPLB leg skipped",
      sub: `8 USDT < $${MIN_TRADE} minimum trade`
    }, {
      t: 8400,
      tone: "ok",
      text: "Check 3 · hold",
      sub: "max drift +0.8%"
    }, {
      t: DEPOSIT_AT,
      tone: "ok",
      text: "Deposit 200 USDT auto-invested",
      sub: "split across the basket by target weight"
    }];
    const feed = FEED.filter(f => e >= f.t).slice(-2);
    const tint = t => t === "ok" ? "var(--live-tint)" : "var(--cat-yield-tint)";
    const skipGlow = e >= 7300 && e < 8400;
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 20px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, "How this agent works"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "TradFi \xB7 Smart Portfolio \xB7 ", protocol), /*#__PURE__*/React.createElement("button", {
      onClick: () => setPlaying(p => !p),
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-muted)",
        background: "none",
        border: "1px solid var(--line-2)",
        borderRadius: 999,
        padding: "3px 10px",
        cursor: "pointer"
      }
    }, playing ? "Pause" : "Play"))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "8px 12px 0"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${VW} ${VH}`,
      style: {
        display: "block",
        width: "100%",
        height: "auto"
      }
    }, /*#__PURE__*/React.createElement("text", {
      x: 28,
      y: 24,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "BASKET \xB7 WEIGHT VS TARGET"), /*#__PURE__*/React.createElement("text", {
      x: BX1 + 50,
      y: 24,
      textAnchor: "end",
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "DRIFT"), BASKET.map((b, i) => {
      const y = 44 + i * 46;
      const d = drifts[i];
      const out = Math.abs(d) > BAND;
      const skipped = skipGlow && i === 2;
      return /*#__PURE__*/React.createElement("g", {
        key: b.sym
      }, /*#__PURE__*/React.createElement("text", {
        x: 28,
        y: y + 11,
        style: {
          ...mono,
          fill: "var(--ink-1)"
        }
      }, b.sym), /*#__PURE__*/React.createElement("text", {
        x: 28,
        y: y + 26,
        style: {
          ...mono,
          fill: "var(--text-subtle)"
        }
      }, "TARGET ", b.target, "%"), /*#__PURE__*/React.createElement("rect", {
        x: BX0,
        y: y,
        width: BX1 - BX0,
        height: 24,
        rx: "3",
        fill: "var(--surface-sunken)"
      }), /*#__PURE__*/React.createElement("rect", {
        x: bx(b.target - BAND),
        y: y,
        width: bx(b.target + BAND) - bx(b.target - BAND),
        height: 24,
        fill: "var(--line-1)"
      }), /*#__PURE__*/React.createElement("rect", {
        x: BX0,
        y: y + 5,
        width: Math.max(0, bx(w[i]) - BX0),
        height: 14,
        rx: "2",
        fill: out ? YELLOW : "var(--brand)",
        opacity: skipped ? 0.55 : 1
      }), /*#__PURE__*/React.createElement("line", {
        x1: bx(b.target),
        x2: bx(b.target),
        y1: y - 3,
        y2: y + 27,
        stroke: "var(--ink-1)",
        strokeWidth: "1.5"
      }), /*#__PURE__*/React.createElement("text", {
        x: BX1 + 50,
        y: y + 16,
        textAnchor: "end",
        style: {
          ...mono,
          fill: out ? YELLOW : skipped ? YELLOW : "var(--text-muted)"
        }
      }, sgn(d), "%"), skipped && /*#__PURE__*/React.createElement("text", {
        x: bx(w[i]) + 8,
        y: y + 16,
        style: {
          ...mono,
          fill: YELLOW
        }
      }, "SKIP \xB7 < $", MIN_TRADE));
    }), /*#__PURE__*/React.createElement("text", {
      x: 28,
      y: 240,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "CHECKS"), /*#__PURE__*/React.createElement("line", {
      x1: TL0,
      x2: TL1,
      y1: 236,
      y2: 236,
      stroke: "var(--line-2)"
    }), CHECKS.map((c, i) => {
      const hit = e >= c.t;
      const col = !hit ? "var(--line-3)" : c.act === "rebalance" ? YELLOW : "var(--profit)";
      return /*#__PURE__*/React.createElement("g", {
        key: c.t
      }, /*#__PURE__*/React.createElement("circle", {
        cx: tx(c.t),
        cy: 236,
        r: "5",
        fill: hit ? col : "var(--surface-card)",
        stroke: col,
        strokeWidth: "1.5"
      }), /*#__PURE__*/React.createElement("text", {
        x: tx(c.t),
        y: 258,
        textAnchor: "middle",
        style: {
          ...mono,
          fill: hit ? col : "var(--ink-4)"
        }
      }, hit ? c.act === "rebalance" ? "REBALANCE" : "HOLD" : "DAY " + (i + 1)));
    }), /*#__PURE__*/React.createElement("g", {
      style: {
        opacity: e >= DEPOSIT_AT ? 1 : 0.25
      }
    }, /*#__PURE__*/React.createElement("rect", {
      x: tx(DEPOSIT_AT) - 4,
      y: 228,
      width: 8,
      height: 16,
      rx: "2",
      fill: e >= DEPOSIT_AT ? "var(--brand)" : "var(--line-3)"
    }), /*#__PURE__*/React.createElement("text", {
      x: tx(DEPOSIT_AT) + 10,
      y: 276,
      textAnchor: "middle",
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "DEPOSIT")), /*#__PURE__*/React.createElement("line", {
      x1: tx(e),
      x2: tx(e),
      y1: 226,
      y2: 246,
      stroke: "var(--brand)",
      strokeWidth: "1.5"
    }), /*#__PURE__*/React.createElement("line", {
      x1: RX - 12,
      x2: RX - 12,
      y1: 14,
      y2: 268,
      stroke: "var(--line-1)"
    }), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 24,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "PORTFOLIO"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 52,
      style: {
        font: "var(--weight-semibold) 20px/1 var(--font-mono)",
        fill: "var(--ink-1)"
      }
    }, Math.round(v).toLocaleString("en-US")), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 70,
      style: {
        ...mono,
        fill: "var(--text-muted)"
      }
    }, "USDT \xB7 4 BSTOCKS"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 104,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "MAX DRIFT"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 122,
      style: {
        ...mono,
        fill: Math.abs(maxDrift) > BAND ? YELLOW : "var(--ink-1)"
      }
    }, BASKET[maxIdx].sym, " ", sgn(maxDrift), "% \xB7 BAND \xB1", BAND, "%"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 156,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "LAST CHECK"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 174,
      style: {
        ...mono,
        fill: "var(--ink-1)"
      }
    }, rebalancing ? "REBALANCING…" : lastCheck ? lastCheck.act === "rebalance" ? "REBALANCED · 3 LEGS · 1 SKIPPED" : "HOLD · INSIDE BAND" : "—"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 208,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "NEXT CHECK"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 226,
      style: {
        ...mono,
        fill: "var(--ink-1)"
      }
    }, nextCheck ? "DAY " + (CHECKS.indexOf(nextCheck) + 1) + " · EVERY 1 DAY" : "DAY 4 · EVERY 1 DAY"), /*#__PURE__*/React.createElement("text", {
      x: RX,
      y: 256,
      style: {
        ...mono,
        fill: "var(--text-subtle)"
      }
    }, "MIN TRADE $", MIN_TRADE, " \xB7 MARKET HOURS"))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        padding: "4px 20px 0",
        flexWrap: "wrap",
        minHeight: 62,
        alignContent: "flex-start"
      }
    }, feed.map(f => /*#__PURE__*/React.createElement("span", {
      key: f.t,
      style: {
        display: "inline-flex",
        gap: 8,
        alignItems: "baseline",
        font: "var(--type-mono-xs)",
        padding: "5px 10px",
        borderRadius: "var(--radius-sm)",
        border: `1px solid ${tint(f.tone)}`,
        background: tint(f.tone),
        color: "var(--ink-1)"
      }
    }, f.text, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, f.sub)))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 20,
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "STEP ", sceneIdx + 1, " / ", SCENES.length), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, scene.title), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "70ch",
        textWrap: "pretty"
      }
    }, scene.body)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${SCENES.length},1fr)`,
        gap: 6,
        padding: "0 20px 20px"
      }
    }, SCENES.map((s, i) => /*#__PURE__*/React.createElement("button", {
      key: s.t,
      onClick: () => jump(i),
      title: s.title,
      style: {
        height: 3,
        borderRadius: 999,
        border: "none",
        padding: 0,
        cursor: "pointer",
        background: i === sceneIdx ? "var(--brand)" : "var(--line-2)",
        transition: "background .3s ease"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "1px solid var(--line-1)",
        padding: "14px 20px",
        display: "flex",
        gap: 24,
        flexWrap: "wrap",
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "BSTOCKS BASKET"), /*#__PURE__*/React.createElement("span", null, "EQUAL \xB7 MARKET-CAP \xB7 CUSTOM"), /*#__PURE__*/React.createElement("span", null, "DRIFT BAND 1 \u2013 50%"), /*#__PURE__*/React.createElement("span", null, "MIN TRADE $25"), /*#__PURE__*/React.createElement("span", null, "AUTO-INVEST DEPOSITS")));
  }
  Object.assign(window, {
    SmartExplainer
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/SmartExplainer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/SmartPortfolioDetail.jsx
try { (() => {
/* TradFi · Smart Portfolio agent detail. A weighted bStocks basket: live weights vs target
   inside a drift band, scheduled checks that hold or rebalance, legs under the minimum trade
   skipped, new deposits auto-invested by target weight. */
(function () {
  const {
    Icon,
    Button,
    mono,
    kicker,
    card,
    Panel,
    Stepper,
    Field,
    EditGrid,
    EditFooter,
    Hero,
    RunFeed,
    MetricRow,
    SegmentedToggle
  } = window.TradeKit;
  const CFG = {
    band: 5,
    every: 1,
    minTrade: 25,
    slip: 1,
    autoInvest: true,
    marketHours: true,
    template: "Custom"
  };
  const HOLD = [{
    sym: "NVDAB",
    name: "NVIDIA",
    target: 25,
    price: 184.12,
    qty: 2.3141,
    color: "var(--cat-grid)"
  }, {
    sym: "TSLAB",
    name: "Tesla",
    target: 20,
    price: 412.80,
    qty: 0.7059,
    color: "var(--cat-lp)"
  }, {
    sym: "AAPLB",
    name: "Apple",
    target: 20,
    price: 231.46,
    qty: 1.3402,
    color: "var(--cat-yield)"
  }, {
    sym: "SPYB",
    name: "S&P 500",
    target: 15,
    price: 664.20,
    qty: 0.3512,
    color: "var(--cat-health)"
  }, {
    sym: "MSFTB",
    name: "Microsoft",
    target: 20,
    price: 512.40,
    qty: 0.6617,
    color: "oklch(0.70 0.10 150)"
  }];
  const VALUE = HOLD.reduce((a, h) => a + h.qty * h.price, 0);
  const INIT_QTY = {
    NVDAB: 2.0412,
    TSLAB: 0.7215,
    AAPLB: 1.3160,
    SPYB: 0.3805,
    MSFTB: 0.6420
  };
  const INIT = {
    NVDAB: 352.40,
    TSLAB: 301.20,
    AAPLB: 298.60,
    SPYB: 247.80,
    MSFTB: 320.00
  };
  HOLD.forEach(h => {
    h.init = INIT[h.sym];
    h.initQty = INIT_QTY[h.sym];
    h.value = h.qty * h.price;
    h.weight = h.value / VALUE * 100;
    h.drift = h.weight - h.target;
    h.gap = h.target / 100 * VALUE - h.value;
  });
  const MAX = HOLD.reduce((m, h) => Math.abs(h.drift) > Math.abs(m.drift) ? h : m, HOLD[0]);
  const DEPOSITED = 1520;
  const f2 = n => n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const DUST = 3.42;
  const TOTAL_VAL = VALUE + DUST;
  const ALLOC = HOLD.map(h => ({
    sym: h.sym,
    color: h.color,
    qty: h.qty.toFixed(4),
    pct: h.value / TOTAL_VAL * 100
  })).concat([{
    sym: "USDT",
    color: "var(--ink-3)",
    qty: f2(DUST),
    pct: DUST / TOTAL_VAL * 100,
    dust: true
  }]);
  const PNL = VALUE + DUST - DEPOSITED;
  const sg = (n, d = 1) => (n < 0 ? "−" : "+") + Math.abs(n).toFixed(d);
  const ORDERS = [{
    t: "2026-09-24 14:30:41",
    side: "Sell",
    sym: "NVDAB",
    price: 179.30,
    qty: 0.4138,
    usdt: 74.20,
    reason: "Rebalance",
    tx: "0x7c1e…a40b"
  }, {
    t: "2026-09-24 14:30:52",
    side: "Buy",
    sym: "TSLAB",
    price: 405.12,
    qty: 0.0940,
    usdt: 38.10,
    reason: "Rebalance",
    tx: "0x19ad…3e27"
  }, {
    t: "2026-09-24 14:31:03",
    side: "Buy",
    sym: "SPYB",
    price: 660.84,
    qty: 0.0546,
    usdt: 36.10,
    reason: "Rebalance",
    tx: "0xe402…9b1c"
  }, {
    t: "2026-09-23 14:30:18",
    side: "Buy",
    sym: "NVDAB",
    price: 176.02,
    qty: 0.3409,
    usdt: 60.00,
    reason: "Deposit",
    tx: "0x5b3f…d812"
  }, {
    t: "2026-09-23 14:30:29",
    side: "Buy",
    sym: "TSLAB",
    price: 401.66,
    qty: 0.1245,
    usdt: 50.00,
    reason: "Deposit",
    tx: "0x0ac9…71fe"
  }, {
    t: "2026-09-23 14:30:40",
    side: "Buy",
    sym: "AAPLB",
    price: 228.90,
    qty: 0.2184,
    usdt: 50.00,
    reason: "Deposit",
    tx: "0xa6d0…c355"
  }].reverse().sort((a, b) => a.t < b.t ? 1 : -1);
  const RUNS = [{
    id: "s-0914",
    tone: "ok",
    label: "Check 14 · hold",
    counts: "Max drift NVDAB +3.8% · inside ±5% band",
    time: "2 hours ago",
    meta: "26 Sep 2026, 14:30:00 · Run s-0914",
    raw: "check;hold",
    events: [{
      stage: "market",
      t: "0.1",
      code: "open",
      token: "NYSE",
      reason: "Underlying market is open. Check can proceed."
    }, {
      stage: "weights",
      t: "0.8",
      code: "quoted",
      token: "BASKET",
      reason: "Priced 4 holdings on PancakeSwap v3. Portfolio " + f2(VALUE) + " USDT."
    }, {
      stage: "decide",
      t: "0.9",
      code: "hold",
      token: "NVDAB",
      reason: "Largest drift +3.8% is inside the ±5% band. No trade."
    }]
  }, {
    id: "s-0912",
    tone: "ok",
    label: "Check 12 · rebalanced",
    counts: "3 legs filled · 1 skipped",
    time: "2 days ago",
    meta: "24 Sep 2026, 14:30:00 · Run s-0912",
    raw: "check;rebalance",
    events: [{
      stage: "decide",
      t: "0.9",
      code: "rebalance",
      token: "NVDAB",
      reason: "NVDAB at 36.4%, +6.4% over target. Band exceeded."
    }, {
      stage: "sell",
      t: "3.2",
      code: "committed",
      token: "NVDAB",
      reason: "Sold 0.4138 NVDAB for 74.20 USDT."
    }, {
      stage: "buy",
      t: "6.1",
      code: "committed",
      token: "TSLAB",
      reason: "Bought 0.0940 TSLAB for 38.10 USDT."
    }, {
      stage: "buy",
      t: "8.8",
      code: "committed",
      token: "SPYB",
      reason: "Bought 0.0546 SPYB for 36.10 USDT."
    }, {
      stage: "skip",
      t: "8.9",
      code: "below min",
      token: "AAPLB",
      reason: "6.80 USDT leg is under your $25 minimum trade. Left alone."
    }]
  }];
  function Sym({
    h,
    size = 26
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        width: size,
        height: size,
        flex: "0 0 auto",
        borderRadius: 6,
        display: "grid",
        placeItems: "center",
        border: "1px solid " + h.color,
        color: h.color,
        background: "color-mix(in oklab, " + h.color + " 12%, transparent)",
        font: "var(--weight-semibold) 10px/1 var(--font-mono)"
      }
    }, h.sym.slice(0, 2));
  }
  function Donut({
    size = 104,
    stroke = 10
  }) {
    const r = (size - stroke) / 2,
      c = 2 * Math.PI * r;
    let acc = 0;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        position: "relative",
        width: size,
        height: size,
        flex: "0 0 auto"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      width: size,
      height: size,
      viewBox: "0 0 " + size + " " + size,
      style: {
        display: "block",
        transform: "rotate(-90deg)"
      }
    }, ALLOC.map(a => {
      const len = a.pct / 100 * c,
        off = acc;
      acc += len;
      return /*#__PURE__*/React.createElement("circle", {
        key: a.sym,
        cx: size / 2,
        cy: size / 2,
        r: r,
        fill: "none",
        stroke: a.color,
        strokeWidth: stroke,
        strokeDasharray: Math.max(3, len - 1.5) + " " + c,
        strokeDashoffset: -off
      });
    })));
  }
  function Allocation() {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        padding: "18px 22px",
        display: "flex",
        alignItems: "center",
        gap: 32,
        marginBottom: 18
      }
    }, /*#__PURE__*/React.createElement(Donut, null), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: "1 1 auto",
        minWidth: 0,
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        columnGap: 32,
        rowGap: 0
      }
    }, ALLOC.map(a => /*#__PURE__*/React.createElement("div", {
      key: a.sym,
      style: {
        display: "grid",
        gridTemplateColumns: "24px minmax(0,1fr) auto",
        gap: 10,
        alignItems: "center",
        padding: "10px 0",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement(Sym, {
      h: a,
      size: 24
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, a.sym, a.dust ? /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        marginLeft: 6
      }
    }, "DUST") : null), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, a.qty)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: a.dust ? "var(--text-muted)" : "var(--ink-1)"
      }
    }, a.pct.toFixed(2), "%")))));
  }
  const HCOLS = "minmax(0,1.2fr) minmax(0,1fr) minmax(0,0.55fr) minmax(0,1.7fr) minmax(0,0.6fr) minmax(0,0.75fr) minmax(0,0.75fr)";
  function Holdings() {
    const lo = 0,
      hi = 45;
    const px = v => (v - lo) / (hi - lo) * 100 + "%";
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Holdings"
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: HCOLS,
        columnGap: 28,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Asset"), /*#__PURE__*/React.createElement("span", null, "Current"), /*#__PURE__*/React.createElement("span", null, "Target"), /*#__PURE__*/React.createElement("span", null, "Weight vs band"), /*#__PURE__*/React.createElement("span", null, "Drift"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Initial"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Current")), HOLD.map(h => {
      const out = Math.abs(h.drift) > CFG.band;
      return /*#__PURE__*/React.createElement("div", {
        key: h.sym,
        className: "fl-row",
        style: {
          gridTemplateColumns: HCOLS,
          columnGap: 28,
          cursor: "default",
          alignItems: "center"
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          display: "flex",
          alignItems: "center",
          gap: 10,
          minWidth: 0
        }
      }, /*#__PURE__*/React.createElement(Sym, {
        h: h
      }), /*#__PURE__*/React.createElement("span", {
        style: {
          display: "grid",
          gap: 4,
          minWidth: 0
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-semibold) var(--text-sm)/1 var(--font-sans)",
          color: "var(--ink-1)"
        }
      }, h.sym), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)",
          color: "var(--text-subtle)"
        }
      }, h.name))), /*#__PURE__*/React.createElement("span", {
        style: {
          display: "grid",
          gap: 4,
          justifyItems: "start"
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, f2(h.value), " USDT"), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
          color: h.value >= h.init ? "var(--profit)" : "var(--loss)"
        }
      }, sg((h.value - h.init) / h.init * 100, 2), "%")), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          color: "var(--text-muted)"
        }
      }, h.target, "%"), /*#__PURE__*/React.createElement("span", {
        style: {
          position: "relative",
          height: 20,
          borderRadius: 3,
          background: "var(--surface-sunken)"
        }
      }, /*#__PURE__*/React.createElement("i", {
        style: {
          position: "absolute",
          top: 0,
          bottom: 0,
          left: px(h.target - CFG.band),
          width: "calc(" + px(h.target + CFG.band) + " - " + px(h.target - CFG.band) + ")",
          background: "var(--line-1)"
        }
      }), /*#__PURE__*/React.createElement("i", {
        style: {
          position: "absolute",
          top: 5,
          height: 10,
          left: 0,
          width: px(h.weight),
          borderRadius: 2,
          background: out ? "var(--cat-yield)" : "var(--brand)"
        }
      }), /*#__PURE__*/React.createElement("i", {
        style: {
          position: "absolute",
          top: -2,
          bottom: -2,
          left: px(h.target),
          borderLeft: "1.5px solid var(--ink-1)"
        }
      })), /*#__PURE__*/React.createElement("span", {
        style: {
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          color: out ? "var(--cat-yield)" : "var(--ink-1)"
        }
      }, sg(h.drift), "%"), /*#__PURE__*/React.createElement("span", {
        style: {
          justifySelf: "end",
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          color: "var(--text-muted)"
        }
      }, h.initQty.toFixed(4)), /*#__PURE__*/React.createElement("span", {
        style: {
          justifySelf: "end",
          font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
          color: "var(--ink-1)"
        }
      }, h.qty.toFixed(4)));
    }), /*#__PURE__*/React.createElement("div", {
      className: "fl-row",
      style: {
        gridTemplateColumns: HCOLS,
        columnGap: 28,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement(Sym, {
      h: {
        sym: "USDT",
        color: "var(--ink-3)"
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "USDT"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-sans)",
        color: "var(--text-subtle)"
      }
    }, "USDT"))), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f2(DUST), " USDT"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "\u2013"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "\u2013"), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "\u2013"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--text-subtle)"
      }
    }, "\u2013"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, f2(DUST))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 18,
        flexWrap: "wrap",
        padding: "12px 20px",
        borderTop: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 14,
        height: 8,
        background: "var(--line-1)"
      }
    }), "\xB1", CFG.band, "% BAND"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        height: 10,
        borderLeft: "1.5px solid var(--ink-1)"
      }
    }), "TARGET"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 14,
        height: 6,
        borderRadius: 2,
        background: "var(--cat-yield)"
      }
    }), "OUTSIDE BAND")));
  }
  const OCOLS = "minmax(0,1.3fr) 60px minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) 72px";
  function OrderHistory() {
    const cell = {
      font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
      color: "var(--ink-1)"
    };
    return /*#__PURE__*/React.createElement(Panel, {
      title: "Order history",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 14
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: OCOLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Time"), /*#__PURE__*/React.createElement("span", null, "Side"), /*#__PURE__*/React.createElement("span", null, "Asset"), /*#__PURE__*/React.createElement("span", null, "Reason"), /*#__PURE__*/React.createElement("span", null, "Price"), /*#__PURE__*/React.createElement("span", null, "Amount"), /*#__PURE__*/React.createElement("span", null, "Value"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, "Tx")), ORDERS.map(o => /*#__PURE__*/React.createElement("div", {
      key: o.tx,
      className: "fl-row",
      style: {
        gridTemplateColumns: OCOLS,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.3 var(--font-mono)",
        color: "var(--text-muted)"
      }
    }, o.t), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: o.side === "Buy" ? "var(--profit)" : "var(--loss)"
      }
    }, o.side), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-semibold) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, o.sym), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)",
        color: "var(--text-muted)"
      }
    }, o.reason), /*#__PURE__*/React.createElement("span", {
      style: cell
    }, f2(o.price)), /*#__PURE__*/React.createElement("span", {
      style: cell
    }, o.qty.toFixed(4)), /*#__PURE__*/React.createElement("span", {
      style: cell
    }, f2(o.usdt), " USDT"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx")))));
  }
  const TEMPLATES = {
    "Equal": [20, 20, 20, 20, 20],
    "Market-cap": [30, 15, 22, 10, 23],
    "Custom": HOLD.map(h => h.target)
  };
  function EditPanel({
    onCancel
  }) {
    const [tpl, setTpl] = React.useState(CFG.template);
    const [w, setW] = React.useState(TEMPLATES[CFG.template]);
    const [band, setBand] = React.useState(CFG.band);
    const [every, setEvery] = React.useState(CFG.every);
    const [minTrade, setMinTrade] = React.useState(CFG.minTrade);
    const [slip, setSlip] = React.useState(CFG.slip);
    const [auto, setAuto] = React.useState(CFG.autoInvest);
    const [hours, setHours] = React.useState(CFG.marketHours);
    const sum = w.reduce((a, b) => a + b, 0);
    const pick = t => {
      setTpl(t);
      setW(TEMPLATES[t]);
    };
    const setOne = (i, v) => {
      setTpl("Custom");
      setW(w.map((x, j) => j === i ? v : x));
    };
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        padding: "20px 22px 22px",
        display: "grid",
        gap: 22
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: kicker
    }, "Smart Portfolio"), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)",
        color: "var(--text-muted)",
        margin: 0
      }
    }, "New weights apply at the next check. If any holding is then outside the band, the agent rebalances to the new targets.")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "Target weights"), /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tpl,
      onChange: pick,
      options: ["Equal", "Market-cap", "Custom"]
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        marginLeft: "auto",
        color: sum === 100 ? "var(--text-subtle)" : "var(--loss)"
      }
    }, "TOTAL ", sum, "%", sum === 100 ? "" : " · MUST BE 100%")), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 5
    }, HOLD.map((h, i) => /*#__PURE__*/React.createElement(Field, {
      key: h.sym,
      label: h.sym,
      note: "Now " + h.weight.toFixed(1) + "%"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: w[i],
      suffix: "%",
      min: 0,
      max: 100,
      onChange: v => setOne(i, v)
    }))))), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 4,
      style: {
        paddingTop: 18,
        borderTop: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement(Field, {
      label: "Rebalance when drift exceeds"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: band,
      suffix: "%",
      min: 1,
      max: 50,
      onChange: setBand
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Check every"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: every,
      suffix: " d",
      min: 1,
      max: 30,
      onChange: setEvery
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Min rebalance trade"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: minTrade,
      suffix: " $",
      min: 5,
      max: 1000,
      step: 5,
      onChange: setMinTrade
    })), /*#__PURE__*/React.createElement(Field, {
      label: "Slippage tolerance"
    }, /*#__PURE__*/React.createElement(Stepper, {
      value: slip,
      suffix: "%",
      min: 0.5,
      max: 5,
      step: 0.5,
      onChange: setSlip
    }))), /*#__PURE__*/React.createElement(EditGrid, {
      cols: 2
    }, /*#__PURE__*/React.createElement(Field, {
      label: "Auto-invest new deposits",
      check: true,
      checked: auto,
      onCheck: setAuto,
      note: "Splits new USDT across the basket by target weight."
    }), /*#__PURE__*/React.createElement(Field, {
      label: "Trade only while markets are open",
      check: true,
      checked: hours,
      onCheck: setHours,
      note: "Checks that land outside US market hours move to the next open."
    })), /*#__PURE__*/React.createElement(EditFooter, {
      onCancel: onCancel
    }));
  }
  function SmartPortfolioDetail({
    go
  }) {
    const [tab, setTab] = React.useState("Holdings");
    const [editing, setEditing] = React.useState(false);
    return /*#__PURE__*/React.createElement("div", {
      className: "fl-shell"
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "chevron-right",
        size: 14,
        style: {
          transform: "rotate(180deg)"
        }
      }),
      onClick: go
    }, "My agents"), /*#__PURE__*/React.createElement(Hero, {
      name: "Smart Portfolio \xB7 5 bStocks",
      glyph: "yield",
      color: "var(--cat-yield)",
      tint: "color-mix(in oklab, var(--cat-yield) 12%, transparent)",
      status: "live",
      session: "SESSION 5D 18H LEFT",
      editing: editing,
      onEdit: () => setEditing(v => !v),
      sub: "smart-portfolio-01 \xB7 ERC-8004 #341058"
    }), /*#__PURE__*/React.createElement(MetricRow, {
      items: [{
        label: "Total Delegated",
        value: f2(TOTAL_VAL) + " USDT"
      }, {
        label: "Execution model",
        value: "TradFi - Smart Portfolio"
      }, {
        label: "PnL since hire",
        value: sg(PNL, 2) + " USDT",
        tone: PNL >= 0 ? "profit" : "loss",
        note: /*#__PURE__*/React.createElement("span", {
          style: {
            color: PNL >= 0 ? "var(--profit)" : "var(--loss)"
          }
        }, sg(PNL / DEPOSITED * 100), "%")
      }, {
        label: "Scheduled check",
        value: "Daily",
        note: "Next in 22h"
      }, {
        label: "REBALANCE WEN DRIFT EXCEEDS",
        value: CFG.band + "%"
      }]
    }), editing ? /*#__PURE__*/React.createElement(EditPanel, {
      onCancel: () => setEditing(false)
    }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Allocation, null), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 12,
        alignItems: "center",
        marginBottom: 16,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(SegmentedToggle, {
      value: tab,
      onChange: setTab,
      options: ["Holdings", "Order history", "Run log"]
    })), tab === "Holdings" ? /*#__PURE__*/React.createElement(Holdings, null) : null, tab === "Order history" ? /*#__PURE__*/React.createElement(OrderHistory, null) : null, tab === "Run log" ? /*#__PURE__*/React.createElement(Panel, {
      title: "Run log",
      right: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        icon: /*#__PURE__*/React.createElement(Icon, {
          name: "refresh",
          size: 13
        })
      }, "Refresh")
    }, /*#__PURE__*/React.createElement(RunFeed, {
      runs: RUNS,
      filters: ["All checks", "Holds", "Rebalances", "Deposits"]
    })) : null));
  }
  Object.assign(window, {
    SmartPortfolioDetail
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/SmartPortfolioDetail.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/TradeDetailKit.jsx
try { (() => {
/* Shared shell pieces for the two trade agent detail screens (AI Trade, Schedule buy).
   Mirrors the live app: hero + metrics + tabs + fl-trade-table sections. */
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const D = name => p => {
    const C = NS()[name];
    return C ? React.createElement(C, p) : null;
  };
  const Icon = D("Icon"),
    Button = D("Button"),
    Num = D("Num"),
    StatusBadge = D("StatusBadge"),
    MetricTile = D("MetricTile"),
    SegmentedToggle = D("SegmentedToggle");
  const mono = {
    font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
    color: "var(--text-subtle)",
    letterSpacing: "0.04em"
  };
  const kicker = {
    font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
    color: "var(--text-subtle)",
    letterSpacing: "0.08em",
    textTransform: "uppercase"
  };
  const card = {
    border: "1px solid var(--border-card)",
    borderRadius: "var(--radius-md)",
    background: "var(--surface-card)",
    overflow: "hidden"
  };
  const inputStyle = {
    width: "100%",
    height: 34,
    padding: "0 10px",
    borderRadius: "var(--radius-sm)",
    border: "1px solid var(--line-2, var(--line-1))",
    background: "var(--surface-sunken)",
    color: "var(--ink-1)",
    font: "var(--weight-regular) var(--text-sm)/1 var(--font-mono)"
  };
  function Chip({
    children,
    tone
  }) {
    const color = tone === "warn" ? "var(--warn)" : "var(--text-subtle)";
    return /*#__PURE__*/React.createElement("span", {
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        height: 22,
        padding: "0 8px",
        borderRadius: 999,
        border: "1px solid " + (tone === "warn" ? "var(--warn)" : "var(--line-2, var(--line-1))"),
        ...mono,
        color
      }
    }, children);
  }
  function Panel({
    title,
    right,
    children,
    style
  }) {
    return /*#__PURE__*/React.createElement("section", {
      style: {
        ...card,
        ...style
      }
    }, (title || right) && /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, title ? /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, title) : null, /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        display: "flex",
        alignItems: "center",
        gap: 12
      }
    }, right)), children);
  }
  function Stepper({
    value,
    suffix,
    onChange,
    min = 0,
    max = 1e9,
    step = 1
  }) {
    const apply = next => onChange(Math.max(min, Math.min(max, Math.round(next / step) * step)));
    const btn = {
      width: 30,
      height: 32,
      display: "grid",
      placeItems: "center",
      border: "1px solid var(--line-2, var(--line-1))",
      background: "var(--raised-2, var(--surface-sunken))",
      color: "var(--ink-1)",
      cursor: "pointer",
      font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)"
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        borderRadius: "var(--radius-sm)",
        overflow: "hidden",
        border: "1px solid var(--line-2, var(--line-1))",
        background: "var(--surface-sunken)",
        height: 34
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => apply(value - step),
      style: {
        ...btn,
        border: "none",
        borderRight: "1px solid var(--line-1)"
      }
    }, "\u2212"), /*#__PURE__*/React.createElement("input", {
      "aria-label": suffix,
      type: "number",
      value: value,
      min: min,
      max: max,
      step: step,
      onChange: e => apply(Number(e.target.value)),
      style: {
        flex: 1,
        minWidth: 0,
        border: "none",
        background: "transparent",
        color: "var(--ink-1)",
        textAlign: "right",
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        padding: "0 6px"
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        padding: "0 8px"
      }
    }, suffix), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => apply(value + step),
      style: {
        ...btn,
        border: "none",
        borderLeft: "1px solid var(--line-1)"
      }
    }, "+"));
  }

  /** One labelled control in an edit grid: label row, control, optional small note. */
  function Field({
    label,
    note,
    children,
    check,
    checked,
    onCheck
  }) {
    return /*#__PURE__*/React.createElement("label", {
      style: {
        display: "grid",
        gap: 8,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, check ? /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      checked: checked,
      onChange: e => onCheck(e.target.checked),
      style: {
        accentColor: "var(--brand)",
        width: 14,
        height: 14
      }
    }) : null, label), children, note ? /*#__PURE__*/React.createElement("small", {
      style: {
        ...mono,
        lineHeight: 1.45,
        letterSpacing: 0
      }
    }, note) : null);
  }
  function EditGrid({
    cols = 3,
    children,
    style
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`,
        gap: 18,
        ...style
      }
    }, children);
  }
  function Select({
    value,
    onChange,
    options
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        position: "relative",
        display: "block"
      }
    }, /*#__PURE__*/React.createElement("select", {
      value: value,
      onChange: e => onChange(e.target.value),
      style: {
        ...inputStyle,
        appearance: "none",
        paddingRight: 30,
        font: "var(--weight-regular) var(--text-sm)/1 var(--font-sans)"
      }
    }, options.map(o => /*#__PURE__*/React.createElement("option", {
      key: o.value,
      value: o.value
    }, o.label))), /*#__PURE__*/React.createElement("span", {
      style: {
        position: "absolute",
        right: 9,
        top: 9,
        pointerEvents: "none",
        color: "var(--text-subtle)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-down",
      size: 15
    })));
  }
  function Amount({
    value,
    onChange,
    unit,
    readOnly
  }) {
    return /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 0,
        border: "1px solid var(--line-2, var(--line-1))",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        height: 34,
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("input", {
      inputMode: "decimal",
      value: value,
      readOnly: readOnly,
      onChange: onChange ? e => onChange(e.target.value) : undefined,
      style: {
        ...inputStyle,
        border: "none",
        background: "transparent",
        opacity: readOnly ? 0.7 : 1
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        padding: "0 10px",
        borderLeft: "1px solid var(--line-1)",
        lineHeight: "32px"
      }
    }, unit));
  }
  function EditFooter({
    onCancel
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        paddingTop: 6
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "primary"
    }, "Save"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: onCancel
    }, "Cancel"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        marginLeft: 4
      }
    }, "CHANGES APPLY TO THE LIVE AGENT IMMEDIATELY."));
  }

  /** Agent detail hero: glyph, name, status, session + gas chips, owner actions. */
  function Hero({
    name,
    glyph,
    color,
    tint,
    status,
    statusLabel,
    session,
    gas,
    editing,
    onEdit,
    extraAction,
    sub
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 24,
        flexWrap: "wrap",
        margin: "16px 0 10px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "fl-card__glyph",
      style: {
        width: 44,
        height: 44,
        color,
        borderColor: color,
        background: tint
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: glyph,
      size: 22
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 9
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        rowGap: 8,
        flexWrap: "wrap",
        lineHeight: 1.1
      }
    }, /*#__PURE__*/React.createElement("h1", {
      style: {
        font: "var(--type-page-title)",
        lineHeight: 1.15,
        margin: 0
      }
    }, name), /*#__PURE__*/React.createElement(StatusBadge, {
      status: status,
      pill: true,
      label: statusLabel
    }), session ? /*#__PURE__*/React.createElement(Chip, null, session) : null), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        rowGap: 8,
        flexWrap: "wrap"
      }
    }, gas ? /*#__PURE__*/React.createElement(Chip, {
      tone: "warn"
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 6,
        height: 6,
        borderRadius: 999,
        background: "var(--warn)"
      }
    }), gas) : null, sub ? /*#__PURE__*/React.createElement("span", {
      style: mono
    }, sub) : null))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        flexWrap: "wrap"
      }
    }, extraAction, /*#__PURE__*/React.createElement(Button, {
      variant: editing ? "primary" : "secondary",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "settings",
        size: 15
      }),
      onClick: onEdit
    }, editing ? "Editing" : "Edit"), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "pause",
        size: 15
      })
    }, "Pause"), /*#__PURE__*/React.createElement(Button, {
      variant: "danger",
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "revoke",
        size: 15
      })
    }, "Remove")));
  }
  const YELLOW = "var(--cat-yield)";

  /** Expandable position chart: P&L curve with TP / stop guides and entry marks. */
  function PositionChart({
    curve,
    marks = [],
    stop = 0,
    max = 100,
    min = -32
  }) {
    const w = 720,
      h = 170;
    const x = i => i / (curve.length - 1) * w;
    const y = v => h - (v - min) / (max - min) * h;
    const d = curve.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    return /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${w} ${h}`,
      preserveAspectRatio: "none",
      style: {
        width: "100%",
        height: 180,
        display: "block"
      }
    }, /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(stop),
      y2: y(stop),
      stroke: stop === 0 ? "var(--line-3)" : "var(--loss)",
      strokeWidth: "1",
      strokeDasharray: stop === 0 ? undefined : "4 4",
      opacity: stop === 0 ? 1 : 0.4
    }), /*#__PURE__*/React.createElement("path", {
      d: d,
      fill: "none",
      stroke: "var(--brand)",
      strokeWidth: "1.6",
      vectorEffect: "non-scaling-stroke"
    }), marks.map(m => /*#__PURE__*/React.createElement("circle", {
      key: m.i,
      cx: x(m.i),
      cy: y(curve[m.i]),
      r: "4",
      fill: m.kind === "entry" ? "var(--ink-2)" : YELLOW,
      stroke: "var(--surface-card)",
      strokeWidth: "1.5"
    })));
  }
  function ExpandedChart({
    title,
    pct,
    tone,
    curve,
    marks,
    stop,
    foot,
    showTp,
    min = -32,
    max = 100
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "16px 20px 18px",
        borderBottom: "1px solid var(--line-1)",
        background: "var(--surface-sunken)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14,
        marginBottom: 10,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, title), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 999,
        background: "var(--ink-2)"
      }
    }), "ENTRY"), showTp ? /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 999,
        background: YELLOW
      }
    }), "TP FILL") : null, /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
        color: tone === "loss" ? "var(--loss)" : "var(--profit)"
      }
    }, pct)), /*#__PURE__*/React.createElement(PositionChart, {
      curve: curve,
      marks: marks,
      stop: stop,
      min: min,
      max: max
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginTop: 8,
        ...mono
      }
    }, foot.map((f, i) => /*#__PURE__*/React.createElement("span", {
      key: i
    }, f))));
  }

  /** Run log: filter row, scrollable cycle cards that open into stage events. */
  function RunFeed({
    runs,
    filters = ["All cycles", "Succeeded", "Failed", "Trades", "LLM decisions"]
  }) {
    const [filter, setFilter] = React.useState(filters[0]);
    const [open, setOpen] = React.useState(runs[0] ? runs[0].id : null);
    return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 6,
        flexWrap: "wrap",
        padding: "12px 16px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, filters.map(f => /*#__PURE__*/React.createElement("button", {
      key: f,
      type: "button",
      "aria-pressed": filter === f,
      onClick: () => setFilter(f),
      style: {
        height: 26,
        padding: "0 10px",
        borderRadius: 999,
        cursor: "pointer",
        ...mono,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        border: "1px solid " + (filter === f ? "var(--brand)" : "var(--line-2, var(--line-1))"),
        background: filter === f ? "var(--brand-tint, transparent)" : "transparent",
        color: filter === f ? "var(--ink-1)" : "var(--text-subtle)"
      }
    }, f))), /*#__PURE__*/React.createElement("div", null, runs.map(r => /*#__PURE__*/React.createElement("div", {
      key: r.id,
      style: {
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => setOpen(open === r.id ? null : r.id),
      style: {
        width: "100%",
        display: "grid",
        gridTemplateColumns: "auto minmax(0,1fr) auto auto",
        alignItems: "center",
        gap: 12,
        padding: "13px 16px",
        background: "transparent",
        border: "none",
        cursor: "pointer",
        textAlign: "left"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 999,
        background: r.tone === "failed" ? "var(--loss)" : r.tone === "ok" ? "var(--brand)" : "var(--line-3)"
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 5
      }
    }, /*#__PURE__*/React.createElement("strong", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, r.label), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: 0
      }
    }, r.counts)), /*#__PURE__*/React.createElement("time", {
      style: mono
    }, r.time), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        transform: open === r.id ? "rotate(180deg)" : "none"
      }
    }, "\u2304")), open === r.id ? /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "0 16px 16px 36px",
        display: "grid",
        gap: 12,
        background: "var(--surface-sunken)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        ...mono,
        paddingTop: 12
      }
    }, r.meta), /*#__PURE__*/React.createElement("ol", {
      style: {
        display: "grid",
        gap: 10,
        margin: 0,
        padding: 0,
        listStyle: "none"
      }
    }, (r.events || []).map((e, i) => /*#__PURE__*/React.createElement("li", {
      key: i,
      style: {
        display: "grid",
        gridTemplateColumns: "150px minmax(0,1fr)",
        gap: 14,
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        letterSpacing: "0.05em",
        textTransform: "uppercase"
      }
    }, e.stage, " ", /*#__PURE__*/React.createElement("small", {
      style: {
        opacity: 0.7
      }
    }, "+", e.t, "s")), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, e.code, e.token ? /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, " \xB7 ", e.token) : null, e.confidence ? /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        marginLeft: 8
      }
    }, e.confidence, "% CONFIDENCE") : null), e.model ? /*#__PURE__*/React.createElement("small", {
      style: mono
    }, "LLM MODEL: ", e.model) : null, e.reason ? /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)",
        color: "var(--text-muted)",
        margin: 0,
        textWrap: "pretty"
      }
    }, e.reason) : null)))), /*#__PURE__*/React.createElement("code", {
      style: {
        ...mono,
        padding: "8px 10px",
        border: "1px solid var(--line-1)",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-card)",
        letterSpacing: 0
      }
    }, r.raw)) : null))));
  }
  function MetricRow({
    items
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(auto-fit, minmax(190px, 1fr))`,
        gap: 16,
        margin: "18px 0 20px"
      }
    }, items.map(m => /*#__PURE__*/React.createElement(MetricTile, {
      key: m.label,
      label: m.label,
      value: m.value,
      tone: m.tone || "flat",
      note: m.note
    })));
  }
  Object.assign(window, {
    TradeKit: {
      NS,
      Icon,
      Button,
      Num,
      StatusBadge,
      MetricTile,
      SegmentedToggle,
      mono,
      kicker,
      card,
      inputStyle,
      Chip,
      Panel,
      Stepper,
      Field,
      EditGrid,
      Select,
      Amount,
      EditFooter,
      Hero,
      PositionChart,
      ExpandedChart,
      RunFeed,
      MetricRow,
      YELLOW
    }
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/TradeDetailKit.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/TradeExplainer.jsx
try { (() => {
(function () {
  const SCENES = [{
    t: 0,
    title: "It screens tokenized stocks as they appear",
    body: "Every bStock on the venue is scored: volume, momentum, and the model's confidence in it."
  }, {
    t: 1700,
    title: "Your entry filter rejects most of them",
    body: "Under your confidence threshold, outside market hours, or already held — none of those get an entry."
  }, {
    t: 3300,
    title: "One passes, and it sizes the entry",
    body: "The entry is your fixed size, not the model's opinion, and it only opens if you have a free position slot."
  }, {
    t: 4900,
    title: "From there it manages the position",
    body: "Your take-profit target sits above the entry, your stop below. Both are set before the trade exists."
  }, {
    t: 6400,
    title: "Take-profit fills in stages",
    body: "The first target sells part of the position and moves the stop to break-even, so the rest runs at no risk to your capital."
  }, {
    t: 8200,
    title: "It closes on a target, the stop, or your clock",
    body: "Whichever comes first. The exit, the fees and the net result go in your log."
  }];
  const TOTAL = 10000;
  const PASS_AT = 2900,
    ENTRY_AT = 3500,
    TP_AT = 6600,
    EXIT_AT = 8500;
  const VW = 700,
    VH = 292,
    N = 150,
    X0 = 300,
    X1 = 560;
  const yP = pct => 244 - (pct + 15) * (128 / 40);
  const YELLOW = "var(--cat-yield)";
  const CANDS = [{
    t: 250,
    v: 1900,
    pair: "PLTRB",
    meta: "VOL +1.8x · CONF 61",
    ok: false,
    why: "confidence < 72"
  }, {
    t: 550,
    v: 2200,
    pair: "COINB",
    meta: "VOL +1.1x · CONF 54",
    ok: false,
    why: "below volume floor"
  }, {
    t: 850,
    v: 2500,
    pair: "MSTRB",
    meta: "VOL +0.9x · CONF 58",
    ok: false,
    why: "already held"
  }, {
    t: 1150,
    v: PASS_AT,
    pair: "NVDAB",
    meta: "VOL +3.2x · CONF 81",
    ok: true,
    why: "passes"
  }];
  function TradeExplainer({
    pair = "NVDAB / USDT",
    protocol = "PancakeSwap v3"
  }) {
    const [e, setE] = React.useState(0);
    const [playing, setPlaying] = React.useState(true);
    const [pts, setPts] = React.useState(() => new Array(N).fill(yP(0)));
    const st = React.useRef({
      e: 0,
      cur: yP(0),
      last: 0,
      playing: true,
      seed: 0
    });
    st.current.playing = playing;
    React.useEffect(() => {
      let raf;
      const loop = ts => {
        const s = st.current;
        const dt = s.last ? Math.min(64, ts - s.last) : 16;
        s.last = ts;
        if (s.playing) {
          const prev = s.e;
          s.e = (s.e + dt) % TOTAL;
          if (s.e < prev) s.cur = yP(0);
        }
        const ev = s.e;
        const target = ev < ENTRY_AT ? 1 : ev < 5600 ? 8 : ev < TP_AT ? 26 : ev < EXIT_AT ? 21 : 20;
        s.seed += dt / 1000;
        const j = Math.sin(s.seed * 2.5) * 2.1 + Math.sin(s.seed * 6.9) * 1.0 + Math.sin(s.seed * 16.3) * 0.4;
        s.cur += (yP(target + j) - s.cur) * 0.12;
        setPts(prev => {
          const nx = prev.slice(1);
          nx.push(s.cur);
          return nx;
        });
        setE(ev);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    }, []);
    const sceneIdx = SCENES.reduce((acc, s, i) => e >= s.t ? i : acc, 0);
    const scene = SCENES[sceneIdx];
    const jump = i => {
      const t = SCENES[i].t + 1;
      st.current.e = t;
      st.current.cur = yP(t < ENTRY_AT ? 1 : t < TP_AT ? 12 : 20);
      setE(t);
    };
    const passSym = CANDS.find(c => c.ok).pair;
    const entered = e >= ENTRY_AT;
    const tpHit = e >= TP_AT;
    const closed = e >= EXIT_AT;
    const stopPct = tpHit ? 0 : -15;
    const path = pts.map((py, i) => `${(X0 + i * (X1 - X0) / (N - 1)).toFixed(1)},${py.toFixed(1)}`).join(" ");
    const headY = pts[pts.length - 1];
    const FILLS = [{
      t: PASS_AT,
      tone: "y",
      text: "3 of 4 candidates rejected",
      sub: "min confidence 72 · no re-entry · max 4 positions"
    }, {
      t: ENTRY_AT,
      tone: "y",
      text: "Entered 320 USDT",
      sub: "position 3 of 4 max · slippage cap 1%"
    }, {
      t: TP_AT,
      tone: "ok",
      text: "TP1 filled at +25% on half",
      sub: "stop moved to break-even"
    }, {
      t: EXIT_AT,
      tone: "ok",
      text: "Closed +19.8% net",
      sub: "0x4b71…9de · journaled"
    }];
    const pulse = FILLS.slice(1).find(f => e >= f.t && e < f.t + 600);
    const feed = FILLS.filter(f => e >= f.t);
    const tone = t => t === "ok" ? "var(--profit)" : YELLOW;
    const tint = t => t === "ok" ? "var(--live-tint)" : "var(--cat-yield-tint)";
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "16px 20px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, "How this agent works"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "Signal entries \xB7 ", protocol), /*#__PURE__*/React.createElement("button", {
      onClick: () => setPlaying(p => !p),
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-muted)",
        background: "none",
        border: "1px solid var(--line-2)",
        borderRadius: 999,
        padding: "3px 10px",
        cursor: "pointer"
      }
    }, playing ? "Pause" : "Play"))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "8px 12px 0"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${VW} ${VH}`,
      style: {
        display: "block",
        width: "100%",
        height: "auto"
      }
    }, /*#__PURE__*/React.createElement("text", {
      x: 28,
      y: 24,
      style: {
        font: "var(--type-mono-xs)",
        fill: "var(--text-subtle)"
      }
    }, "SCREENING"), CANDS.map((c, i) => {
      const shown = e >= c.t;
      const judged = e >= c.v;
      const col = !judged ? "var(--line-2)" : c.ok ? "var(--profit)" : "var(--ink-4)";
      return /*#__PURE__*/React.createElement("g", {
        key: c.pair,
        style: {
          opacity: shown ? judged && !c.ok ? 0.4 : 1 : 0,
          transition: "opacity .4s ease"
        }
      }, /*#__PURE__*/React.createElement("rect", {
        x: 28,
        y: 40 + i * 42,
        width: 240,
        height: 34,
        rx: "4",
        fill: judged && c.ok ? "var(--live-tint)" : "var(--surface-sunken)",
        stroke: col
      }), /*#__PURE__*/React.createElement("text", {
        x: 40,
        y: 54 + i * 42,
        style: {
          font: "var(--type-mono-xs)",
          fill: judged && c.ok ? "var(--ink-1)" : "var(--text-muted)"
        }
      }, c.pair), /*#__PURE__*/React.createElement("text", {
        x: 40,
        y: 68 + i * 42,
        style: {
          font: "var(--type-mono-xs)",
          fill: "var(--text-subtle)"
        }
      }, c.meta), judged && /*#__PURE__*/React.createElement("text", {
        x: 256,
        y: 54 + i * 42,
        textAnchor: "end",
        style: {
          font: "var(--type-mono-xs)",
          fill: c.ok ? "var(--profit)" : "var(--ink-3)"
        }
      }, c.ok ? "PASS" : "SKIP · " + c.why));
    }), /*#__PURE__*/React.createElement("text", {
      x: X0,
      y: 24,
      style: {
        font: "var(--type-mono-xs)",
        fill: "var(--text-subtle)"
      }
    }, entered ? closed ? "CLOSED · +19.8%" : passSym + " / USDT · OPEN" : "AWAITING A PASS"), /*#__PURE__*/React.createElement("g", {
      style: {
        opacity: entered ? 1 : 0.25,
        transition: "opacity .5s ease"
      }
    }, /*#__PURE__*/React.createElement("line", {
      x1: X0,
      y1: yP(25),
      x2: X1,
      y2: yP(25),
      stroke: YELLOW,
      strokeWidth: "1.5",
      strokeDasharray: tpHit ? "3 6" : undefined
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 + 10,
      y: yP(25) + 4,
      style: {
        font: "var(--type-mono-xs)",
        fill: YELLOW
      }
    }, "TP1 +25%"), /*#__PURE__*/React.createElement("line", {
      x1: X0,
      y1: yP(0),
      x2: X1,
      y2: yP(0),
      stroke: "var(--line-3)",
      strokeWidth: "1"
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 + 10,
      y: yP(0) + 4,
      style: {
        font: "var(--type-mono-xs)",
        fill: "var(--text-subtle)"
      }
    }, tpHit ? "ENTRY · STOP AT B/E" : "ENTRY"), /*#__PURE__*/React.createElement("g", {
      style: {
        transform: `translateY(${yP(stopPct) - yP(-15)}px)`,
        transition: "transform .6s var(--ease-out)"
      }
    }, /*#__PURE__*/React.createElement("line", {
      x1: X0,
      y1: yP(-15),
      x2: X1,
      y2: yP(-15),
      stroke: "var(--loss)",
      strokeWidth: "1.5",
      strokeDasharray: "4 4"
    }), /*#__PURE__*/React.createElement("text", {
      x: X1 + 10,
      y: yP(-15) + 4,
      style: {
        font: "var(--type-mono-xs)",
        fill: "var(--loss)",
        opacity: tpHit ? 0 : 1,
        transition: "opacity .3s ease"
      }
    }, "STOP -15%"))), /*#__PURE__*/React.createElement("polyline", {
      points: path,
      fill: "none",
      stroke: "var(--brand)",
      strokeWidth: "1.8",
      strokeLinejoin: "round"
    }), pulse && /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: 9 + (e - pulse.t) / 600 * 26,
      fill: "none",
      stroke: tone(pulse.tone),
      strokeWidth: "1.5",
      opacity: 1 - (e - pulse.t) / 600
    }), /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: "4.5",
      fill: "var(--brand)"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: X1,
      cy: headY,
      r: "11",
      fill: "none",
      stroke: "var(--brand-line)"
    }), /*#__PURE__*/React.createElement("g", {
      style: {
        opacity: entered ? 1 : 0,
        transition: "opacity .4s ease"
      }
    }, /*#__PURE__*/React.createElement("text", {
      x: X0,
      y: 272,
      style: {
        font: "var(--type-mono-xs)",
        fill: "var(--text-subtle)"
      }
    }, "SIZE 320 USDT \xB7 SLOTS ", closed ? "2" : "3", " / 4 \xB7 HOLD ", closed ? "51" : "6", "H / 72H")))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8,
        padding: "4px 20px 0",
        flexWrap: "wrap"
      }
    }, feed.map(f => /*#__PURE__*/React.createElement("span", {
      key: f.t,
      style: {
        display: "inline-flex",
        gap: 8,
        alignItems: "baseline",
        font: "var(--type-mono-xs)",
        padding: "5px 10px",
        borderRadius: "var(--radius-sm)",
        border: `1px solid ${tint(f.tone)}`,
        background: tint(f.tone),
        color: "var(--ink-1)"
      }
    }, f.text, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, f.sub)))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 20,
        display: "grid",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, "STEP ", sceneIdx + 1, " / ", SCENES.length), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--type-card-title)"
      }
    }, scene.title), /*#__PURE__*/React.createElement("p", {
      style: {
        font: "var(--type-body-md)",
        color: "var(--text-muted)",
        maxWidth: "70ch",
        textWrap: "pretty"
      }
    }, scene.body)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${SCENES.length},1fr)`,
        gap: 6,
        padding: "0 20px 20px"
      }
    }, SCENES.map((s, i) => /*#__PURE__*/React.createElement("button", {
      key: s.t,
      onClick: () => jump(i),
      title: s.title,
      style: {
        height: 3,
        borderRadius: 999,
        border: "none",
        padding: 0,
        cursor: "pointer",
        background: i === sceneIdx ? "var(--brand)" : "var(--line-2)",
        transition: "background .3s ease"
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "1px solid var(--line-1)",
        padding: "14px 20px",
        display: "flex",
        gap: 24,
        flexWrap: "wrap",
        font: "var(--type-mono-xs)",
        color: "var(--text-subtle)"
      }
    }, /*#__PURE__*/React.createElement("span", null, "TOKENIZED US STOCKS ONLY"), /*#__PURE__*/React.createElement("span", null, "MAX 4 OPEN POSITIONS"), /*#__PURE__*/React.createElement("span", null, "TP +25% / SL -15%"), /*#__PURE__*/React.createElement("span", null, "MAX HOLD 72H")));
  }
  Object.assign(window, {
    TradeExplainer
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/TradeExplainer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/TradingDetail.jsx
try { (() => {
(function () {
  const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
  const Icon = p => {
    const C = NS().Icon;
    return C ? React.createElement(C, p) : null;
  };
  const Button = p => {
    const C = NS().Button;
    return C ? React.createElement(C, p) : null;
  };
  const Num = p => {
    const C = NS().Num;
    return C ? React.createElement(C, p) : null;
  };
  const YELLOW = "var(--cat-yield)";
  const mono = {
    font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
    color: "var(--text-subtle)",
    letterSpacing: "0.04em"
  };
  const POSITIONS = [{
    pair: "ASTER / BNB",
    id: "0x9cb1e…4444",
    age: "0d 2h 48m",
    amount: "0.0025",
    token: "BNB",
    price: "0.0000412",
    left: "half left after TP1",
    plan: ["TP1 +40% filled", "TP2 +90% pending", "STOP break-even"],
    progress: 32,
    pnl: "+$1.94",
    pnlTone: "profit",
    pct: "+28.6%",
    curve: [0, 1.4, -2.1, 3.6, 2.2, 6.4, 9.1, 7.8, 12.4, 16, 15.1, 19, 24.4, 31.2, 40.6, 36.4, 30.8, 27.2, 22.1, 19.6, 17.4, 21, 19.2, 23.4, 21.8, 25.9, 24.2, 27.4, 25.1, 28.6],
    marks: [{
      i: 0,
      kind: "entry"
    }, {
      i: 14,
      kind: "tp"
    }],
    stop: 0,
    axis: ["ENTRY 16:34", "TP1 18:46", "NOW 19:22"],
    facts: ["TP2 +90%", "TP1 +40% FILLED", "STOP AT BREAK-EVEN", "HOLD 168 / 480 MIN"]
  }, {
    pair: "LUMI / BNB",
    id: "0x7a41…c8e2",
    age: "0d 0h 41m",
    amount: "0.0050",
    token: "BNB",
    price: "0.0000238",
    left: "full size",
    plan: ["TP1 +40% pending", "TP2 +90% pending", "STOP -25%"],
    progress: 12,
    pnl: "-$0.42",
    pnlTone: "loss",
    pct: "-4.8%",
    curve: [0, -1.2, 2.4, 4.1, 2.8, -0.6, -3.4, -1.1, 1.8, 3.2, 1.4, -2.2, -5.1, -3.8, -6.4, -8.1, -6.2, -3.4, -1.8, -4.8],
    marks: [{
      i: 0,
      kind: "entry"
    }],
    stop: -25,
    axis: ["ENTRY 18:41", "", "NOW 19:22"],
    facts: ["TP2 +90%", "TP1 +40% PENDING", "STOP -25%", "HOLD 41 / 480 MIN"]
  }];
  function PositionChart({
    p
  }) {
    const w = 720,
      h = 170,
      min = -32,
      max = 100;
    const x = i => i / (p.curve.length - 1) * w;
    const y = v => h - (v - min) / (max - min) * h;
    const d = p.curve.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    return /*#__PURE__*/React.createElement("svg", {
      viewBox: `0 0 ${w} ${h}`,
      preserveAspectRatio: "none",
      style: {
        width: "100%",
        height: 180,
        display: "block"
      }
    }, /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(90),
      y2: y(90),
      stroke: YELLOW,
      strokeWidth: "1",
      strokeDasharray: "4 4",
      opacity: "0.8"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(40),
      y2: y(40),
      stroke: YELLOW,
      strokeWidth: "1",
      strokeDasharray: "3 6",
      opacity: "0.5"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "0",
      x2: w,
      y1: y(p.stop),
      y2: y(p.stop),
      stroke: p.stop === 0 ? "var(--line-3)" : "var(--loss)",
      strokeWidth: "1",
      strokeDasharray: p.stop === 0 ? undefined : "4 4",
      opacity: p.stop === 0 ? 1 : 0.4
    }), /*#__PURE__*/React.createElement("path", {
      d: d,
      fill: "none",
      stroke: "var(--brand)",
      strokeWidth: "1.6",
      vectorEffect: "non-scaling-stroke"
    }), p.marks.map(m => /*#__PURE__*/React.createElement("circle", {
      key: m.i,
      cx: x(m.i),
      cy: y(p.curve[m.i]),
      r: "4",
      fill: m.kind === "entry" ? "var(--ink-2)" : YELLOW,
      stroke: "var(--surface-card)",
      strokeWidth: "1.5"
    })));
  }
  function ChartRow({
    p
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "16px 20px 18px",
        borderBottom: "1px solid var(--line-1)",
        background: "var(--surface-sunken)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 14,
        marginBottom: 10
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, p.pair, " open position"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 999,
        background: "var(--ink-2)"
      }
    }), "ENTRY"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        display: "flex",
        alignItems: "center",
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 999,
        background: YELLOW
      }
    }), "TP FILL"), /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: "auto",
        font: "var(--weight-medium) var(--text-lg)/1 var(--font-mono)",
        color: p.pnlTone === "loss" ? "var(--loss)" : "var(--profit)"
      }
    }, p.pct)), /*#__PURE__*/React.createElement(PositionChart, {
      p: p
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginTop: 8,
        ...mono
      }
    }, p.axis.map((a, i) => /*#__PURE__*/React.createElement("span", {
      key: i
    }, a))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 18,
        flexWrap: "wrap",
        marginTop: 12,
        paddingTop: 10,
        borderTop: "1px solid var(--line-1)",
        ...mono
      }
    }, p.facts.map(f => /*#__PURE__*/React.createElement("span", {
      key: f
    }, f))));
  }
  const COLS = "minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.2fr) minmax(0,1.2fr) 64px minmax(0,0.9fr) 110px";
  function TradingDetail() {
    const [open, setOpen] = React.useState(null);
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        borderBottom: "1px solid var(--line-1)",
        height: 28
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      style: {
        marginLeft: "auto"
      },
      icon: /*#__PURE__*/React.createElement(Icon, {
        name: "refresh",
        size: 14
      })
    }, "Refresh")), /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: COLS,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Position"), /*#__PURE__*/React.createElement("span", null, "Age"), /*#__PURE__*/React.createElement("span", null, "Size"), /*#__PURE__*/React.createElement("span", null, "Exit plan"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "center",
        textAlign: "center"
      }
    }, "Chart"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end",
        textAlign: "right"
      }
    }, "Unrealised"), /*#__PURE__*/React.createElement("span", {
      style: {
        justifySelf: "end",
        textAlign: "right"
      }
    }, "Actions")), POSITIONS.map(p => /*#__PURE__*/React.createElement(React.Fragment, {
      key: p.id
    }, /*#__PURE__*/React.createElement("div", {
      className: "fl-row",
      style: {
        gridTemplateColumns: COLS,
        cursor: "default",
        alignItems: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, p.pair), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        width: 90
      }
    }, p.id)), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1.1 var(--font-mono)",
        color: "var(--text-muted)"
      }
    }, p.age), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 6,
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, p.amount, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-subtle)"
      }
    }, p.token)), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, "@ ", p.price, " BNB"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, p.left)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 5,
        alignContent: "start"
      }
    }, p.plan.map((line, i) => /*#__PURE__*/React.createElement("span", {
      key: line,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: i === 2 ? "var(--text-subtle)" : "var(--ink-1)",
        letterSpacing: "0.04em",
        whiteSpace: "nowrap"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 7,
        height: 7,
        borderRadius: 999,
        flex: "0 0 auto",
        background: i === 2 ? "var(--line-3)" : YELLOW,
        opacity: line.indexOf("pending") > -1 ? 0.4 : 1
      }
    }), line.toUpperCase()))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => setOpen(open === p.id ? null : p.id),
      "aria-label": "Chart for " + p.pair,
      "aria-pressed": open === p.id,
      style: {
        display: "grid",
        placeItems: "center",
        justifySelf: "center",
        width: 32,
        height: 32,
        padding: 0,
        borderRadius: "var(--radius-sm)",
        cursor: "pointer",
        background: open === p.id ? "var(--raised-3)" : "transparent",
        border: "1px solid " + (open === p.id ? "var(--line-3)" : "transparent"),
        color: open === p.id ? "var(--ink-1)" : "var(--text-muted)"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "yield",
      size: 25
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        justifyItems: "end",
        alignContent: "start"
      }
    }, /*#__PURE__*/React.createElement(Num, {
      value: p.pnl,
      tone: p.pnlTone,
      size: "sm"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: p.pnlTone === "loss" ? "var(--loss)" : "var(--profit)"
      }
    }, p.pct)), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        gap: 8,
        justifySelf: "end"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm"
    }, "Sell"), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: /*#__PURE__*/React.createElement(Icon, {
        name: "external",
        size: 13
      })
    }, "Tx"))), open === p.id ? /*#__PURE__*/React.createElement(ChartRow, {
      p: p
    }) : null)));
  }
  const CLOSED = [{
    pair: "BLOOM / BNB",
    id: "0x11be…7a2",
    exit: "TP2 +90%",
    held: "3h 41m",
    size: "0.0050 BNB",
    entry: "0.0000191",
    exitPx: "0.0000366",
    fees: "$0.44",
    pnl: "+$8.94",
    pnlTone: "profit",
    pct: "+91.4%"
  }, {
    pair: "LIRA / BNB",
    id: "0xc730…5aa",
    exit: "Stop -25%",
    held: "1h 12m",
    size: "0.0050 BNB",
    entry: "0.0000804",
    exitPx: "0.0000605",
    fees: "$0.29",
    pnl: "-$1.08",
    pnlTone: "loss",
    pct: "-24.8%"
  }, {
    pair: "NOVA / BNB",
    id: "0x62d1…f09",
    exit: "TP1 +40%",
    held: "2h 05m",
    size: "0.0025 BNB",
    entry: "0.0001120",
    exitPx: "0.0001570",
    fees: "$0.21",
    pnl: "+$1.86",
    pnlTone: "profit",
    pct: "+40.2%"
  }, {
    pair: "KITE / BNB",
    id: "0xab84…331",
    exit: "Max hold 480m",
    held: "8h 00m",
    size: "0.0050 BNB",
    entry: "0.0000442",
    exitPx: "0.0000469",
    fees: "$0.33",
    pnl: "+$0.28",
    pnlTone: "profit",
    pct: "+6.1%"
  }];
  function TradingClosed() {
    const cols = "minmax(0,1.3fr) minmax(0,1.1fr) minmax(0,0.9fr) minmax(0,1.2fr) minmax(0,1.2fr) minmax(0,0.8fr) minmax(0,0.9fr)";
    return /*#__PURE__*/React.createElement("section", {
      style: {
        border: "1px solid var(--border-card)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-card)",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("header", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        borderBottom: "1px solid var(--line-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, "Closed positions"), /*#__PURE__*/React.createElement("span", {
      style: {
        ...mono,
        marginLeft: "auto"
      }
    }, "38 CLOSED \xB7 64% WIN RATE \xB7 NET +$126.40")), /*#__PURE__*/React.createElement("div", {
      className: "fl-row__head",
      style: {
        gridTemplateColumns: cols
      }
    }, /*#__PURE__*/React.createElement("span", null, "Position"), /*#__PURE__*/React.createElement("span", null, "Exit reason"), /*#__PURE__*/React.createElement("span", null, "Held"), /*#__PURE__*/React.createElement("span", null, "Size"), /*#__PURE__*/React.createElement("span", null, "Entry / exit"), /*#__PURE__*/React.createElement("span", null, "Fees"), /*#__PURE__*/React.createElement("span", null, "Realised")), CLOSED.map(c => /*#__PURE__*/React.createElement("div", {
      key: c.id,
      className: "fl-row",
      style: {
        gridTemplateColumns: cols,
        cursor: "default",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)",
        color: "var(--ink-1)"
      }
    }, c.pair), /*#__PURE__*/React.createElement("a", {
      href: "https://bscscan.com",
      target: "_blank",
      rel: "noreferrer",
      style: {
        ...mono,
        display: "flex",
        gap: 4,
        alignItems: "center"
      }
    }, c.id, /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 11
    }))), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 7,
        font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)",
        color: "var(--ink-1)",
        letterSpacing: "0.04em",
        whiteSpace: "nowrap"
      }
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        width: 7,
        height: 7,
        borderRadius: 999,
        flex: "0 0 auto",
        background: c.pnlTone === "loss" ? "var(--loss)" : YELLOW
      }
    }), c.exit.toUpperCase()), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: "var(--text-muted)"
      }
    }, c.held), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-medium) var(--text-sm)/1 var(--font-mono)",
        color: "var(--ink-1)"
      }
    }, c.size), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 5
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: mono
    }, c.entry, " BNB"), /*#__PURE__*/React.createElement("span", {
      style: mono
    }, "\u2192 ", c.exitPx, " BNB")), /*#__PURE__*/React.createElement(Num, {
      value: c.fees,
      tone: "flat",
      size: "sm"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        display: "grid",
        gap: 4,
        justifyItems: "start"
      }
    }, /*#__PURE__*/React.createElement(Num, {
      value: c.pnl,
      tone: c.pnlTone,
      size: "sm"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)",
        color: c.pnlTone === "loss" ? "var(--loss)" : "var(--profit)"
      }
    }, c.pct)))));
  }
  Object.assign(window, {
    TradingDetail,
    TradingClosed
  });
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/TradingDetail.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/data.js
try { (() => {
const AGENTS = [{
  id: "grid-keeper",
  name: "Grid Keeper",
  categoryId: "grid",
  protocol: "PancakeSwap v3",
  tier: "verified",
  status: "live",
  tagline: "A wider, slower grid for people who trade less often.",
  metricValue: "+18.2%",
  metricTone: "profit",
  hiredCount: 412,
  price: "$12",
  priceUnit: "per month",
  pair: "BNB / USDT",
  dailyCap: "500 USDT",
  series: [0, 18, 12, 44, 38, 70, 96, 88, 132, 160, 151, 190, 214, 240, 284],
  metrics: [{
    label: "30d PnL",
    value: "+18.2%",
    tone: "profit",
    note: "net of fees"
  }, {
    label: "Trades / week",
    value: "126",
    note: "median 18 per day"
  }, {
    label: "Max drawdown",
    value: "-4.1%",
    tone: "loss",
    note: "worst 30d window"
  }, {
    label: "Running since",
    value: "412d",
    note: "no manual stops"
  }],
  activity: [{
    title: "Bought 0.42 BNB at grid level 3",
    detail: "Filled at $612.40 · fee $0.18",
    time: "4m ago",
    txHash: "0x8f2a…c41",
    icon: "activate",
    tone: "live"
  }, {
    title: "Sold 0.31 BNB at grid level 6",
    detail: "Filled at $631.10 · realized +$5.82",
    time: "22m ago",
    txHash: "0x4b71…9de",
    icon: "payment",
    tone: "live"
  }, {
    title: "Refilled the buy ladder",
    detail: "12 levels armed between $598 and $624",
    time: "1h ago",
    txHash: "0x22cd…f04",
    icon: "grid-trading"
  }, {
    title: "Skipped a trade",
    detail: "Slippage above your 0.75% limit",
    time: "3h ago",
    icon: "revoke",
    tone: "danger"
  }],
  statusLine: "12 buy levels armed · BNB/USDT"
}, {
  id: "ladder-bnb",
  name: "Ladder BNB",
  categoryId: "grid",
  protocol: "PancakeSwap v3",
  tier: "verified",
  status: "live",
  tagline: "Places a ladder of buy and sell orders around $BNB.",
  metricValue: "+6.4%",
  metricTone: "profit",
  hiredCount: 128,
  price: "$9",
  priceUnit: "per month"
}, {
  id: "range-pilot",
  name: "Range Pilot",
  categoryId: "lp",
  protocol: "PancakeSwap v3",
  tier: "verified",
  status: "live",
  tagline: "Moves your liquidity back into range when the price drifts away.",
  metricValue: "+$412 vs -$96 IL",
  metricTone: "profit",
  hiredCount: 96,
  price: "0.8%",
  priceUnit: "performance fee",
  statusLine: "In range · $598 – $648 · rebalanced 2h ago"
}, {
  id: "aegis-lp",
  name: "Aegis LP",
  categoryId: "lp",
  protocol: "PancakeSwap v3",
  tier: "registry",
  status: "paused",
  explainer: "compound",
  tagline: "Collects fees earns and adds them back into the same position.",
  metricValue: "+$180 vs -$40 IL",
  metricTone: "profit",
  hiredCount: 64,
  price: "1.0%",
  priceUnit: "performance fee"
}, {
  id: "yield-router",
  name: "AI Stocks Trader",
  categoryId: "trading",
  protocol: "PancakeSwap v3",
  relatedProtocols: ["bstocks"],
  tier: "verified",
  status: "live",
  explainer: "trade",
  custody: ["altana", "agentic-wallet"],
  tagline: "Screens tokenized US stocks and manages entries.",
  metricValue: "14.2%",
  metricTone: "profit",
  hiredCount: 289,
  price: "10%",
  priceUnit: "of profit",
  pair: "NVDAB / USDT",
  dailyCap: "500 USDT",
  metrics: [{
    label: "30d PnL",
    value: "+14.2%",
    tone: "profit",
    note: "net of fees"
  }, {
    label: "Trades / week",
    value: "48",
    note: "median 7 per day"
  }, {
    label: "Win rate",
    value: "64%",
    note: "38 trades"
  }, {
    label: "Fee",
    value: "10%",
    note: "of profit"
  }],
  statusLine: "2 of 3 positions open · last entry 41m ago"
}, {
  id: "vector-trader",
  name: "Tradfi Recurring Buy",
  categoryId: "trading",
  protocol: "PancakeSwap v3",
  relatedProtocols: ["bstocks"],
  tier: "verified",
  status: "live",
  explainer: "schedule",
  tagline: "Buys a fixed amount of one tokenized stock on a set frequency.",
  metricValue: "14.2%",
  metricTone: "profit",
  hiredCount: 156,
  price: "0 Fees",
  priceUnit: "this month"
}, {
  id: "atlas-trader",
  name: "Auto DCA Agent",
  categoryId: "trading",
  protocol: "PancakeSwap v3",
  relatedProtocols: ["bstocks"],
  tier: "verified",
  status: "live",
  explainer: "dca",
  tagline: "Buys a fixed amount on a schedule, or on every dip.",
  metricValue: "14.2%",
  metricTone: "profit",
  hiredCount: 203,
  price: "0 Fees",
  priceUnit: "this month"
}, {
  id: "smart-portfolio",
  name: "Smart Portfolio Agent",
  categoryId: "trading",
  protocol: "PancakeSwap v3",
  relatedProtocols: ["bstocks"],
  tier: "verified",
  status: "live",
  explainer: "smart",
  tagline: "Holds a weighted basket and rebalances back to target.",
  metricValue: "14.2%",
  metricTone: "profit",
  hiredCount: 74,
  price: "0 Fees",
  priceUnit: "this month"
}, {
  id: "health-guard",
  name: "Health Guard",
  categoryId: "health",
  protocol: "Venus",
  tier: "verified",
  status: "live",
  explainer: "lending",
  tagline: "Repays your debt from a reserve before liquidation.",
  metricValue: "—",
  metricTone: "flat",
  metricLabel: "RESCUES (NOT TRACKED)",
  hiredCount: 0,
  price: "0 Fees",
  priceUnit: "this month"
}];
const HIRED = [{
  id: "grid-keeper",
  value: "+$284.10",
  valueSub: "since 12 Jun",
  status: "live"
}, {
  id: "yield-router",
  value: "+$126.40",
  valueSub: "since 12 Jun",
  status: "live",
  statusLine: "2 of 3 positions open · last entry 41m ago"
}, {
  id: "sigma-trader-live",
  name: "AI Stocks Trader",
  categoryId: "trading",
  detail: "AiTradeDetail",
  value: "+12.84 USDT",
  valueTone: "profit",
  valueSub: "since 14 Jun",
  status: "live",
  statusLine: "AI Trade · 2 of 3 positions open · session 6d 4h left"
}, {
  id: "schedule-nvdab",
  name: "Schedule buy · SPCXB",
  categoryId: "trading",
  detail: "ScheduleDetail",
  value: "+3.94 USDT",
  valueTone: "profit",
  valueSub: "7 of 20 buys",
  status: "live",
  statusLine: "Schedule buy · next buy in 14h 22m · 3 postponed"
}, {
  id: "dca-spcxb",
  name: "Auto DCA · SPCXB",
  categoryId: "trading",
  detail: "DcaDetail",
  value: "+11.85 USDT",
  valueTone: "profit",
  valueSub: "6 rounds closed",
  status: "live",
  statusLine: "Auto DCA · round 7 · base + 2 of 8 DCA orders filled"
}, {
  id: "health-guard",
  value: "+$0.00",
  valueTone: "flat",
  valueSub: "guarding $3,100",
  warning: true
}, {
  id: "range-pilot",
  value: "-$18.20",
  valueSub: "14 d",
  status: "paused",
  statusLine: "Paused by you · position left in range"
}, {
  id: "smart-portfolio",
  name: "Smart Portfolio · 5 bStocks",
  categoryId: "trading",
  detail: "SmartPortfolioDetail",
  protocol: "PancakeSwap v3",
  relatedProtocols: ["bstocks"],
  tier: "verified",
  status: "live",
  explainer: "smart",
  tagline: "Holds a weighted basket and rebalances back to target.",
  value: "+83.41 USDT",
  valueTone: "profit",
  valueSub: "since 12 Sep",
  statusLine: "Inside ±5% band · next check in 22h",
  metricValue: "14.2%",
  metricTone: "profit",
  hiredCount: 74,
  price: "0 Fees",
  priceUnit: "this month"
}, {
  id: "lp-finder",
  name: "LP Finder",
  categoryId: "lp",
  protocol: "PancakeSwap v3",
  value: "-$4.20",
  valueSub: "14 d",
  status: "paused",
  statusLine: "Paused by you · position left in range"
}];
const SORTS = ["Most hired", "Best 30d PnL", "Newest", "Lowest fee"];
Object.assign(window, {
  AGENTS,
  HIRED,
  SORTS
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/data.js", error: String((e && e.message) || e) }); }

// ui_kits/marketplace/logo-data.js
try { (() => {
window.LOGO_MARK = "iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAYAAAA9zQYyAAA850lEQVR4nO29d3hc13Xu/a69z5ne0DsIgp0gKUqkJFoNULWqpTgGLctWZNmOFNtJnMTJF+XmuRdEbpzrm+LEcUki924DlqxmNUomoUaxSmIvAEiA6GUATJ9zzt7r+2MGlOPrQtlKzHJ+zzMCNADPDGZebLx7tQ24uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4nGfQb/sJnOkwd4it2CraUMlv3tv+G1+3+y18bwUOUBs2KSLiX/nNv4AO7hBb0SYq0fYrrzGBrdSDNoXf4PFczkCYO8Rv+zm8HXQwnxM/x+lg/LafwJlKF7dLok71jdfXX9hQV3N31qI6DTCTJDCBSbLDBCIAwmClBUkp4SgiJhCzZCVMAARNgh02SGkJCAmGAEOw1kQQBIZgEAMggAUUAEECAooZTCGfOTk8NfUPDyz615MdHR3U2dmpT/fn6GAWnUT63Tu+0ywXtNybZ89SGywUJAiKFEuhiTQxMwNEZJKQep934NDfP7HutiwAnE0rtSvon0MXt8uN1K2eGLjm/obKks9HfEHDhIQNhoABGxIEAS6+fBoCgEQegIQBDQM2CBImMiA4kJDwQkFCwYCCAQZBF4SNebUw3lxIqXhlggMPTNis6wC8u2VTi0Dn6f0c82K+u/fZm1Gz6HtOoD5CEDAgoUAo/gpBAZj/DdHQIIh3Zx1NIOpoZTZ6AOc3flH/m3AF/TPMi/mZk63vWVBb9u8sSE+nEtaz+6dFQ4mPj0/bqIr4MZ5UmEprSCEAEsg5QHOZDydnLBjkQSRoonfSoiWVYSaPxNERC6ZpkIIsCJmJmQiABDOBCUBR3EQEx2H4JDhvKb7+skYZjfou6OiA2EgbFRhU1OMvpIM7xCaAj+39YbNZU/8DDkRDo8f3W0NHjxMgSUNAA8hbNoSQkIbJ2lHkKylRNZddKbXffyUAtAG657/2JX9bcQX9U3QwRDtW8jdfXlNZXhr9YlQY+nt7TvDMnGUem7aQzfuxcyiDlZVhHJnMYWDWgseQSFiMFZUhLIxofP+1Efxl60Js7o/jwFgeF9UH8J09IxhLOQAZsBVgCEnMggurIoGZAJr/CNgKqCoLoKTMg6G+jGq/ZolUTjbe2QlmZjqdzWELNhER6Q8O93SEAlWhvbu2W6+8vN20NTELKaDAYKCxsooSmSzPJNIASwrX1KD2siulVjwMAAfPssCBK+ifog2tgqjTeWHyun+tCvgr+qbm7MGptBH0ehDxGfB7DIR9BgU8kkM+iYjfgBQCpkm4Z10V/unFYXxgXQ00Aa+Npelvb1jCLx5PYDbvUCzg4ZwS+MDFS7CishQ5BgABMBdWbCIwCMyAYoEpJ4VvPXcMH79pOVf5A7R/ePRrAHgrNhn4FRago6NDbCRSv7Pls/Xhslh7Ij6gX9u5Q/qiAVRH/ZTNEPyBIPIpi+6++z18cmgI3330eShHcGVzMwmAjOnJpwBgYutWV9BnI8ztkqjb2Tx49V0Ly0vfe3hq1n5i17AM+DwQBDjMYGYozayYQQAkCeQcxl1rK7H56AwMAayvC+B/bh7CX1xVj8MTabw0MAePELymvhQ3XdSILz5/DM/tO8lSSjAJgItCxpuCJhIYimdxVXO52rC01uydGX3t8Yce/UoHd4irqVP9yh9mU5vApk6O9S+4Peqt8L+2/SfW1ZevMWbTGSxdUodDh2d51doWPP3USyxA8Pn9ABOIBJcuaZb59NRsZufWZwGgp63tVz/eGYQraBSsBtClu7a3VFeWhf7FAPQbJ2ZEylGICsL8O8oMEAiW0riiOYKQxwefITCcsHhL3yz9zTsX4AvbxnDbihLSWvMP902iMuzHRMJGfZkfKyoDSKQtTGYdUgoMkmAGAAIXPa0pJGBIVAc8/P5rmzmeT6vJk6Mfe/oTvfkP/fFBiTf3b7+ENg0Ch+KxO2zOY3holKbiPiTTeQyfnMVszsbQyBQmU1kaGh/HoX1H2clbKKmu0+HKGrJGejfvfv+fT7Uzy24iV9BnGwWrQc7L0zd8oTYQrHjmyLCdzjqGR4r/vPMigMHkkcRbj83i0EQOHkNiLK3oE5fX49XBJDQz1teG+O96Rqkk4OGsrSkW9vCx+Az+9uEE4lkL1y+t4SuXNCClit4ZAooJHmnieDyF7754GB+8oUmV+MPmgZMnPv3ABV9+tWNLh7GROn9ltKGjo0N0Euk7n/1cbSAS3jAxPsTxuYRAPo+SUBShaJhzMxmKlZQgbjm8/cAxOrj3KCBNlC1cAAEmOT3WDQadbXYDcAV9ymo82X/lPYtKo+9+YzxuP7N/zFhZGwWB4DEEsvb8okgACFoDXtPA9Ssq4BECFSEPYl4D/7FjHJuuW4DufdMAMfs9JlJ55qYKL2bmLBwYzmJtfQyti6L0xP6TLE0DmgVQXJ09wkDvVAo3rChXly6uMgdmR984vP/RTV3cJTdi4+mtlEW7Ee2tviUoy0KDfUftrG3LO2+4HOmEhWWLm/HSG31Ye+EFOPHDJ+E1vSCvhwwWqmzJIiOXnorHD+94HmvAPXx22Q3gPBd0wWqs5K9tX1ldXxX7RwWl+seTwmGG35AYS+QxlbHRUhMFsyrImcB5xfBIQlPMBykLuZHPbxuhjWvKMBDP4dBkBl7ToMZSP4Mk7RtOsGCJ0oCB9tXl+OaOkzg4mYPPlGAmAgkmELKKUe318PuuWop4LqWGBwf+4HM39+av5G75q8J0b1KwG/54rN2BhYGhEXh9Pry6/xhgESan0zg6NoXhiRloMDyCwLbDkepqHaqoFrnR3mcObvxk/Gy0G8B5LuhTUY2J679QEwiUd79x3MlktfSaEpoZsYCJsN9TSKIRoMHwSoF9YykoTdgzlAYJQtphWl4RwqoKP/7hpTEuCwkRTztZQfAZgtiyNWwG7rmoCq+PJNE3k0Vd1AtLAQAxIMAkQBmH7r+2ySkLBMz9Q/3/+MAF33m1g0/PagBv2o3fe+Vv6wKR6OVjY8Mcn5uTQhqwMw6SloPeiV7y+YI0NjXMF69aVdjtWjbKmxYQgYmnpx4Czk67AQDnTY7/Z2Ful1dTj/PjvsvvWlwRffeR2Vn75d4J6fdIgAHFjGXVQb64Icq2UhAEKA2QAHKOBhGhLGSgJGgg5jdx5wXl6No7qTwRIaRtfUNp/YL0CiKwzimN5ZUBRH0Gnjg0TT4JxFN5KM3QzCBizKQt3LC8XF26qNwYnB3bP/rcj/9nF3fJTTiNqMY8m9oEGBSoXXFTUJYFTvQP2xnHoZxtYUl9LSpjMZgeLzsaXFVViaaaWrx+6CgZoTDHFjcbueTkdHrXq88D4LMtujHPeSloLkY1vtWzrqappuRfM46tBseTZEgBryE4nslj18lZvNAbxxde7EfY6ymIGSiEt0CFrAQI02kHty4vxf6RpD6etqQ/b/cjnf4LsFymHYAAchSjLGDgyFQGacvh2y5YwH/2zlXg4jUztsLCqJfbL6/neD6DieHhj3beO5ADugt7xtOmaDeikXdrODg+MEIl4RCCpgd524ZSqhDndhxcuWo1Xt13CHnLRrSiTAXLq0HJuc1v3Puns+3M8myq3/hpzktBA+1ERLxgRem/1/iDZY+8NqSH4lnhMyVspVEV8aK5LIi6qA+XLCiFVVyRqVBLVEhSEyFlaaysDKA+bPKPj85yiU+Qlcrfpc1YqemXTdrRGgCB6NQvRHnAixULg1jUGMSq2hgytgNyGPdc1aBK/X5jbGz8s3+y6nsvbeEOYyN1n/YqyczUSaTvfO5TVYFQ8IrpxASGJiZFe9sVuGTZYmRzeUhhwMpkccXKlRibiuPk1DRISC5tbCCCBs1Nd+MsthvAeSjoYlRDPdl/5T3NFdF3DWVT9o4TkzLgkQAARzFdWB/FrS2VvLYuiPdcWANLKQgUBJl3NCvNAAOSgNuWl+CHeyedUNQw7Lncv27/w0PbHYnbyBAsAFVQBp/6r8cgHBmP4+RcAoYEEhkbt6yuUBc1lZkDs2MH3nj0Sw90cZdseytWA8AmbJUAqKK5+YawURKempu0NSk6OT6OsbkZNoRENm+hsaqaamIxvHzwMEyfH4aQXLJooZFPTU2l9/ec1XYDOM8EPZ9A+cLTLQ0LaqKfyTqWOjo4K3ymJEMSEjkHr5yYxot9U/i3l/rphb44/vH5Ywh6JBRrGBL4xOVNaFtUitFkHu9eXY7XhpNq3LI8Ztbea0/M/BUAUoKuKUSYQSAmAkixhkcKDM5ksDzqhzev8HLfBNZWhfC7l9ZgJpdWUyMTH/7cJ5BvxwF+a1YDaMEkA+BwrOQOBc3jo6MwTAPjMzNIpLMkhACgsGphE7+w/yCR6YGybYqUlepweTXL5Nzzuzc+MHc22w3gPBN0MYHCa9bXfK7eFyp95sCoPjKRFAHTgOUwqkJerK6JoCzgxfKqMGqjPqypiSGvNAQRKc14aN8IevqnsKExgnKfwT/pn6GYB5l8Ov+B3Z2jmScOXN1Y4petVlYxgYUA2NaaS3yETN7C+voQmVYen3rsCHxE+EhbvYp4PcbExNg//mHL97dv2dJhEJ1+vTMAgJk20kZ11xMPlPgj/qsmJkdpcnpGGgbBKyVMIaC1Jo80kclmaDaTY8MwoC2bSxc0EoPJmpz8Ic5yuwGcR4Kej2psPn7VXYvKorf3pebs5w6OGiG/BMCwFKO5Ioirl1bykoogWheXY2l5kK5bXlHw0MXrnEzkKWBK3LyiHN17x1U4IqWVsR549Y+O7AOAwZx5J/llAKwVA6Q0U5nPwIa6APaNJHHvujL+1u5xSloO2i+qVGvqS4yBmYl9T/75N/5XF3fJtra3ZjUAoGPrJgkApUuWXh2S0fL+3pNOXjkkiMDMxfJUwZpBJAhSEGmtYZomlyxeJPOJiXjqycfPersBnCeCnrca33r1kvrqqvBnAehH9pwUOeVAEiFna+wajNOLvdP44ou99PLxafzbS8ex+cgUPr35CMJeAxpcCN0p5r++cQnGUrYaty1TZpxnXrrvyOfQAcF8j2/O0vfHkwoMiIApkM7b/OH15Xho3zRuWhHDrqEEXh9N4+KaEN9xcRUmsrN6sK//I93dsND9VqMaBVraNjEAhMtLbyMQHx8eZcMoVPIV9rCFYioQmIiYSUBZDiLl5SpcXsWUSjy3768+PXO22w3gPBH0vNVYtCT8hRp/sLynb0ztH5kRAVPCKyWWVUVYscayyhDW1MZQHfajpTqCuqgPa+tisAqWg5kBryQcHE3q3SOzwq/UhOnwvV3cLvE30EczkzfPMBYmUpZqLvGKaj+wMCIwlszBaxKaYyZ+eCCOar+Be6+qVkFTGpNTU3//yYuf3dGxpcPYuPH0oxqnYNBGItX+T+1+f8B/7Ux2itJOSkohi6FFAEVZF0RNIBCzUihraiIGkx2feBjngN0AzoNM4ZYtrcbV1OM8N9D6wfrSyLsysKy9J6cNKQBTCt45NE23r2qgpeVhXloZpEReY+/wHNbUxXBsMsWr66L0ozfGir0kDEMQvr5tgMNhUxqW+tgzH+sd3VAiPGCosQR99EQ8DynBQa/g0UQWa2qC+OquKXRc34B/6BmDUoz3rK9Qa2qj5rGZ8X0vPPX9/9XF7XLjW4xqzNOFLrERG1XdrVdfHvFFG147eFQp0kLMS1gQF9boorw1SDOT6fHo0sXNhpWaitOrmzfjHLAbwDku6A6GaMNW9eCWNfU1leHPWFqpXcemhM8QBACGFEjkbHz51X5YDtPiiiAqQn6MzeUxNJdDxtI4NJZGwGMAUNCaQYCKlngMJK1v/+RjvQ917F/p6Vx10No+c/3akwm+5tDJtC73S9k3maMb31HG39gzgQ+uK8ezR2ZxbCaHd9RGcfv6ckxkU3q4d/zDD94P+7oSSGx861YDAA6gggAgWFL2OwZM9A2OK49pCF3M2hCItNJcVV4CmwwoBiulKVJWoYOllZQf6d3y6u93nrW1Gz/LOW055q1Gy6rq/6jzBUtePjbO+0bjImAW/hznHQdKa3gkIeo3MTSbxY6BOIbmcnhteA698TS2DcaxuDzAeUehIerTccuSOmOftJPWH3V0QNzW4mcA8ErzI8dTjkjlHXXf5XX0zbuW8pb+WTSXehE0iZ88NoPagIl7Wqsdv2HKyfj0pz9+ydM7t2xp/fWsRgHqFNc4rR2tvnAkePN4YhrDkzPSNIt11gwwg71eH3YcOAY4jJA/hHw6xxULF6JgN6bO+mTKT3POCno+qvHk8cs+2lweuXkgk7Ke2TcsQ14JQeCsrdC2uAp/cc0K+E0DttIwpYDflDAlIewxkLEV7mipxqHxNF1UF+F9oylO5CwyHP3hnj8dmN3a1irW0277/7y4uiSr5cbtx5LsNSAbyr0YzdjYN5rGe1aV4Kt7JggMbFxXrlZURcyTc1P7Dnzph51d3C7b2np+7VWxnbsEmLHmd991acQbberrHVYZZZMUAsQodsEAQhoYnU1iaeMi7DraC8Pn5ZLmJsNKTs7qPVuewzliN4BzVNDztRpff2ndogXVJX8PsDoxMSeTVh4eKeBoJr8pcOXiCqwsj6GlOoK8UygP1cU//ElLYVFJiIKmB2lLwW9ItX1izghp/qdnf793c2sHjE1the+9bnXtxoyUFYdGUqqhxEsnxzL8v57oxx9dXoMnj8xgcM7CZY0RvmVtBabyaTU2Nvbhzk5Y6MavFdWYZ2XRbpRW19xiwofegQklhCCAi5s/gARRKpPBDesvwdGhYYxPzaC0qkr7SyoZyeTzO+/5H9PnQnRjnnNS0Fu3FqzGshVlD1b7/KGXj4/x4FRKBDwGlC4UFTmakbE1bDASOQdCoCACKmymhACuW1rBO4dnsWFBTD16dMIMOLz/6Gu9f93eBdmzCaoNWxUAMnze+/afzMJymD5wUSU/tG8S6+rCcLTCc/2zVB/y4e4ra7QppTEyPv13H1r+/M4t/BtZDQBAJ9rUuvvWmf6w/11T1hwGJ+PCY0pmXWwXI0Iun8fqpoWQJLCz7wRMrxcljQugwWTPxs8puwGcg4JmbpdXX93jPHXi8o/Xl4auycG29w3OSP6pBYgAOJrx+L4h7BicwoGxWQRNE1nbQcZ2MJ7K4faVNdg9NIeL6iK8pXca2Zzt6Dzf2/s55AGgC+2CiPhbB95xjd/0XfST/dOqMeYR2weSNJtVuHl5DF/fMwEJgfdeXKkWl4aMwbmZN/7hU4/97y5ul1fj17caANDe1SVBxFfc97sXhX2hpcf7R1Qybwkp5uMxhRi07VGori3BC3v3w/R6YJoGlyxqNuzU1Kzetf2cshvAOSZoZgghfqi+um3tkgUVsf+bV8p58eiYNCVQiGvMFwkxPFJgbC5Do3NZSCKkbQdNpWFcVFeK9jUNyDsMKYC8pdWhRMYIONTx3B/072rtgNG9EWp+XGNTXelHHSERNAxdHvagL57Hn11Vh+69U5hIK1zWGOPrV5diMp914kMz9+1+EDa6gdPvQPn5rGwv2o262luCCNHRE+OKBZGAIICK1kmADOIte/YhqzRIaYTKyrW/pIIpObdl5z1/dE7ZDeAcC9ttRatg7tErl1d8qS4QDD58eMDuHZumUr8fzKf+CgMoSNs0JHsMQVlHYV1DGW5ZWYvRhIV0XmNL7ySuW1yhvrJ3yAxYtPXHH+n9P60drUZPZ4/q6IAg6lb/snllY8DjvXl61uE7L6ySEAJh0+SevjjtHE6iLuTHB66odgwY5tjk1N+8f9WzO7Zwq3E1df/Go7U2oU11AsIfDdwyq1I4MRYXHsNAMp/niM9HPsOENAWcnEImZ8MwTdiWQkl9Ixig3MzUw2drI+wv45wR9HwC5enjV/5JcyzaejyVtJ/eP2isrY8Wu0LmrYYGM3GhUp+LiWFgTU2Uv7r9OB2eSEMx4U+vWqwfPTAudE6nVEZ9GAC3oUf3ANy2qVV2dvbopSvq7672h/1//dxhe99wwvB5DNhaEAsisMAHLq11FsTC5om5mTe+/+VHP8XcLgm/mW8GCmO+iEj/yfa/WRn2hi44eGJMz2RzgqSJDQubMZFOYY6zYC2hFRMJyY5W8Hi9XLK42bTTU7Pct/dptJydjbC/jHPCcjB3iGuu6XEe27tueWNV5FOWVuqx1wdkvlirQYUaBjCAReURXlEVBRditFDM8BsGut4YQjxjwW9KfOCiRhwZS+vhTF7KPP358x8b7G/taDU6O6HBoDb0qBs/C29lafiDB2dSeH0oKciQyDgMSwOJLOOOVVXcuqKEp62sMzUev7+7E1b322A1CrQJAChrqrslJCLyaN+Ek7UVNZeXYeOVV+Da1RfCKw3YDhe8FgkoWyFcWqaDpVVQszM9u991/9S5ZjeAc2GFZhBwkJhB1Q2lX6ryBwPP9g46h8anRdhrQDGTILDWTKYgLKsKI+zzUuC1QSiFot9keIgoaTtYWR1Fud+rHjo8anrz4qkf39/3H61bYPRc3eMA85vBbvXYiRuv8Pt9i4ZnM/YtLTVkGEIDBKUJNTE/XbaqzGIYvqGJ8c67lm3e/nZZDeCU3UAg5L99TmfRNzIthBSIBAKsQQgEfTANDzPysBwFJhOsNMoXNBVS4Il4wW7g3LIbwDkg6C1olUTdzrPHr/rrhbHYFSeSSfu5QyeNoFciaxcG3WoueGcNRt9kmgyRR9ZRiAjP/GgCKA14pMT1i6v013cPCWFhJpvL/z4Y1LPpzWlFFVsnCABKAv7SIHzUXGOaLTXl0MVOw8JUTwZD+o6NTzze3vD4/367rAbwpt34xLa/bAr6/BcdOznOU+msCPl8ODw0SgMTk/zasSHMZXMkAfiDQUzMZuDzejhaiG7MhQ/teRorzz27AZzlgu7qapdXU7fz/T1rL2isCnfkoZwf7TkuNRSChomspWFr5qBBnHc0lAYdHJuFJAEmhtIMxQxDCCQsm99/4QLadmJWT+ct06v4o09/dGi4vQyyu/PUNDC0tfUoZtB3900+Bw/9GFquGAc7RELw/HBQwclMNv/EHz/w2N8xnyqqeJv+tLcJUKeuXNB8U0REfYf7+m1FkD4pOJmx6aFd2zCb0pjJZtGyaDGb/jBNj4+htnmJ9sUqpTXRv3Xz735s4lyp3fhZzlpBF+clorUDxsKmii9V+gPm08cGnd7JOK1ZWImJmRTyTg6LyiLom0zhyGSCiAiX1Jejp38czEDU70HIa2IybaF1cSWZJJ1to3HTb9G3H/vQ8R+0drQa3Rt7/pNNeDOz99IMgFtReA1/WqyEn5oOSt8g+pmv/0ZsQpvuZMAT8t+eYRu9I3GYhixW0xHCfh9SVh6+VBDL6xfhO8+9glDEh6qliwr1don4w2A+56Ib85y1m8KtW1slUbf6q3su72wuiV3cn0zazx0cktGACct2MJ3O4YLaMgQ9HhycmKOM4+D6pTUYTmRxcGIOXtPAjctqeUvvJMoCXlyxoFJ17R8xDJuHc3HrEx0M0bPpFyc/mEFcGOjsAKRQGISvADhEhC3cauDNIMrbQkdHwW586JGP14YCgSuOj07xRCIjTcOA7TCFvAYubl6C2ekMbr7kYvS8dgAwCQuaa9hTVWM4mZmUd+DYMyDinq1b31qb11nCWSnormI28Os7L7iksSb6QA7KefS144bFDsCEsZkUAh4DVzRV4/GDg6RYo7k0jKaSMD97bBQawDuX1uLYRIr2DM/g7vVN/OyRCU7lbaI8PvzsJ4fiB7t/+ZT8YuSkEP4rzN8/dWNmXE09zttnM4oUB8k0XXjBDTFZFjzUO2krEmRIiUwui9s3rONte49jZd1CjMbn0HtyiC5Y3gzL9mlfrJJ0NvXST667a7yDWeAtnNNyNnHWCZoZ1A7gng74li+u+FKVLyhe7B1B3/QsBT0GNAPxTB43L2vEywMTPJezIIXAO5fW46nDI5SxHSwpj6I6FMD33jjJt6+qRzKj1J7JOdOnxWd/fN+JZ1q3FLKBp/uUfs7tv4QWTDII7I/5b8+DcXRoCpZ2MDGboMuXLoGVZwxMz2FZYxM9tX0XXbxmNXIJG9ofg0cY0NNTj4BBW8/C9/10Oet+sHmrcee9V/7t4lhsTX8i4Ty1b1B6jIIDSOQsbFhQhayt8cZonBjg6xbX4vhMivumkwiYJm5YXIMfvD6IxliA1teVqh8eGjYDDg7GtH6gvQuyp+20xfzfBhc7u9/3nfvKAwFf28l4HGOzGfm+d1yKy5cs5pbGRjy+4zW67ZINeGzbDq6pquaGiio+0D/E1SuWGfn0VDY0uP8pELhn06ZzcnUGzjJBz1uNrtfXXdFUFf2zDJTzo93HZdBjoCIYpJytURUJcktlCZ45MgRJhEVlYdRFg/z8sVECgJuW1mHf6Bwfn0njrosa9eMHR5HLOU5Qy9/7xr0DOQBvY0Ti7WNTobObFr1jzTUlRnnsjUOjdkU0QrdctI7vfmcbfvTKbmxY2YJjIxMYn0vi2vUXo2fPPkSqqrWvvIacVGL7c9ffM4hz2G4AZ5OgGdSOldzxWE2gcUHpl8p9AXqpdxT7x6Zx57pmfLJ1Fd978TJ88KJl2NI3hrxyYAiB6xbX4ccHhyltKaytLUfIY+Lh/cP0njUNODmd0wdmkoZf0abvfrBv933/AbOrvZAp/81vfNo3FG/MTB0dHaJwetB/ptjZzeGSyG0KgntH4jyVzmBgbpy6el6F1xNAY1kNnt+5h2657DIcGRzF9NQsahY1M0EAyfjDIKD1bHrPfw3OmrBdIYHS6Wweavvg4lhsee9cwn7+0LAR8hmYSufxUnoCj+wbgEGSFGtkbUb7mgbeNzpHJ2ZSKPH70LqwCp9/uQ+ramJYURlVX9jRb/osbH343oFPAcCD98N+8P636xm/9ajYqbqpwnFXb552Nd/Z3fWxUCAYuHY0NUPDUykpgwa69m7DoUNxfOiGm/kbz72E5UuWkSm92HlkL3yRGIcbGo18Np6T/YeeAAPnst0AziJBt6FNAz2Ihr13OQA//voAWdqB15B45I1BmIYgU0pIEuw4Gpc2VsInDbxwfJwECb59VT1ePjGFZN7B729YyA/vGxaZjJ2sFfKv3vedpeWcsSUFciqMMGxT/xw1hv6fe1LJwkdvzE95JRnJFBAOwfBJDiMM2/BTzskyEIZjOHTqGqEQkAJCoRDsrEXp4n3erEWRhU3e9OT+WSJKzD/OfGf3oguXXREzS2r2HOhTiZwtLl5VhQNHp3HzxRvw6pF+5BxFl6xciYde2EEkTA6XlLC/soZy4yd2bXvn7x0HswCRK+jfNswgok7991tWVkcC3gsOxGepf3pO+DwCAcPA+9YvZq25eDQaM4ojbL/92nEAwKWNFdAK+EnvODYsqMCJmQzeGJ6juy9pNq9dXf+j6ZxtShKsQVSYMjRfzSSgTx2IKYhJMLMgBkGTwQ4kgwQceEnBgIZEHj4wmXDIBws+ciDYZg9s8kKxSXkYUMILDWIbHjgMoUDsQEITkQPDjNWtit87cu2NX6u942AHd4j5zu5ISfRWARP7+yZ0eVVADI3Porm0Fh7Ti1f3HaT33HAzXt1/DGlHgzRQ0tigJQREeu4RoGA3ek7r0KGzl7NC0EC7ALrV4rro+pjhDfUMjyoiTY4WuL2lCU8eGaKTcykYJE/VVORsDUlEhhC8uDyMzUfG4DMliAgzGYfqo0Gsri/xjqfz1Y4q9hIKQLM41VzKzCj0ZjEYqliGSlAgKGgoFIaj24TiUcMSeRbQJGABsBjQJGGzgMUEDYYNQBFDM2DBAZOE0oDFCpoJCBoqHKhp8AYz7wXQMYrb5INivd3acY8vEA7cNJ5LYGg6JXRAgNKCL7+shR586nlceuE6zKZyODoyzp5gCCrvcKyp0bDzczafOPAEAJzrYgbOEkFvRaEgqDTiv1xCYHg2qXOOku9e0YihuTQOT8yiLOiF5QC60CELUwgQCYZmStsOHGYIElAMeE3JibxDf//sEXaUZkBAMzEIpDUxo7AKF8bCEWkWBbGBYOvC5woGHF1IBua1WZi9rASEDECzIE2SFTywFcHRBCm8UJrAJMFkgDUBJOEwgSAAYSCXzqPt+stVywXVUlkYBwDvsQkBBta1r14f8USbdx4YVmlHCZWw+X1XvgM/ef0ggsEoLa5rwPd/8hK8oTCsvININKYD1bVGfmp4z7Zr7z4KZjrX7QZwlgh63j9Hgp7LZmBheC4l6mMhhDwe/uGhfpJC4Ppl9cjmFRI5G42lIRwen8HVS2rxt8/thSEEF9uSyBAEZiJHM0IGICURa4ImKqazBen5FRqF71WnxAyEvB4oLZDXEl7ywNKEgBHAZJrh93kxlsqDIUkTkaVtjgRjiPmDmEqkYHi9xcPqBTFLZgj4PV44NiOjFPyRENcvbDCTzkxmdqCwqpYuSTEAlFRX3epDEIcHpnTSyolrL1hFyazN+0+cxO/dfCs/u30PeUtjCESimOodRtmCepbCBKXijwDgVuCsOoT+1+WMF/S8f/7TrvpSr9dcPRxPIWs7wmtIfvzgAJmGgK0UsraNjKUBMPLKgRSAo3QxIla4jiEI8bSNG5fX8pZjk6SKfVkMgDWoYDNOPe6ptJ8ozIOjubzNn7imiaaSik8mNBZWlmDHYAZXtjTwN18co4/ddBGe2DMBkAlbS0AGMTiVQnNjM57f8xoSeQumYUBDwHYYjnDwwTtuR/+xcTy6ZQu3rF6jYpFac2zq8DPd6/9ksJ1ZbgLsznbIQMB3S1xlcGhoWjRWlGFFwwJ88bHncf2GyzAwOomxyWlUr1yKipoqTB09idKFTYaykg6NDD0C4Kw7hP7X5YwXdHfRP1/aUrMqYnpKdk5OKBBExnJIMUOSgNcw8PShERTMgyBG4QiJHYMz5DMEmAue1WdI9E6lMDCdpo1rG/CV7SeoMuyDrQAUhjHS/BHFxcPkSQOYzTrwGARBhHgqz8k848RUFrY2eGzGoh19M8jZCuOzGdh24YBYzQTLtrCqaSGODo/jilUX4uGXX0CWHDgKKAuXIJN3sPv1o0il8/BIDy1uWShySCM9PPwgAOBAt6RVG9WHdnSsCPqDKw/2Tep4Mivar7iQntz+Gi+orUd1tBTf63kF5PWhpa4Rx46fpEAspsN1DTI/OXjglStvP4jicRW/1Tfyv4kzXtAVRf9cURq41A8DQ/G0zjmOePeFC/nkTIaqwn7EUzZIMDzSxEwmz/WxAPVPJ3D5wmr+zAsHaX6NVQxEfCa+u2cQf3ndCr6gLoYdg3HyGyacYkuWhpi3GmAmWIpx28p6jCTzfGA8ga+8PEBKC85piR0DaYL0YNdgjiwW+IvvvEhZh7jok8k0vdxYPo6rWtaib2QCH7nlDkwl55C1FZYuW4YTJ8fxg6efg+nxorGmWlfWN8i5udFDg1/8/PPMTPfvfpBBQFV17TsjiIo3Du2zl7XUGiMzszwyncI9N16F7pd3wslatO6itXAsB4NHjmPRZe/QUhhSZ+aewHlkN4CzQNBtqCzMPvb7LkvDwUQyA0MQ+Q2TfdKApMLK6TMFTCER8EiEvV54pETYawAMmJJgacXFYyJgKY1v7xygj16xmJeUhUAkiysygOKcUYKAowHTMHDbhTUYiGfxJ137cH/rQh5POEjZBkojYewcyOOWS5bylsNzVBkMs6U9UGRSxpa85fAghmdnqH98gstiMWzZsxu1FVWYS2e5sdGC1+OF1+cFMWHJikWayCfz09Nf3v3gbnvTf2w1atbdp8D3I1pWctsM5zE4naSFK2vwyo4TuPGSDdh55Cjis3NYs3IZV5aU07Ov7IT0BxBdUC8dOwNzeuIxAKjs7j7jUvn/VZzpgiaibtXeAU8oYFwwmslgKp0VIY8H39nTBxSlVzi8EqQUg0jghf5xCCLsHo4DIPhNyauqYvTi8UlEfV4sr4zg0EQCP3xjGKtqYsgrZjChMKdfMDMV/TRByPmR4QVNNJUFSVCe5yyJ8qgf0QCjqtQLrTW01lCskbfziIUr8M61a9C1bRfv6j2KWy69HJIIz+zaCdMboL6RCRbCAIRExOPlpqVNRjI7mpw7tO+7AHAQk9xNpO96+a8XBAPBS3oHJjiRs4WwJKQw4fP6eO/xAbqt9Uqsu2A1feZrD0EpIBIJq3BDg2HPjR8x/vzGPWCmc7Ez5RdxRgu6GPblG9vXLg6YZuMrx0b5hmX1lLUVCxDSloOw18Rs1iZTCEgSiGfzqI0GMTyXxiWNlfjiy0fw5MERuu8dS/iNkVkamcvitpW1XBn2Udfrw/TkoXFoTaQLZczQXAjTFeQrOO9oen0oiZG5PNKOQucTRzhjAzabALxIOQIvHZulwVkLTAIKEh7TC4bEnVddjUsXL6YXjx7jLXtfx7suuwqTqTSSlkKeHUAztONgydIlKhIoMyfGD/3oyVs7x9qZ5UpsJTBowVDTjVGU+A/39dlaCBnxBsFEUMzwmiZXVJaSgmLWhTtjdTXaMLywM6mnenrgnE92AzjDBb0VrQLo0XWx4IYoPHIgnrDX1pQaeTuH8qAfkiyUBb1QCgh4DRhCwtIaVWE/ZrN5lAe8MKXAcCKHZ46M0h9esRiPHhzlrtcHxf93zUpeXh6DUzhse76jC1oXjnfjwmxlMARmcxotlVHcsrIOtiokUBwYsLUHECay2sNC+khpCRhh7Bqa4xf7x+jpPa/xe6+8kgempjEYT+CVg/tx1do1+NFL2+H3B6EY8EsDSy5YIhIqgczoUGEziG60FKOGoUT01jwUjgzFKRjwI+TzFw/sFJRTwOEjgxgdjiOZSoOEpNKmRqm1BZqeeBQAKnH+2A3gDBf0POGAd0MOCnNpm7pe74dHikJGjwvnnjATNHQxKUJ4dXASkgjbTkyTx5BkEPjQeAI3rKjkd7VU4l+mkvj0lkO0sqoMttIAyeIKzdCQhQxEYbUunIUMCcWA0gJEhSYCh00oGFAsochLjjbAJJF1ZnHZipUYSVh8YCyOF/btxw1r1+BbL2xD/+goqkorccmK5Xj10DEIaaK5plaVVdQaEzMndnRd+PvbOpgFNm3ijZ2d+o7NHy8LBgJXnJyawlgiJRqqy8hjek4leSAMnk1nKJGxiDUjEA3qSNMCac9NDoa/+vA2EKGbNp4X0Y15zmhBF6Z7EoV93nVTKo/RRJpuWFaLRM6GISRlLAcRnwdZW4EI8EoD4+kcFpQEMRBPYW1dGX979wkSEAh7TbBgpBwLH718GfdPZ8lyCtNGCwIp2AxdrNUohKFFMepRyA5qFmAyUEiySGiYYBZw4IEDD0iYGM8IdG/bh1svvhBDc6/j6NgoLaqq5baVK/HU3gPYfeQQ3XDJZWisrkT/0ASWtSyChoCamX4QgAa2Gi2bWhidQOOSNW0RWRJ7pW+/k3W0EQ2FtdfrI818KhIjhIRhehm2plh1tfb4QiI3PfzU05/7XP5c7ez+ZZyxgi74Z+KOJxZU+zzG0v6pFFK2TQtLIxicTaEs4MNkKo+ygBeTqTyCPsmGKEQrFpSGkMhaWFYZgaM0AqaJkbksTk7lySs9eOLwOAW8JhRLZoCYxakkynwtR1HYDCJoltAsACIoNqBZQEGSYsWAgAMNDYWck0VjZS3WLwli3+AIrluxFI+8fpi3HDiA97Vdy0uqKuno6DTv6j1ELDyoCEe4ftECYzY7Mt2/e9uPgMKI3K5izXI0Er5Jg/jwyWmWUnLA5yGDzOIvFwEa5DgMEpqgNcoWNJBmRfbo8GMAcK52dv8yzlhBzydU1q2sWxOS3lDf2KgKeTzi4b2DyCuHBEtWrCGoMOvZNAQcxdCa6LWhOCxHY/9oCj7TYGaCKU18c/sgHC7UVhTqMQr9rboY4WAQtC4KGgRVXK0VJLgodIdNaAYUJCsuZv1YQmkDTAa29sXxwSsvpB3jI1xbWoqY34dk3sGzu/fQtRdfgpPTLwFewvDxSVy27iLlM2IiPnG869WN/xzvYpYbifRGQLV+7R5fOBK+fiw1SyPTGeH1mtDESIs8lK3BUrLSTAG/FzlFDJ8P0aZGIz87MZ176YVXAOBcGpN7upyx3QvzCZVo0LfEAGlTGjpvC4yn8oinFY+nbZ7OKkymHcxkNY8nHUylFaYzikcTNqYzGsMJG2kLmMtpTuYYeS1ga6Ow4kIweF6okpllYbghS9a68DlYMGsJUgLQhRtpgtACQhOkJrACgh4TEV/h5veamEmmWUqJjJWDIILHNDEyN4P9fQO4/ZrLoTTgkx5etGqRTKtplZuc+BIAdHd3o4u7BAAsX79+Q0hGG3v7J1XKdqgk4seChZX84q7DvLiuEUILCnlMLGlcgP6jJ6isvlZ5IyXQqUTPG3/aOXsuzq07Hc7YFRpbCx80i7gDiKtW1thLq8sdSzGzBgHERAwGkdaEwtyi4hQBMBVGZhRG6GpdKAEFCBpSg5iYiYDi6aokWTOh8O/kqfJRjTctyXzZKHMhCqIhYMCQRyey9L3dYyhWkoIZkFKCCWRKwYzCQMigP4D9gwPwRcOYnUpjQW2tLiupNibnTrz80NqPvNbBLDqJ1EreYgBAtDx2q4kADp2YVt6Qx7yqdTn27xvF5IRFd77zGnz98Wdx41WXY+eBo8imsmhauAAAQOm5x3GOTeV/K5yxgp4fufXo4cwTgx7PS7UlwSuWlXthQECAThX2ElCsgZ4/JOfN91FjPvQ2nzQp1C3PH0NZTKQU7YYo/htZ/Lzw9Te/JgoWpfh9DIEkLCxrDPCeoSTeGM3B7y1c2VGaBApiBoMIxJbtwNag7fuPsG0xlq9qhoKANZP8auHZbhUA9Ca0qc52yEis5IZpO4O+4Vm55rIaHDw4gUMHJum+99yB7z69FcsWN2MukUZf/0mYJVGOLGw0rMxMxjx+9Jybyv9WOGMFXWg+AWHFK0nciOse//xVN5smlgJMXNihMUAkDGLoefGCleb5+iQwwFKALIdICCqeO/mmy1IAlCYiIQva0yANAQUwaUEagAOi+WiH0iAhCy8ZSS9X1sTui3m9DZZiDZAAEXKOjZpYiHcMzEBpQAqBbCaHVc3NWNrYwF1bd6KipFzXLlpozGaHpmcPvHpqMzg/iPEj2z+z3O8LtRw6Nqaz0NR3eA5T42nc+6534Sevvg4WAssbFuAHm3uYPD4Kl8RUoKLStMaO737x5ruHzodWq1/EGStoAIVxAoWjQvK3LX7hR7/tp/OzbM7/wX0TCZv6J7Pweb0Yn8vh/ZesxEwqD60JtbEIUvmT0AqIlQYQCgRgZW0svqhJ+4yYmJo40fXjWz89U9wMKvAWCXTqaG3dDX6UiGMnDll5xebkeBrvu+6d2Hf0BA70D2Dj79yBzS/tZC29gO0g1lAPgoBKpx8Hzo9Wq1/EmS1o4JSou9Au5jeK/z20/YL7TxhH4VVG/8x7az3Bxm+9PulkFUsna+P965fAJMJj+wfwx9dvwPd3HEPGVlxWEsRIYgIv7OxDLBTEohVNIuVMsTU29BWgsBksPqYGgEBJ+I4MLPQNxUXI68Otl16JkfE4Xtm9h2+46UY62HsCU9OzJEJhZq1R2tworVxC6anhHwPnR6vVL+LMFzQAEHjj2zRf+fT5+eXwzB36aurUD8c/8D4LhJ3Hk5xTjDtWNyDqNfG93YP4sxsvwbdePohj8Qz8pp8qa/w8PJSHZqC+ulKXltTJsdnj27vXfWzP/Gawo6NDdBLp33myo97rD6w/PjqJuUxe/MF778RcIoPnHnsGqy+6iCyHsf/gUchgCMqyEC6J6UBNrXTiI3tv2nDz4R3nSavVL+KMDdudiRQOC+rUHdtamyrCwWv2jaW4P56XQa+BsN+Dx/YN4v5rVvP3tx1C30yS/NKD8iof5mZsZHMKAsDSFYs1g2BNTn8TABc3g4VBjACqW5Ze4xflgYNHx+xQIEIsbeTIQXldAzXU1ODlvQchI1Gw1oCjUNpQpw1hgDLppzsB3QrI3+JL9FvHFfRboG1TRyFG3FDbXmWEfa8cnHOcYmvXbCaPhRVh7Okfp4MTsxT2eNkfMmCakqenbLBglIUi3LhogZHIj8zi8I4uoLAZBIAWtDEA+COxm2wIDIzMYDqVgJ3UGBuYQLQkwsf6B2AbPpBRqCchIVDWvEA6Tg4YPPE4cH7VPv88XEG/BdqwSaEdMhYz757SNnYNpslrSjgaMKSA5WjkNcNjmKwZVFbux+hIDtKUsPMOlixuUj6zlLJz8Ye/967PTHXNJz+Kk5Gu/+Yng55goHV4bhqTMynpDfj48ddf5Wd37AGZJnJKA15f4ck4DkLRCIca6oWdnOmrfe5rO0CE7o3nVzHSz+IK+jTp4nZJRPz5B26+vDoQWr2rL6nGU470SHGqsRag4nHEimoaAjwzY8FxQBoMn2GieWWzTOkZ5CaKm0EUNoPtKGQHG9e3XBYwy2r6e8dV1rHJkAZKwlEijxdiflw1CUBIwHZQ0lCnDOkBZTJPdXd2W61a/+xpAucdrqBPk3YUzo6trY/dFSAvXjyc0CQIPD+plAutYJmcjYuX1eN3L12L9JwN0yM4n7exoKZGVZTXi3Rycs8PVn98GzNTN21UwJuH0Acqqm4FAug/MaaFYcBWGvFECqyL+2EmQAgwCUAIjjY1SocdiPGRRwCg8jwXM+AK+rQoVP5tVB/68rJwOOq9oz+dw76RjPSaEqqYgmSgUI2nGQvKI7y6rBphvxe2ZgjNWN5SmAKqkslvAOBN2Hpq89aJNtXa0WoYkdAN8fwcxqdnBQkBvzSpMVwBj5CwVSEkD2lCKw1fKMiRxgZpz00NOX07XwEI3edxuG4eV9CnwdatrRIMWn/p8htqvZGqVw4lnKSlyRBvnkZBIGjN8HpMvLhvkL787E5K5CywZpRFIly/cIExmx9N6pH9/2kzOH8Iff1t71njM0LLBo+P6bTtkHIUrlx7Ad95zU1Ys2QR8pYNQQKQEuw4KKmt1h6vnymdfubVjZ/MtrI2zsdipJ/FFfRp0Nb2cQaBa6tD79OQvK03xYYhoPnNv/EMAa0BjxAYT+Xwk8ODEIYBK29j+eJmFTRLKZ9M/vgbl3aOdf1UJdzK9goCAZGGxut9IkbH+0dVYVAkwRASgIDXNKE1n3osAqF0ySJS0ITpsUJnt2s3AJwtiZXfIoXY80b1509cXF0e811/YDJFfXFb+r0CSgMggqM0LNbsaBCIYBqEoN/DltIIeXxY0tJMWaQgM4mvAm9uBgu0aTDgCUVuSukshkcmSUoJEPGLr+2DVAZeP9iHsoX1UHkN2BqBaJgjC5uMfCI+wXt3by1c07UbgLtC/0raNnUIELBqxcJbK4xQpGd/wrE0EyBAJJDOa6yuLeNr19SSzxSwWRdHjxHlsnksbqrTJSU1MpkaP/Li9h/1FDeDGigc09ZJpNs3f7rR4/VfOnpylBPZjBAkICFoOpvFI2/sQlrZMD025hKFgdSVC5uV6QswpZLP7rj7E4nztfb55+EK+lfQVjhRGeXlwY0JBnYNZOA1JbQulJJaDmNJTRRLymIoCXgBTSAQa2b2SgNr161iDSKdnv33gxu7reJmsCC+YnawZMWSa4OyzHe8d1Q5hVpvaAYMEhTyB2B4PBgaTiA1m0a0vg6Va5YLrSyi6dHv//ZemTMT13L8Ejq4mOp+8brG0qDvytdPJnki5chgwAPFhTrrgM/E7r5pUlYfZpIK0pRgQZRMpnHthg26rLJWJDJD03b/9m+CmTrx5glbBzFZyA5Go7fkoTE0Os3S9ICL/YsMglIMxRLOdBIVixah8cIV2vT5hJ4eOVr/0L9sPt8Gyfwq3BX6l9CGQqp72cKam0tkyLf5jVlnNmMjkc5jLmVhNplHLufg8OgcHuw5jD0np/FK7xhgObj6wrVYd9kaG4DIj4/8369c9s/xroJPKcatC3Ho67/5yaD0ht8xNDmBwZOj0spYyMylkU9mkE1lkZhJgZNJ1DQtwIobr2WvRyiCIDE2vKm7s9tqd9/D/4S7Qp8GQZ//sgyks3ZhtVNZUkuGYbLSAgomNAQ0JDR5YWkBBQOVDfWoaqxnGwHv3HTv1n//xr3/3N7VJTf+VBVce3e36AZUw8UbVmjTUyMkW5e94x2khHmqa4ZJgIUBGY1RePkSzhHBK/0eNXjo2y+u2vC99q7zb0zBr8IV9GlgWXrUQNhoWxU1gAgcGNAwkIcHGgYcGMjDBwUTWXiRgAdJWEhM9T49vv2Ru3gTK6DQUTN/zZXt7YUOGtM3Z1mCwqULPWvaVsKCARsmHBSO13AAZAHkARhWAs7Avn+rXrTmjzqYRacb2fh/OC8bKU+X4mw9PLD5jtK1Kxv/h82iOguP0kyCycM2zGLLlgGHPKzJIAuGcOBJJqannvns6gceLl6Ifm4Uonj/nf3PbiRP5PaMymkNkxRLUgA0mYWVWoFAnml7vL/rhQ23vQgqjotyY88u/53Qm8J72+hgLnTwuvxcXMtxGjCDtqJDtqGFt+LAKTG1oYUBnKqZm+cAtlILJnkjbVSnEx9u5y65Eu108KdW3AmAKn/2/7u7udP1zC4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uZxH/P/+GxBYVi29aAAAAAElFTkSuQmCC";
window.LOGO_MARK_SRC = "data:image/png;base64," + window.LOGO_MARK;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketplace/logo-data.js", error: String((e && e.message) || e) }); }

__ds_ns.AgentCard = __ds_scope.AgentCard;

__ds_ns.PermissionItem = __ds_scope.PermissionItem;

__ds_ns.StepIndicator = __ds_scope.StepIndicator;

__ds_ns.AgenticWalletBadge = __ds_scope.AgenticWalletBadge;

__ds_ns.FilterChip = __ds_scope.FilterChip;

__ds_ns.Num = __ds_scope.Num;

__ds_ns.StatusBadge = __ds_scope.StatusBadge;

__ds_ns.TierBadge = __ds_scope.TierBadge;

__ds_ns.CATEGORIES = __ds_scope.CATEGORIES;

__ds_ns.CATEGORY_LIST = __ds_scope.CATEGORY_LIST;

__ds_ns.Category = __ds_scope.Category;

__ds_ns.ActivityRow = __ds_scope.ActivityRow;

__ds_ns.ChartFrame = __ds_scope.ChartFrame;

__ds_ns.DenseRow = __ds_scope.DenseRow;

__ds_ns.DenseRowHeader = __ds_scope.DenseRowHeader;

__ds_ns.MetricTile = __ds_scope.MetricTile;

__ds_ns.Skeleton = __ds_scope.Skeleton;

__ds_ns.SkeletonCard = __ds_scope.SkeletonCard;

__ds_ns.SkeletonMetric = __ds_scope.SkeletonMetric;

__ds_ns.EmptyState = __ds_scope.EmptyState;

__ds_ns.Modal = __ds_scope.Modal;

__ds_ns.Toast = __ds_scope.Toast;

__ds_ns.IconNames = __ds_scope.IconNames;

__ds_ns.Icon = __ds_scope.Icon;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Checkbox = __ds_scope.Checkbox;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.SegmentedToggle = __ds_scope.SegmentedToggle;

__ds_ns.Select = __ds_scope.Select;

__ds_ns.PROTOCOL_LOGOS = __ds_scope.PROTOCOL_LOGOS;

})();
