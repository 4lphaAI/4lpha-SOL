(function () {
const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
const Icon = (p) => { const C = NS().Icon; return C ? React.createElement(C, p) : null; };
const Button = (p) => { const C = NS().Button; return C ? React.createElement(C, p) : null; };
const IconButton = (p) => { const C = NS().IconButton; return C ? React.createElement(C, p) : null; };
const Input = (p) => { const C = NS().Input; return C ? React.createElement(C, p) : null; };
function KitHeader({ route, go, connected, onConnect }) {
  const [netOpen, setNetOpen] = React.useState(false);
  const nav = [["/", "Marketplace"], ["/my", "Account"]];
  const isOn = (href) => route.startsWith(href) && (href !== "/" || route === "/");
  const linkBase = { padding: "0 10px", height: 28, display: "flex", alignItems: "center", gap: 6, borderRadius: "var(--radius-sm)", font: "var(--weight-medium) var(--text-base)/1 var(--font-sans)", textDecoration: "none" };
  return (
    <header className="fl-header">
      <a href="#" onClick={(e) => { e.preventDefault(); go("/"); }} style={{ display: "flex", alignItems: "center", gap: 9, textDecoration: "none" }}>
        <img src={(window.__resources && window.__resources.brandLogo) || ((window.__resources&&window.__resources["a_4lpha_logo_official_png"])||"../../assets/4lpha-logo-official.png")} alt="" style={{ width: 150, height: 150, borderRadius: "var(--radius-sm)" }} />
      </a>
      <nav style={{ display: "flex", alignItems: "center", gap: 2 }}>
        {nav.map(([href, label]) => (
          <a key={href} href="#" className={"fl-navlink" + (isOn(href) ? " fl-navlink--active" : "")} onClick={(e) => { e.preventDefault(); go(href); }}
            style={{ ...linkBase, color: isOn(href) ? "var(--brand)" : "var(--text-muted)" }}>{label}</a>
        ))}
        <span aria-disabled="true" title="Available after the hackathon"
          style={{ ...linkBase, color: "var(--text-disabled)", background: "transparent", cursor: "not-allowed" }}>List your agent</span>
        <a href="https://x.com" target="_blank" rel="noreferrer" className="fl-navlink" style={{ ...linkBase, color: "var(--text-muted)" }}>X</a>
        <a href="#" onClick={(e) => e.preventDefault()} className="fl-navlink" style={{ ...linkBase, color: "var(--text-muted)" }}>Docs<Icon name="external" size={12} /></a>
      </nav>
      <div style={{ flex: 1, maxWidth: 320 }}>
        <Input icon={<Icon name="search" size={15} />} placeholder="Search agents" aria-label="Search agents" />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
        <span style={{ position: "relative" }}>
          <button type="button" aria-haspopup="listbox" aria-expanded={netOpen} onClick={() => setNetOpen(!netOpen)} className="fl-netbtn">
            <img src={((window.__resources&&window.__resources["a_protocols_bnb_chain_png"])||((window.__resources&&window.__resources["a_protocols_bnb_chain_png"])||"../../assets/protocols/bnb-chain.png"))} alt="" style={{ width: 16, height: 16, flex: "0 0 auto" }} />
            <span>BNB CHAIN</span>
            <Icon name="chevron-down" size={14} />
          </button>
          {netOpen && (
            <ul role="listbox" className="fl-netmenu">
              <li role="option" aria-selected="true" className="fl-netmenu__opt">
                <img src={((window.__resources&&window.__resources["a_protocols_bnb_chain_png"])||((window.__resources&&window.__resources["a_protocols_bnb_chain_png"])||"../../assets/protocols/bnb-chain.png"))} alt="" style={{ width: 16, height: 16, flex: "0 0 auto" }} />
                <span>BNB CHAIN</span>
              </li>
            </ul>
          )}
        </span>
        {connected ? (
          <span style={{ display: "flex", alignItems: "center", gap: 8, height: 34, padding: "0 12px", border: "1px solid var(--line-2)", borderRadius: "var(--radius-sm)", background: "var(--raised)", font: "var(--type-metric-sm)", color: "var(--ink-1)" }}>
            <Icon name="wallet" size={14} />0x7a…4f2
          </span>
        ) : (
          <Button variant="primary" icon={<Icon name="wallet" size={15} />} onClick={onConnect}>Connect wallet</Button>
        )}
      </div>
    </header>
  );
}

Object.assign(window, { KitHeader });
})();
