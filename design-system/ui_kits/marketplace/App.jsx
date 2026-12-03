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

  const go = (r) => { setRoute(r); history.replaceState(null, "", "#" + r); window.scrollTo(0, 0); };
  const agentFrom = (prefix) => (window.AGENTS || []).find((a) => a.id === route.slice(prefix.length)) || (window.AGENTS || [])[0];

  let screen = null;
  const detailScreen = route.startsWith("/my/") ? (hired.find((h) => h.id === route.slice(4)) || {}).detail : null;
  if (detailScreen) { const C = window[detailScreen]; screen = C ? <C go={() => go("/my")} /> : null; }
  else if (route.startsWith("/agentic/")) {
    const w = route.slice(9), e = (window.AGENTIC_WALLETS || []).find((x) => x.wallet === w.toLowerCase());
    const C = window[e ? e.component : "AgenticTradeDetail"];
    screen = <C key={w} go={go} wallet={w} />;
  }
  else if (route.startsWith("/agent/")) screen = <window.AgentDetailScreen agent={agentFrom("/agent/")} go={go} onHire={setHiring} />;
  else if (route.startsWith("/my/")) screen = <window.HiredAgentScreen agent={{ ...agentFrom("/my/"), ...(hired.find((h) => h.id === route.slice(4)) || {}) }} go={go} />;
  else if (route === "/my") screen = <window.MyAgentsScreen go={go} hired={hired} empty={empty} setEmpty={setEmpty} onRevoke={(id) => setHired(hired.filter((h) => h.id !== id))} />;
  else if (route.startsWith("/deploy/")) screen = <window.DeployAgentScreen key={route} kind={route.slice(8)} go={go} />;
  else if (route === "/skills") screen = <window.SkillsScreen go={go} />;
  else if (route === "/list-your-agent") screen = <window.ListAgentScreen go={go} />;
  else screen = <window.MarketplaceScreen go={go} onHire={setHiring} />;

  return (
    <div className="fl-page">
      <window.KitHeader route={route} go={go} connected={connected} onConnect={() => setConnected(true)} />
      {screen}
      {hiring && (
        <window.HireFlow agent={hiring} sheet={sheet} onClose={() => setHiring(null)}
          onDone={() => { setHiring(null); setEmpty(false); go("/my"); }} />
      )}
    </div>
  );
}

class KitBoundary extends React.Component {
  constructor(p) { super(p); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() {}
  render() { return this.state.failed ? null : this.props.children; }
}

const rootEl = document.getElementById("root");
const KIT_DEPS = ["KitHeader", "MarketplaceScreen", "DeployAgentSection", "DeployAgentScreen", "AgentDetailScreen", "HireFlow", "MyAgentsScreen", "HiredAgentScreen", "ListAgentScreen", "SkillsScreen", "SkillsDemo", "AiTradeDetail", "AgenticTradeDetail", "AgenticDeployModal", "ObserveAgenticWallet", "AgenticScheduleDetail", "AgenticDcaDetail", "ScheduleDetail", "DcaDetail", "SmartPortfolioDetail", "AGENTS", "HIRED"];
const DS_DEPS = ["Icon", "Button", "Input", "IconButton", "AgentCard", "CATEGORY_LIST", "Category", "Modal", "Select", "Toast", "Checkbox", "SegmentedToggle", "PermissionItem"];
function kitReady() {
  const ns = window.Ds4lphaMarketplaceDesignSystem_2fcb39;
  if (!ns) return false;
  if (DS_DEPS.some((n) => ns[n] === undefined)) return false;
  return !KIT_DEPS.some((n) => window[n] === undefined);
}
function mountKit() {
  const el = document.getElementById("root");
  if (!el) return;
  if (!kitReady()) { setTimeout(mountKit, 16); return; }
  if (!el.__kitRoot) el.__kitRoot = ReactDOM.createRoot(el);
  el.__kitRoot.render(<KitBoundary><App /></KitBoundary>);
}
window.__mountKit = mountKit;
mountKit();
})();

if (window.__mountKit) window.__mountKit();
document.addEventListener("DOMContentLoaded", function () { if (window.__mountKit) window.__mountKit(); });
window.addEventListener("load", function () { if (window.__mountKit) window.__mountKit(); });
