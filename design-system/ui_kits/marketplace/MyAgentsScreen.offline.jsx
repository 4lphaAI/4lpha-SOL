(function () {
const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
const DenseRow = (p) => { const C = NS().DenseRow; return C ? React.createElement(C, p) : null; };
const DenseRowHeader = (p) => { const C = NS().DenseRowHeader; return C ? React.createElement(C, p) : null; };
const Button = (p) => { const C = NS().Button; return C ? React.createElement(C, p) : null; };
const EmptyState = (p) => { const C = NS().EmptyState; return C ? React.createElement(C, p) : null; };
const Icon = (p) => { const C = NS().Icon; return C ? React.createElement(C, p) : null; };
const Toast = (p) => { const C = NS().Toast; return C ? React.createElement(C, p) : null; };
const SegmentedToggle = (p) => { const C = NS().SegmentedToggle; return C ? React.createElement(C, p) : null; };
const IconButton = (p) => { const C = NS().IconButton; return C ? React.createElement(C, p) : null; };
const Modal = (p) => { const C = NS().Modal; return C ? React.createElement(C, p) : null; };
const Input = (p) => { const C = NS().Input; return C ? React.createElement(C, p) : null; };

const RATE = 612;
const AGENT_WALLET = "0x9b31f2a4c8e2b1a4f6d9c8e2b7f309458e6dcf1";
const CONNECTED_WALLET = "0x7a41f83c9e2ab1d604f9c8a3e5b71d2c9f4a8e2";
const trunc = (a) => a.slice(0, 6) + "…" + a.slice(-4);

const MetricTile = (p) => { const C = NS().MetricTile; return C ? React.createElement(C, p) : null; };
const OWNER_PASSKEY = "0x8cbE4f1a9d2e7b3c5a6f0d1e2c3b4a5f6e7d1F18";
const ACCOUNTS = [
  { label: "Trading agent 2", wallet: "0xdc1d7a3f9e2b4c6d8a1f3e5c7b9d2a4f6e8c2c4b" },
  { label: "Main account", wallet: "0x9b31f2a4c8e2b1a4f6d9c8e2b7f309458e6dcf1" },
];

/** Passkey account switcher (web/components/AccountSwitcher.tsx). */
function AccountSwitcher({ active, setActive }) {
  const [mode, setMode] = React.useState(null);
  const [name, setName] = React.useState("");
  const inputStyle = { padding: 10, color: "var(--ink-1)", background: "var(--raised)", border: "1px solid var(--line-1)", borderRadius: 6, font: "var(--type-body-sm)" };
  return (
    <section aria-label="Account management" style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ marginRight: "auto", font: "var(--type-body-md)", color: "var(--text-muted)" }}>{ACCOUNTS[active].label}</span>
        <Button variant="secondary" onClick={() => setMode(mode === "switch" ? null : "switch")}>Switch account</Button>
        <Button variant="secondary" onClick={() => setMode(mode === "create" ? null : "create")}>Create account</Button>
      </div>
      {mode && (
        <div style={{ marginTop: 12, padding: 16, border: "1px solid var(--line-1)", borderRadius: "var(--radius-lg)", background: "var(--raised)", display: "grid", gap: 12 }}>
          <p style={{ margin: 0, font: "var(--type-body-sm)", color: "var(--text-muted)" }}>Each account has its own passkey and agent wallet. Connected wallets only fund it. Switching changes all tabs; existing agents keep running and submitted transactions continue.</p>
          {mode === "switch" ? (
            <div style={{ display: "grid", gap: 8 }}>
              {ACCOUNTS.map((acc, i) => (
                <div key={acc.wallet} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Button variant="secondary" style={{ flex: 1, minWidth: 0, justifyContent: "flex-start" }} disabled={i === active} onClick={() => { setActive(i); setMode(null); }}>
                    {acc.label} · {trunc(acc.wallet)}{i === active ? " · Current" : ""}
                  </Button>
                  <IconButton label={"Rename " + acc.label}><Icon name="settings" size={14} /></IconButton>
                </div>
              ))}
              <div><Button variant="primary">Use another passkey</Button></div>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              <label style={{ display: "grid", gap: 8, font: "var(--type-body-sm)", color: "var(--ink-1)" }}>Account name
                <input value={name} maxLength={64} onChange={(e) => setName(e.target.value)} placeholder="e.g. Trading account" style={inputStyle} />
              </label>
              <p style={{ margin: 0, font: "var(--type-body-sm)", color: "var(--text-muted)" }}>Creates a new, empty wallet with a separate passkey. Your existing account and funds stay where they are. Keep this browser’s site data until the new wallet is registered on-chain; recovery on another device may be unavailable before then.</p>
              <div><Button variant="primary" disabled={!name.trim()}>Create with passkey</Button></div>
            </div>
          )}
          <div><Button variant="secondary" onClick={() => setMode(null)}>Cancel</Button></div>
        </div>
      )}
    </section>
  );
}

