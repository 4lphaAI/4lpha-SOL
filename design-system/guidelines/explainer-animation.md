# Pattern — Explainer animation panel

**When to use.** A product surface that has to teach a mechanism, not report a number: how a grid agent places and refills orders, how a rebalance moves a range, how a repayment saves a loan. It replaces the chart-plus-log pair on pages where the user's real question is *"what will this thing actually do with my money?"*.

**When not to use.** Never as decoration, and never on top of live data. If the panel would show real balances or fills, it is a chart, not an explainer. One explainer per screen, maximum.

Reference implementation: `ui_kits/marketplace/GridExplainer.jsx` (Grid Keeper detail page).

---

## The shape

A single card, in this order, top to bottom:

1. **Header** — `How this agent works`, plus a mono `PAIR · PROTOCOL` context string and a pill `Pause` / `Play` toggle. The toggle is required: a looping animation the user cannot stop is hostile.
2. **Stage** — one `<svg>` with a `viewBox`, `width:100%`, `height:auto`. Never a fixed pixel height, never `<canvas>` (loses tokens and text rendering).
3. **Receipt strip** — 0–2 mono chips that appear as the loop reaches each event ("Bought 0.42 BNB at $608.00 · fee $0.18"). Same numbers the real product would print.
4. **Caption block** — `STEP n / N` in mono subtle, the step title at `--type-card-title`, one sentence of body at `--type-body-md`, `max-width:70ch`.
5. **Step rail** — N 3px pill segments, active one `--brand`, the rest `--line-2`. Clicking one jumps the loop to that step. This is the whole navigation.
6. **Footer facts** — one hairline-topped row of mono constants (`LADDER 500 USDT`, `SPACING $8`, `SKIPS TRADES BELOW ITS FEE FLOOR`).

## The rules

**One authored timeline, no per-element animation state.** Declare scenes as `{t, title, body}` in ms, keep total loop length in one constant, advance a single `elapsed` in a `requestAnimationFrame` loop, and derive *everything* — which levels exist, which are filled, which receipts show, the current step — as a pure function of `elapsed`. No chained `setTimeout`, no CSS keyframes driving meaning. That is what makes step-jumping and pausing one line each.

**Loop ~10s, steps 1.5–2s.** Ten seconds is the budget — most users will not watch a second lap. Six steps is the ceiling; four is usually better. Each step is one idea and one sentence.

**Two motion registers, never mixed.** Continuous motion is the *market* (the price line jitters and eases toward a scripted target). Discrete motion is the *agent* (a level appears, fills, dims to a dashed stub; a pulse ring expands once at the fill). Nothing else moves. No parallax, no easing on the whole card, no entrance animation on the panel itself.

**The market is scripted, not simulated.** Ease `cur += (target - cur) * ~0.12` with a small sum of sines for texture, and set `target` per scene. Fills fire at authored timestamps, not at detected line crossings — a crossing that misses by a pixel breaks the lesson.

**Read from the same tokens as everything else.** `--brand` is the price line only. Buy side `--cat-lp`, sell side `--warn` — the two sides must be different hues and neither may be `--profit`/`--loss`, which stay reserved for real PnL. Filled levels drop to ~34% opacity and go `stroke-dasharray:"3 6"`; they are never recoloured. Labels are `--type-mono-xs`.

**Trail geometry.** Fixed-length point array (~170), x positions derived from the index across the plot width, price head pinned at the right edge with a 4.5px `--brand` dot and an 11px `--brand-line` ring. Push and shift each frame — no growing array, no re-scaling axes.

**Copy is the payload.** Second person, present tense, concrete numbers, and the honest cost named at least once ("The spread, minus swap fees and gas, is realized profit"). If the animation would be unclear with the captions removed, the animation is wrong; if the captions read fine with the animation removed, the captions are right.

**Fallbacks.** Gate the panel behind the thing it explains (`agent.categoryId === "grid"`) and leave the chart path intact for everything else. Respect `prefers-reduced-motion`: keep the panel, stop the rAF loop, show the final composed state and let the step rail drive it.

## Skeleton

```jsx
const SCENES = [{ t: 0, title, body }, { t: 3000, ... }];        // authored
const TOTAL = 10000;
const st = React.useRef({ e: 0, cur: y(mid), last: 0, playing: true });

// one loop: advance elapsed, ease the market, push the trail, re-render
// one pure function per animated thing:
const state = (level, e) => e < 4200 ? "armed" : e < 8400 ? "filled" : "armed";
const sceneIdx = SCENES.reduce((a, s, i) => (e >= s.t ? i : a), 0);
const jump = (i) => { st.current.e = SCENES[i].t + 1; };
```
