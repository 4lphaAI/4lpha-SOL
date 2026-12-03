(function () {
const NS = () => window.Ds4lphaMarketplaceDesignSystem_2fcb39 || {};
const Modal = (p) => { const C = NS().Modal; return C ? React.createElement(C, p) : null; };
const Button = (p) => { const C = NS().Button; return C ? React.createElement(C, p) : null; };
const Input = (p) => { const C = NS().Input; return C ? React.createElement(C, p) : null; };
const SegmentedToggle = (p) => { const C = NS().SegmentedToggle; return C ? React.createElement(C, p) : null; };
const StepIndicator = (p) => { const C = NS().StepIndicator; return C ? React.createElement(C, p) : null; };
const PermissionItem = (p) => { const C = NS().PermissionItem; return C ? React.createElement(C, p) : null; };
const Checkbox = (p) => { const C = NS().Checkbox; return C ? React.createElement(C, p) : null; };
const Icon = (p) => { const C = NS().Icon; return C ? React.createElement(C, p) : null; };
const Num = (p) => { const C = NS().Num; return C ? React.createElement(C, p) : null; };
const STEPS = ["Fund", "Permissions", "Confirm"];

function HireFlow({ agent, sheet, onClose, onDone }) {
  const [step, setStep] = React.useState(0);
  const [amount, setAmount] = React.useState("500");
  const [mode, setMode] = React.useState("paper");
  const [notify, setNotify] = React.useState(true);
  const [done, setDone] = React.useState(false);
  const cat = (NS().Category || (() => ({})))(agent.categoryId);
  const cap = Math.max(1, Math.round(Number(amount || 0) / 2));

  if (done) {
    return (
      <Modal sheet={sheet} title="" header={<span className="fl-modal__title">Agent hired</span>} onClose={onClose}
        footer={<><Button variant="ghost" onClick={onClose}>Back to marketplace</Button><span style={{ flex: 1 }} /><Button variant="primary" size="lg" onClick={onDone}>Open My agents</Button></>}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "8px 0 4px", textAlign: "center" }}>
          <span className="fl-card__glyph" style={{ width: 44, height: 44, color: "var(--live)", borderColor: "var(--live)", background: "var(--live-tint)" }}>
            <Icon name="success" size={22} />
          </span>
          <span style={{ font: "var(--type-section-title)" }}>Agent is now watching your position.</span>
          <p style={{ font: "var(--type-body-md)", color: "var(--text-muted)", maxWidth: "40ch" }}>
            {agent.name} is {mode === "live" ? "live" : "running in paper mode"} with ${amount} USDT delegated. You will see its first action in your run log.
          </p>
        </div>
        <div style={{ borderTop: "1px solid var(--line-1)" }}>
          <PermissionItem kind="info" note="Revoking is a single on-chain transaction.">You can pause or revoke it at any time from My agents.</PermissionItem>
        </div>
      </Modal>
    );
  }

  const footer = (
    <>
      <Button variant="ghost" onClick={() => (step === 0 ? onClose() : setStep(step - 1))}>{step === 0 ? "Cancel" : "Back"}</Button>
      <span style={{ flex: 1 }} />
      <Button variant="primary" size="lg" onClick={() => (step === 2 ? setDone(true) : setStep(step + 1))}>
        {step === 0 ? "Continue" : step === 1 ? "Grant and continue" : `Confirm and hire ${agent.name}`}
      </Button>
    </>
  );

  return (
    <Modal sheet={sheet} onClose={onClose} footer={footer}
      header={<StepIndicator steps={STEPS} current={step} compact={sheet} />}>
      {step === 0 && (
        <>
          <Input label="Capital to delegate" mono prefix="$" suffix="USDT" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
            hint="Held in your own smart account. You can withdraw at any time." />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <span className="fl-field__label">Mode</span>
            <SegmentedToggle accent value={mode} onChange={setMode} options={[{ value: "paper", label: "Paper" }, { value: "live", label: "Live" }]} />
            <span className="fl-field__hint">{mode === "paper" ? "Paper mode uses live prices and no real funds. Switch to live whenever you want." : "Live mode moves real funds inside the limits you set next."}</span>
          </div>
        </>
      )}

      {step === 1 && (
        <div>
          <p style={{ font: "var(--type-body-md)", color: "var(--text-muted)", marginBottom: 6 }}>
            {agent.name} will be able to do exactly this, and nothing else:
          </p>
          <PermissionItem>Spend up to <b>{cap} USDT</b> per day from the ${amount} you delegated.</PermissionItem>
          <PermissionItem>Trade only <b>{agent.pair || "BNB / USDT"}</b> on {agent.protocol}.</PermissionItem>
          <PermissionItem kind="deny">Send funds to any wallet but yours.</PermissionItem>
          <PermissionItem kind="deny">Touch the rest of your wallet.</PermissionItem>
          <PermissionItem kind="info" note="Revoking is a single on-chain transaction.">You can revoke anytime.</PermissionItem>
          <div style={{ paddingTop: 14 }}>
            <Checkbox checked={notify} onChange={setNotify}>Email me if this agent pauses itself.</Checkbox>
          </div>
        </div>
      )}

      {step === 2 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, border: "1px solid var(--line-1)", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)" }}>
            <span className="fl-card__glyph" style={{ color: cat.color, borderColor: cat.color, background: cat.tint }}><Icon name={cat.icon} size={17} /></span>
            <div>
              <div className="fl-card__name">{agent.name}</div>
              <div className="fl-cat" style={{ marginTop: 3 }}>{cat.label} · {agent.protocol}</div>
            </div>
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            {[["Capital delegated", `$${amount} USDT`], ["Mode", mode === "live" ? "Live" : "Paper"], ["Daily spending limit", `${cap} USDT`], ["Fee", `${agent.price} ${agent.priceUnit}`], ["You keep control of", "Withdrawals and revoking"]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12, font: "var(--type-body-md)" }}>
                <span style={{ color: "var(--text-subtle)" }}>{k}</span><Num value={v} tone="flat" style={{ color: "var(--ink-1)" }} />
              </div>
            ))}
          </div>
          <PermissionItem kind="info" note="One signature. No token approvals to unknown contracts.">Confirming grants a scoped session key, not wallet access.</PermissionItem>
        </div>
      )}
    </Modal>
  );
}

Object.assign(window, { HireFlow });
})();