/** "Powered by Altana" footer strip. */
function PoweredByAltana() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 9, marginTop: 28, padding: "18px 16px 4px" }}>
      {NS().AgenticWalletBadge ? React.createElement(NS().AgenticWalletBadge) : null}
      <span style={{ font: "var(--type-mono-xs)", letterSpacing: "var(--tracking-caps)", color: "var(--text-muted)" }}></span>
      <img src={((window.__resources&&window.__resources["a_protocols_altana_png"])||((window.__resources&&window.__resources["a_protocols_altana_png"])||"../../assets/protocols/altana.png"))} alt="" style={{ height: 26, width: "auto", display: "block" }} />
      <span style={{ font: "var(--weight-semibold) var(--text-base)/1 var(--font-sans)", color: "var(--ink-1)", letterSpacing: "-0.01em" }}>Altana</span>
    </div>
  );
}

function PortfolioPanel({ wallet, activeCount, onCopy, onDeposit, onWithdraw }) {
  const [unit, setUnit] = React.useState("USD");
  const fmt = (usd) => (unit === "USD" ? "$" + usd.toFixed(2) : (usd / RATE).toFixed(4) + " BNB");
  const available = 4.71, deployed = 0, total = available + deployed;
  return (
    <section style={{ border: "1px solid var(--line-1)", borderRadius: "var(--radius-lg)", background: "var(--raised)", overflow: "hidden", marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderBottom: "1px solid var(--line-1)", flexWrap: "wrap" }}>
        <img src={((window.__resources&&window.__resources["a_protocols_altana_png"])||((window.__resources&&window.__resources["a_protocols_altana_png"])||"../../assets/protocols/altana.png"))} alt="" style={{ height: 26, width: "auto", display: "block", objectFit: "fill" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 5, marginRight: "auto", minWidth: 0 }}>
          <h2 style={{ font: "var(--weight-semibold) var(--text-lg)/1 var(--font-sans)", color: "var(--ink-1)" }}>Agent portfolio</h2>
          <span style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0, font: "var(--type-mono-xs)", color: "var(--text-muted)" }}>
            <span title={wallet}>{trunc(wallet)}</span>
            <IconButton label="Copy agent wallet address" onClick={() => onCopy(wallet, "Agent wallet")}><Icon name="copy" size={13} /></IconButton>
          </span>
          <span style={{ font: "var(--type-mono-xs)", color: "var(--text-subtle)" }}>Signed in with passkey {trunc(OWNER_PASSKEY)} · funds from {trunc(CONNECTED_WALLET)}</span>
        </div>
        <SegmentedToggle options={[{ value: "USD", label: "USD" }, { value: "BNB", label: "BNB" }]} value={unit} onChange={setUnit} />
        <IconButton label="Refresh balances"><Icon name="activity" size={15} /></IconButton>
        <Button variant="primary" onClick={onDeposit}>Deposit</Button>
        <Button variant="secondary" onClick={onWithdraw}>Withdraw</Button>
      </div>
      <div style={{ overflowX: "auto", overscrollBehaviorInline: "contain" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 12, minWidth: 900, padding: 16 }}>
          <MetricTile size="sm" label="Total" value={fmt(total)} note="Available plus deployed." style={{ height: "100%", minHeight: 112 }} />
          <MetricTile size="sm" label="Available" value={fmt(available)} note="Liquid in the agent wallet." style={{ height: "100%", minHeight: 112 }} />
          <MetricTile size="sm" label="Deployed" value={fmt(deployed)} note="0.00% allocated" style={{ height: "100%", minHeight: 112 }} />
          <MetricTile size="sm" label="PNL" value="—" tone="flat" note="No eligible LP basis" style={{ height: "100%", minHeight: 112 }} />
          <MetricTile size="sm" label="Active agents" value={String(activeCount)} note="Live now" style={{ height: "100%", minHeight: 112 }} />
        </div>
      </div>
    </section>
  );
}

