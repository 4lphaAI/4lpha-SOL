(function () {
const SCENES = [
  { t: 0, title: "Your budget becomes a ladder", body: "The capital you delegate is split into price levels above and below the market. Nothing outside it is touched." },
  { t: 1500, title: "Buys sit below, sells sit above", body: "Each level is a narrow resting position on PancakeSwap v3 — USDT waiting to buy below the price, BNB waiting to sell above it." },
  { t: 3100, title: "Price drops into a buy level", body: "BNB trades down to $608. That level converts your USDT into BNB and the agent settles it." },
  { t: 4900, title: "A sell is armed one level up", body: "Right after the fill, the matching sell goes out at $616. The ladder is always two-sided." },
  { t: 6400, title: "Price comes back, the sell fills", body: "The BNB is sold at $616. The spread, minus swap fees and gas, is realized profit." },
  { t: 8200, title: "The buy re-arms, and it repeats", body: "Every completed round trip banks a spread. A price that keeps moving sideways is what the agent feeds on." },
];
const TOTAL = 10000;
const LEVELS = [
  { p: 640, side: "sell" }, { p: 632, side: "sell" }, { p: 624, side: "sell" },
  { p: 608, side: "buy" }, { p: 600, side: "buy" }, { p: 592, side: "buy" },
];
const FILLS = [
  { t: 4200, tone: "buy", text: "Bought 0.42 BNB at $608.00", sub: "grid level 3 · fee $0.18" },
  { t: 7500, tone: "sell", text: "Sold 0.42 BNB at $616.00", sub: "round trip closed · +$5.82" },
];
const X0 = 66, X1 = 560, N = 170, VW = 700, VH = 292;
const y = (p) => 262 - (p - 588) * (222 / 60);
const BUY = "var(--cat-lp)", SELL = "var(--warn)";

function GridExplainer({ pair = "BNB / USDT", protocol = "PancakeSwap v3", budget = "500 USDT" }) {
  const [e, setE] = React.useState(0);
  const [playing, setPlaying] = React.useState(true);
  const [pts, setPts] = React.useState(() => new Array(N).fill(y(616)));
  const st = React.useRef({ e: 0, cur: y(616), last: 0, playing: true, seed: 0 });
  st.current.playing = playing;

  React.useEffect(() => {
    let raf;
    const loop = (ts) => {
      const s = st.current;
      const dt = s.last ? Math.min(64, ts - s.last) : 16;
      s.last = ts;
      if (s.playing) s.e = (s.e + dt) % TOTAL;
      const ev = s.e;
      const target = ev < 3100 ? 616 : ev < 4900 ? 607.4 : ev < 6400 ? 610 : ev < 8400 ? 616.6 : 616;
      s.seed += dt / 1000;
      const jitter = Math.sin(s.seed * 2.1) * 1.6 + Math.sin(s.seed * 6.7) * 0.9 + Math.sin(s.seed * 17.3) * 0.4;
      s.cur += (y(target + jitter) - s.cur) * 0.12;
      setPts((prev) => { const nx = prev.slice(1); nx.push(s.cur); return nx; });
      setE(ev);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const sceneIdx = SCENES.reduce((acc, s, i) => (e >= s.t ? i : acc), 0);
  const scene = SCENES[sceneIdx];
  const jump = (i) => { st.current.e = SCENES[i].t + 1; setE(SCENES[i].t + 1); };

  const state = (lv) => {
    if (lv.p === 608) return e < 4200 ? "armed" : e < 8400 ? "filled" : "armed";
    if (lv.p === 616) return e < 5100 ? "hidden" : e < 7500 ? "armed" : e < 8400 ? "filled" : "hidden";
    return "armed";
  };
  const rows = [...LEVELS, { p: 616, side: "sell", derived: true }];
  const path = pts.map((py, i) => `${(X0 + (i * (X1 - X0)) / (N - 1)).toFixed(1)},${py.toFixed(1)}`).join(" ");
  const headY = pts[pts.length - 1];
  const pulse = FILLS.find((f) => e >= f.t && e < f.t + 650);
  const feed = FILLS.filter((f) => e >= f.t);

  return (
    <section style={{ border: "1px solid var(--border-card)", borderRadius: "var(--radius-md)", background: "var(--surface-card)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "16px 20px", borderBottom: "1px solid var(--line-1)" }}>
        <span style={{ font: "var(--type-card-title)" }}>How this agent works</span>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ font: "var(--type-mono-xs)", color: "var(--text-subtle)" }}>{pair} · {protocol}</span>
          <button onClick={() => setPlaying((p) => !p)} style={{ font: "var(--type-mono-xs)", color: "var(--text-muted)", background: "none", border: "1px solid var(--line-2)", borderRadius: 999, padding: "3px 10px", cursor: "pointer" }}>{playing ? "Pause" : "Play"}</button>
        </div>
      </div>

      <div style={{ padding: "8px 12px 0" }}>
        <svg viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block", width: "100%", height: "auto" }}>
          <text x={X0 - 6} y={y(616) - 84} textAnchor="end" style={{ font: "var(--type-mono-xs)", fill: "var(--warn)" }}>SELLS</text>
          <text x={X0 - 6} y={y(616) + 96} textAnchor="end" style={{ font: "var(--type-mono-xs)", fill: "var(--cat-lp)" }}>BUYS</text>
          {rows.map((lv, i) => {
            const s = state(lv);
            if (s === "hidden") return null;
            const born = lv.derived ? 0 : 120 + i * 90;
            const on = e > born;
            const c = lv.side === "buy" ? BUY : SELL;
            return (
              <g key={lv.p} style={{ opacity: on ? (s === "filled" ? 0.34 : 1) : 0, transition: "opacity .5s ease" }}>
                <line x1={X0} y1={y(lv.p)} x2={X1} y2={y(lv.p)} stroke={c} strokeWidth="2.5" strokeLinecap="round" style={{ transition: "stroke-dasharray .3s ease" }} strokeDasharray={s === "filled" ? "3 6" : undefined} />
                <text x={X1 + 12} y={y(lv.p) + 4} style={{ font: "var(--type-mono-xs)", fill: s === "filled" ? "var(--text-subtle)" : c }}>
                  ${lv.p} {s === "filled" ? "FILLED" : lv.side === "buy" ? "BUY" : "SELL"}
                </text>
              </g>
            );
          })}
          <polyline points={path} fill="none" stroke="var(--brand)" strokeWidth="1.8" strokeLinejoin="round" />
          {pulse && <circle cx={X1} cy={y(pulse.tone === "buy" ? 608 : 616)} r={10 + ((e - pulse.t) / 650) * 26} fill="none" stroke={pulse.tone === "buy" ? BUY : SELL} strokeWidth="1.5" opacity={1 - (e - pulse.t) / 650} />}
          <circle cx={X1} cy={headY} r="4.5" fill="var(--brand)" />
          <circle cx={X1} cy={headY} r="11" fill="none" stroke="var(--brand-line)" />
        </svg>
      </div>

      <div style={{ display: "flex", gap: 8, padding: "4px 20px 0", flexWrap: "wrap" }}>
        {feed.map((f) => (
          <span key={f.t} style={{ display: "inline-flex", gap: 8, alignItems: "baseline", font: "var(--type-mono-xs)", padding: "5px 10px", borderRadius: "var(--radius-sm)", border: `1px solid ${f.tone === "buy" ? "var(--cat-lp-tint)" : "var(--warn-tint)"}`, background: f.tone === "buy" ? "var(--cat-lp-tint)" : "var(--warn-tint)", color: "var(--ink-1)" }}>
            {f.text}<span style={{ color: "var(--text-subtle)" }}>{f.sub}</span>
          </span>
        ))}
      </div>

      <div style={{ padding: 20, display: "grid", gap: 6 }}>
        <span style={{ font: "var(--type-mono-xs)", color: "var(--text-subtle)" }}>STEP {sceneIdx + 1} / {SCENES.length}</span>
        <span style={{ font: "var(--type-card-title)" }}>{scene.title}</span>
        <p style={{ font: "var(--type-body-md)", color: "var(--text-muted)", maxWidth: "70ch", textWrap: "pretty" }}>{scene.body}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: `repeat(${SCENES.length},1fr)`, gap: 6, padding: "0 20px 20px" }}>
        {SCENES.map((s, i) => (
          <button key={s.t} onClick={() => jump(i)} title={s.title}
            style={{ height: 3, borderRadius: 999, border: "none", padding: 0, cursor: "pointer", background: i === sceneIdx ? "var(--brand)" : "var(--line-2)", transition: "background .3s ease" }} />
        ))}
      </div>

      <div style={{ borderTop: "1px solid var(--line-1)", padding: "14px 20px", display: "flex", gap: 24, flexWrap: "wrap", font: "var(--type-mono-xs)", color: "var(--text-subtle)" }}>
        <span>LADDER {budget}</span><span>SPACING $8</span><span>SKIPS TRADES BELOW ITS FEE FLOOR</span>
      </div>
    </section>
  );
}
Object.assign(window, { GridExplainer });
})();
