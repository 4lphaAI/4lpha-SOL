/* Imported from the execution repo (web/components/deploy/HireGridDeploy.tsx →
   DeployProgress + the provisioning controls) as a static design mock. The live
   version drives these states from the plane; here a timer walks them. */
(function () {
const ARM_STEP = {
  grid: { title: "Arm the grid", hint: "Placed from your signed plan — no further signature" },
  lp: { title: "Open the position", hint: "Signs lpArm and opens the first position" },
  lending: { title: "Place the reserve", hint: "Signs lendingArm: one batch swaps BNB to USDT and supplies it to Venus" },
  health: { title: "Place the reserve", hint: "Signs lendingArm: one batch swaps BNB to USDT and supplies it to Venus" },
};
const FUND_HINT = {
  lending: "The reserve, the registration fee and the relay gas",
  health: "The reserve, the registration fee and the relay gas",
};

function deploySteps(kind) {
  const arm = ARM_STEP[kind] || { title: "Arm the agent", hint: "Placed from your signed plan — no further signature" };
  return [
    { key: "hire", title: "Sign the hire", hint: "One passkey signature creates the scoped session key and read session" },
    { key: "fund", title: "Fund the agent wallet", hint: FUND_HINT[kind] || "Only when the wallet cannot cover the registration fee" },
    { key: "grant", title: "Grant the session on chain", hint: "Your passkey authorises the session; the relay submits it" },
    { key: "converge", title: "Verify the grant", hint: "Relay, account, KeyStore and owner binding must all agree" },
    { key: "arm", title: arm.title, hint: arm.hint },
  ];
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
function StepMark({ state, index, color }) {
  const size = 22, r = 9;
  const base = { width: size, height: size, flex: "0 0 auto", display: "grid", placeItems: "center", position: "relative" };
  if (state === "active") return (
    <span className="fl-dp-anim" style={{ ...base, animation: "flDpRingIn 220ms ease-out both" }}>
      <svg width={size} height={size} viewBox="0 0 22 22" style={{ position: "absolute", inset: 0 }}>
        <circle cx="11" cy="11" r={r} fill="none" stroke="var(--line-1)" strokeWidth="2" />
      </svg>
      <span className="fl-dp-anim" style={{ position: "absolute", inset: 0, animation: "flDpSpin 1.6s linear infinite", willChange: "transform" }}>
        <svg width={size} height={size} viewBox="0 0 22 22" style={{ display: "block", transform: "rotate(-90deg)" }}>
          <circle className="fl-dp-anim" cx="11" cy="11" r={r} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" style={{ animation: "flDpDash 1.4s ease-in-out infinite" }} />
        </svg>
      </span>
      <span style={{ font: "var(--weight-medium) 10px/1 var(--font-mono)", color }}>{index + 1}</span>
    </span>
  );
  if (state === "done") return (
    <span className="fl-dp-anim" style={{ ...base, borderRadius: 999, background: "var(--profit)", color: "var(--surface-card)", animation: "flDpPop 360ms cubic-bezier(.2,.8,.2,1) both" }}>
      <svg width="12" height="12" viewBox="0 0 12 12"><path className="fl-dp-anim" d="M2.5 6.2 5 8.6 9.6 3.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="12" style={{ animation: "flDpDraw 280ms 120ms ease-out both" }} /></svg>
    </span>
  );
  if (state === "failed") return (
    <span style={{ ...base, borderRadius: 999, border: "1.5px solid var(--loss)", color: "var(--loss)", font: "var(--weight-medium) 11px/1 var(--font-mono)" }}>✕</span>
  );
  return (
    <span style={{ ...base, borderRadius: 999, border: "1.5px solid var(--line-1)", color: "var(--text-subtle)", font: "var(--weight-medium) 10px/1 var(--font-mono)", opacity: state === "skipped" ? 0.5 : 1 }}>{state === "skipped" ? "–" : index + 1}</span>
  );
}

/* base = finished share; span = share of the step in flight. While a step is
   active the bar creeps asymptotically toward ~90% of that step, and the drawn
   value eases toward the goal every frame — so it never jumps or stalls. */
function useSmoothProgress(base, span, running) {
  const [shown, setShown] = React.useState(0);
  const ref = React.useRef({ shown: 0, stepStart: performance.now(), base, span, running });
  const st = ref.current;
  if (st.base !== base || st.span !== span) { st.base = base; st.span = span; st.stepStart = performance.now(); }
  st.running = running;
  React.useEffect(() => {
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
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

function LinearProgress({ base, span, color, running, failed }) {
  const value = useSmoothProgress(base, span, running);
  const complete = !running && !failed && base >= 1;
  return (
    <div style={{ position: "relative", height: 4, borderRadius: 999, background: "var(--line-1)", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: "100%", transformOrigin: "left center", transform: `scaleX(${value})`, willChange: "transform", background: failed ? "var(--loss)" : complete ? "var(--profit)" : color, borderRadius: 999, transition: "background 300ms ease" }} />
      {running ? (
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: `${value * 100}%`, overflow: "hidden", borderRadius: 999 }}>
          <span className="fl-dp-anim" style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: "30%", minWidth: 40, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.32), transparent)", animation: "flDpShimmer 1.8s cubic-bezier(.4,0,.2,1) infinite", willChange: "transform" }} />
        </div>
      ) : null}
    </div>
  );
}

function DeployProgress({ kind, steps, color = "var(--cat-grid)" }) {
  return (
    <div style={{ display: "grid", gap: 2, padding: "6px 8px", borderRadius: "var(--radius-sm)", background: "var(--surface-sunken)", border: "1px solid var(--line-1)" }}>
      {deploySteps(kind).map(({ key, title, hint }, index) => {
        const step = steps[key] || { state: "pending" };
        return (
          <div key={key} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "9px 6px" }}>
            <StepMark state={step.state} index={index} color={color} />
            <span style={{ display: "grid", gap: 3, minWidth: 0, paddingTop: 2 }}>
              <span style={{ font: "var(--weight-medium) var(--text-sm)/1.2 var(--font-sans)", color: step.state === "pending" || step.state === "skipped" ? "var(--text-subtle)" : "var(--ink-1)" }}>{title}</span>
              <span style={{ font: "var(--weight-regular) var(--text-xs)/1.4 var(--font-sans)", color: step.state === "failed" ? "var(--loss)" : "var(--text-subtle)", overflowWrap: "anywhere" }}>
                {step.detail || hint}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

const IDLE = { hire: { state: "pending" }, fund: { state: "pending" }, grant: { state: "pending" }, converge: { state: "pending" }, arm: { state: "pending" } };

/* Scripted run: each entry is [delay ms, stepKey, state, detail?]. */
function script(agentId) {
  return [
    [0, "hire", "active", "Waiting for your passkey…"],
    [1400, "hire", "done", "Session key created for " + agentId],
    [0, "fund", "active", "Deposit sent. Waiting for it to land in the agent wallet…"],
    [2600, "fund", "done", "0.012 BNB landed in the agent wallet"],
    [0, "grant", "active", "Relay submitting the grant…"],
    [2000, "grant", "done", "Grant mined in block 48,211,907"],
    [0, "converge", "active", "Checking relay, account, KeyStore and owner binding…"],
    [1800, "converge", "done", "All four agree"],
    [0, "arm", "active", "Placing from your signed plan…"],
    [1600, "arm", "done", null],
  ];
}

const outlineBtn = (color) => ({ cursor: "pointer", flex: 1, padding: "12px 16px", borderRadius: "var(--radius-sm)", background: "transparent", border: `1px solid ${color}`, color, font: "var(--weight-medium) var(--text-sm)/1 var(--font-sans)" });
const solidBtn = (color) => ({ ...outlineBtn(color), background: color, color: "var(--surface-card)" });

function DeployRun({ kind, label, color = "var(--cat-grid)", onFinished, onOpenAgent, onReset, onClose }) {
  const [steps, setSteps] = React.useState(IDLE);
  const [status, setStatus] = React.useState("provisioning");
  const agentId = React.useMemo(() => (kind || "agent") + "-agent-" + String(Math.floor(Math.random() * 1e6)).padStart(6, "0"), [kind]);
  const timers = React.useRef([]);

  React.useEffect(() => { ensureKeyframes(); }, []);
  React.useEffect(() => {
    let t = 0;
    script(agentId).forEach(([delay, key, state, detail]) => {
      t += delay;
      timers.current.push(setTimeout(() => setSteps((s) => ({ ...s, [key]: { state, detail: detail || undefined } })), t));
    });
    timers.current.push(setTimeout(() => { setStatus("live"); onFinished && onFinished(); }, t + 200));
    return () => timers.current.forEach(clearTimeout);
  }, [agentId]);

  const cancel = () => {
    timers.current.forEach(clearTimeout);
    setSteps((s) => {
      const out = { ...s };
      Object.keys(out).forEach((k) => { if (out[k].state === "active") out[k] = { state: "failed", detail: "Cancelled before this step completed" }; else if (out[k].state === "pending") out[k] = { state: "skipped" }; });
      return out;
    });
    setStatus("cancelled");
  };

  const list = deploySteps(kind);
  const vals = list.map((s) => steps[s.key].state);
  const doneCount = vals.filter((v) => v === "done").length;
  const activeCount = vals.filter((v) => v === "active").length;
  const base = doneCount / list.length;
  const span = activeCount ? 1 / list.length : 0;
  const title = status === "live" ? "Agent deployed" : status === "cancelled" ? "Hire cancelled" : "Deploying " + (label || "agent");

  return (
    <div className="fl-dp-anim" onClick={(e) => { if (e.target === e.currentTarget && status !== "provisioning") (onClose || onReset)(); }}
      style={{ position: "fixed", inset: 0, zIndex: 1000, display: "grid", placeItems: "center", padding: 16, background: "rgba(6,8,10,0.62)", backdropFilter: "blur(3px)", animation: "flDpFade 160ms ease-out" }}>
      <div role="dialog" aria-modal="true" aria-label={title} className="fl-dp-anim"
        style={{ width: "100%", maxWidth: 440, display: "grid", gap: 16, padding: 20, borderRadius: "var(--radius-md)", background: "var(--surface-card)", border: "1px solid var(--border-card)", boxShadow: "0 24px 60px rgba(0,0,0,0.45)", animation: "flDpIn 200ms cubic-bezier(.2,.8,.2,1)" }}>
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
            <span style={{ font: "var(--weight-semibold) var(--text-md)/1.2 var(--font-sans)", color: "var(--ink-1)" }}>{title}</span>
            <span style={{ font: "var(--weight-medium) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{doneCount}/{list.length}</span>
          </div>
          <LinearProgress base={base} span={span} color={color} running={status === "provisioning"} failed={status === "cancelled"} />
          <span style={{ font: "var(--weight-regular) var(--text-xs)/1 var(--font-mono)", color: "var(--text-subtle)" }}>{agentId}</span>
        </div>
        <DeployProgress kind={kind} steps={steps} color={color} />
        {status === "cancelled" ? <p style={{ margin: 0, font: "var(--weight-regular) var(--text-sm)/var(--leading-normal) var(--font-sans)", color: "var(--text-muted)" }}>Cancellation recorded. Any session already granted is revoked; funds stay in your wallet.</p> : null}
        <div style={{ display: "flex", gap: 10 }}>
          {status === "provisioning" ? <button type="button" style={outlineBtn(color)} onClick={cancel}>Cancel hire safely</button> : null}
          {status === "cancelled" ? (<>
            <button type="button" style={outlineBtn("var(--line-1)")} onClick={onClose || onReset}><span style={{ color: "var(--ink-1)" }}>Close</span></button>
            <button type="button" style={solidBtn(color)} onClick={onReset}>Start a new hire</button>
          </>) : null}
          {status === "live" ? (<>
            <button type="button" style={outlineBtn("var(--line-1)")} onClick={onClose}><span style={{ color: "var(--ink-1)" }}>Close</span></button>
            <button type="button" style={solidBtn(color)} onClick={onOpenAgent}>Open the agent page</button>
          </>) : null}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { DeployProgress, DeployRun, deploySteps, StepMark, LinearProgress });
})();