function FundsModal({ mode, available, deployed, onClose, onDeposit, onWithdraw }) {
  const [tab, setTab] = React.useState(mode);
  const [amount, setAmount] = React.useState("");
  const [dest, setDest] = React.useState(CONNECTED_WALLET);
  const num = parseFloat(amount) || 0;
  const maxWithdraw = available / RATE;
  const tooMuch = tab === "Withdraw" && num > maxWithdraw + 1e-9;
  return (
    <Modal width={460} title="" onClose={onClose} header={<span className="fl-modal__title">{tab === "Deposit" ? "Deposit to agent wallet" : "Withdraw from agent wallet"}</span>}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <span style={{ flex: 1 }} />
        {tab === "Deposit" ? (
          <Button variant="primary" size="lg" disabled={!num} onClick={() => onDeposit(num)}>Deposit {num ? num.toFixed(3) + " BNB" : "BNB"}</Button>
        ) : (
          <Button variant="primary" size="lg" disabled={!num || tooMuch || !dest.trim()} onClick={() => onWithdraw(num, dest)}>Confirm with passkey</Button>
        )}
      </>}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <SegmentedToggle options={[{ value: "Deposit", label: "Deposit" }, { value: "Withdraw", label: "Withdraw" }]} value={tab} onChange={(v) => { setTab(v); setAmount(""); }} />

        <Input label="Amount" mono inputMode="decimal" placeholder="0.000" suffix="BNB" value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
          error={tooMuch ? "More than " + maxWithdraw.toFixed(3) + " BNB available" : undefined}
          hint={!tooMuch && num ? "≈ $" + (num * RATE).toLocaleString("en-US", { maximumFractionDigits: 2 }) : undefined} />

        {tab === "Deposit" ? (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 14px", border: "1px solid var(--line-1)", borderRadius: "var(--radius-md)", background: "var(--raised-2)", font: "var(--type-mono-xs)", color: "var(--text-muted)" }}>
              <span>{trunc(CONNECTED_WALLET)}</span>
              <Icon name="arrow-right" size={13} />
              <span style={{ color: "var(--ink-1)" }}>{trunc(AGENT_WALLET)}</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[0.25, 0.5, 0.75, 1].map((f) => (
                <button key={f} type="button" className="fl-chip" style={{ flex: 1, justifyContent: "center", cursor: "pointer" }}
                  onClick={() => setAmount((maxWithdraw * f).toFixed(3))}>{f === 1 ? "MAX" : f * 100 + "%"}</button>
              ))}
            </div>
            <span style={{ font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)", color: "var(--text-subtle)" }}>Confirms in your connected wallet.</span>
          </>
        ) : (
          <>
            <div style={{ display: "flex", gap: 8 }}>
              {[0.25, 0.5, 0.75, 1].map((f) => (
                <button key={f} type="button" className="fl-chip" style={{ flex: 1, justifyContent: "center", cursor: "pointer" }}
                  onClick={() => setAmount((maxWithdraw * f).toFixed(3))}>{f === 1 ? "MAX" : f * 100 + "%"}</button>
              ))}
            </div>
            <Input label="Destination" mono value={dest} onChange={(e) => setDest(e.target.value)} />
            {deployed > 0 && (
              <span style={{ display: "flex", gap: 8, alignItems: "flex-start", font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)", color: "var(--warn)" }}>
                <Icon name="warning" size={15} />
                {(deployed / RATE).toFixed(3)} BNB is deployed in open positions and can't be withdrawn until agents using it are paused.
              </span>
            )}
            <span style={{ font: "var(--weight-regular) var(--text-sm)/1.4 var(--font-sans)", color: "var(--text-subtle)" }}>Confirm with passkey.</span>
          </>
        )}
      </div>
    </Modal>
  );
}

