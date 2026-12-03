(function () {
const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
const AgentCard = (p) => { const C = NS().AgentCard; return C ? React.createElement(C, p) : null; };
const FilterChip = (p) => { const C = NS().FilterChip; return C ? React.createElement(C, p) : null; };
const Select = (p) => { const C = NS().Select; return C ? React.createElement(C, p) : null; };
const Button = (p) => { const C = NS().Button; return C ? React.createElement(C, p) : null; };
const SkeletonCard = (p) => { const C = NS().SkeletonCard; return C ? React.createElement(C, p) : null; };
const EmptyState = (p) => { const C = NS().EmptyState; return C ? React.createElement(C, p) : null; };
const Icon = (p) => { const C = NS().Icon; return C ? React.createElement(C, p) : null; };
function MarketplaceScreen({ go, onHire }) {
  const [filter, setFilter] = React.useState("all");
  const [loading, setLoading] = React.useState(false);
  const [sort, setSort] = React.useState(window.SORTS[0]);
  const list = filter === "all" ? window.AGENTS : window.AGENTS.filter((a) => a.categoryId === filter);
  const count = (id) => window.AGENTS.filter((a) => a.categoryId === id).length;

  return (
    <div className="fl-shell">
      {window.DeployAgentSection ? <window.DeployAgentSection go={go} /> : null}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, flexWrap: "wrap" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h1 style={{ font: "var(--type-page-title)" }}>Hire an agent</h1>
          <p style={{ font: "var(--type-body-md)", color: "var(--text-muted)", maxWidth: "56ch" }}>
            Autonomous agents that work your DeFi positions on BNB Chain.
          </p>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", margin: "24px 0 20px" }}>
        <FilterChip active={filter === "all"} count={window.AGENTS.length} onClick={() => setFilter("all")} />
        {(NS().CATEGORY_LIST || []).map((c) => (
          <FilterChip key={c.id} categoryId={c.id} count={count(c.id)} active={filter === c.id} onClick={() => setFilter(c.id)} />
        ))}
      </div>

      {loading ? (
        <div className="fl-grid">{[0, 1, 2, 3, 4, 5].map((i) => <SkeletonCard key={i} />)}</div>
      ) : list.length ? (
        <div className="fl-grid">
          {list.map((a) => (
            <AgentCard key={a.id} {...a} onOpen={() => go(`/agent/${a.id}`)} onHire={() => onHire(a)} style={{ cursor: "pointer" }}
              onClick={(e) => { if (!e.target.closest("button")) go(`/agent/${a.id}`); }} />
          ))}
        </div>
      ) : (
        <EmptyState icon="search" title="No agents match these filters" action={<Button variant="primary" onClick={() => setFilter("all")}>Show all agents</Button>}>
          Try clearing a filter, or browse all {window.AGENTS.length} agents.
        </EmptyState>
      )}
    </div>
  );
}

Object.assign(window, { MarketplaceScreen });
})();