function MyAgentsScreen({ go, hired, onRevoke, empty, setEmpty }) {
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
  const rows = hired.map((h) => ({ ...(window.AGENTS || []).find((a) => a.id === h.id), ...h }));
  const deployed = empty ? 0 : 4820;
  const available = empty ? 0 : 1180;

  const copyAddress = (address, label) => {
    if (navigator.clipboard) navigator.clipboard.writeText(address).catch(() => {});
    setToast({ tone: "success", title: `${label} address copied`, detail: trunc(address) });
  };

  return (
    <div className="fl-shell">
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, marginBottom: 24, flexWrap: "wrap" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h1 style={{ font: "var(--type-page-title)" }}>Account</h1>
          <p style={{ font: "var(--type-body-md)", color: "var(--text-muted)" }}></p>
        </div>
        <Button variant="ghost" size="sm" style={{ color: "#F6F8F9" }} onClick={() => setEmpty(!empty)}>{empty ? "Show hired agents" : "Show empty state"}</Button>
      </div>

      <AccountSwitcher active={account} setActive={setAccount} />

      <PortfolioPanel wallet={ACCOUNTS[account].wallet} onCopy={copyAddress} activeCount={empty ? 0 : rows.filter((r) => r.status !== "paused").length}
        onDeposit={() => setFunds("Deposit")} onWithdraw={() => setFunds("Withdraw")} />

      {window.ObserveAgenticWallet ? <window.ObserveAgenticWallet go={go} /> : null}

      {funds && (
        <FundsModal mode={funds} available={available} deployed={deployed} onClose={() => setFunds(null)}
          onDeposit={(amt) => { setFunds(null); setToast({ tone: "success", title: "Deposit submitted", detail: amt.toFixed(3) + " BNB — confirm in your connected wallet." }); }}
          onWithdraw={(amt, dest) => { setFunds(null); setToast({ tone: "info", title: "Withdrawal submitted", detail: amt.toFixed(3) + " BNB to " + trunc(dest) + "." }); }} />
      )}

      {empty ? (
        <EmptyState icon="wallet" title="No agents hired yet" action={<Button variant="primary" onClick={() => go("/")}>Browse the marketplace</Button>}>
          Pick an agent, set a spending limit, and it starts working on your position. You can remove it at any time.
        </EmptyState>
      ) : (
        <>
          <div className="fl-rows">
            <DenseRowHeader columns={["Agent", "PnL", ""]} />
            {rows.map((r) => (
              <DenseRow key={r.id} name={r.name} categoryId={r.categoryId} status={r.status} warning={r.warning}
                statusLine={r.statusLine} value={r.value} valueTone={r.valueTone} valueSub={r.valueSub}
                onClick={(e) => { if (!e.target.closest("button")) go(`/my/${r.id}`); }} style={{ cursor: "pointer" }}
                actions={<>
                  <Button variant="secondary" size="sm" onClick={() => setToast({ tone: "info", title: `${r.name} ${r.status === "paused" ? "resumed" : "paused"}.`, detail: r.status === "paused" ? "It will resume from its last state." : "Your position is untouched." })}>
                    {r.status === "paused" ? "Resume" : "Pause"}
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => { onRevoke(r.id); setToast({ tone: "danger", title: "Agent removed.", detail: `${r.name} can no longer trade.` }); }}>Remove</Button>
                </>} />
            ))}
          </div>

          <p style={{ font: "var(--weight-regular) var(--text-sm)/1.5 var(--font-sans)", color: "var(--text-subtle)", marginTop: 14 }}>
          </p>
        </>
      )}

      <PoweredByAltana />

      {toast && (
        <div style={{ position: "fixed", right: 24, bottom: 24, zIndex: 70 }}>
          <Toast {...toast} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
}

Object.assign(window, { MyAgentsScreen });
})();
