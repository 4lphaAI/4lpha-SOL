# 4lpha Marketplace — Design System

An AI agent marketplace on BNB Chain. Everyday DeFi users browse a catalogue of autonomous agents, compare their on-chain track records, and hire one in three steps: fund → grant scoped permissions → confirm. After hiring, they run their agents from a dashboard: status, PnL, activity log, pause, revoke.

This is a **dense operational trading product**, not a marketing site. The bar every screen is designed against: *someone with zero crypto-agent knowledge should get from landing to an activated agent without hitting a dead end.* Every screen answers three questions at a glance — what is this agent, is it good, what does it cost.

## Sources this system was built from

Read-only codebases attached to this project (paths as mounted):

| Source | What it contributed |
| --- | --- |
| `4alpha/` | The production Next.js app (`app/`, `components/`). `app/globals.css` gave the token structure and the shadcn/base-ui conventions; `components/ui/button.tsx` the button variant set; `components/agents/AgentWorkspace.tsx` the agent roster, filter and status/risk vocabulary; `app/layout.tsx` the shipped fonts (Geist, Geist Mono — since swapped to Inter Tight / IBM Plex Mono per design direction) and the product's own copy (`>_agentic layer for meme coin`, domain `4lpha.tech`). `landing/`, `landing-preview/`, `4lpha-marketing/` and `video/` are terminal/CRT-styled marketing surfaces. `public/` supplied the logo files. |
| `4lpha-0G/` | The 0G Galileo deployment. `components/app/` supplied the small operational primitives we systematized: `StatusBadge`, `RunLogItem`, `HashPill`, `PolicyLimitEditor`, `RiskLimitRow`, `NetworkBadge`. `lib/mock-data.ts` and `contracts/PolicyVault*.sol` supplied the policy/permission vocabulary (daily exposure, min-amount-out guard, session keys, "you can revoke anytime"). |
| `4lpha-canton/` | Canton deployment — not used for visual language. |
| `4lpha-fourmeme-skill/` | Backend agent skill (CLI, schemas, integrations). No UI. |

Uploaded assets: `uploads/4lpha logo offical.png`, `uploads/4lpha_logo_180.png` — both copied into `assets/`.

### Where this system deliberately departs from the current app

The attached codebase is **teal-accented** (`--primary: #1ee8c5`), heavily rounded (`--radius: 1rem`, cards at 28px), and layers animated ambient gradients, CRT scanlines and inner-highlight shadows. The brief for the marketplace is the opposite: dark-first near-black, a single BNB-style green accent used sparingly, flat surfaces, 1px hairlines, tighter radii, no gradients or glow. **This system is the evolution, not a copy** — so:

- teal → 4lpha green (`--brand #86DC57`)
- radii 28/18px → 10/6px
- ambient gradient surfaces → flat `#0A0A0A → #1C1C1C` value steps
- inner-highlight + coloured shadows → two neutral shadows, modal and pop only
- Fonts swapped to Inter Tight / IBM Plex Mono to match a requested reference direction (predict.fun-style grotesk)

What carried over unchanged: the four-state status vocabulary (running/armed, paused, draft, error → live, paused, warning, danger), the emerald/amber/rose semantic tones, mono tabular numerals for every figure, and the policy-sentence framing of permissions.

---

## Contents

| Path | What's there |
| --- | --- |
| `styles.css` | The single entry point consumers link. `@import`s only. |
| `tokens/` | `fonts.css` `colors.css` `typography.css` `spacing.css` `borders.css` `motion.css` `base.css` |
| `components/components.css` | The `.fl-*` classes every component renders. Imported by `styles.css`. |
| `components/` | React primitives, grouped: `primitives/` `badges/` `data/` `agents/` `feedback/` `icons/` |
| `components/categories.js` | The four agent categories: colour, icon, canonical headline metric. |
| `guidelines/` | 16 foundation specimen cards (Colors, Type, Spacing, Brand), plus `explainer-animation.md`. |
| `guidelines/explainer-animation.md` | Pattern recipe for the animated "How this agent works" panel — use it for any future mechanism explainer. |
| `ui_kits/marketplace/` | Click-through recreation of all six product screens. See its README. |
| `templates/marketplace/` | Starting template consuming projects can copy: the marketplace home (nav, filter chips, sort, Agent Card grid). |
| `assets/` | Logos. `assets/icons/icons.svg` — the icon sprite for non-React use. |
| `SKILL.md` | Agent Skills front-matter for using this system in Claude Code. |

### Components

Every component is `window.Ds4lphaMarketplaceDesignSystem_2fcb39.<Name>` after loading `_ds_bundle.js`.

**`components/primitives/`** — `Button`, `IconButton`, `Input`, `Select`, `Checkbox`, `SegmentedToggle`
**`components/badges/`** — `StatusBadge`, `TierBadge`, `FilterChip`, `Num`, `AgenticWalletBadge`
**`components/data/`** — `MetricTile`, `DenseRow` (+ `DenseRowHeader`), `ActivityRow`, `ChartFrame`, `Skeleton` (+ `SkeletonCard`, `SkeletonMetric`)
**`components/agents/`** — `AgentCard`, `PermissionItem`, `StepIndicator`
**`components/feedback/`** — `Modal`, `Toast`, `EmptyState`
**`components/icons/`** — `Icon`, `iconNames`

Each has a sibling `.d.ts` (props contract) and `.prompt.md` (when to use it, with examples). Read the `.prompt.md` before using a component — the usage rules matter more than the props.

#### Intentional additions
The attached repos are Tailwind + shadcn/base-ui apps with only one extracted primitive (`components/ui/button.tsx`); the rest of the UI is inline classes. So the component inventory here is the one the brief specifies, plus:

- **`Icon`** — a wrapper for this system's own glyph set (the repos use `lucide-react`, which is not available to consumers of a plain-HTML design system).
- **`Num`** — the "every number is mono, tabular and tone-coloured" rule made mechanical. It replaces the repeated `statToneClass()` helpers found across `AgentWorkspace.tsx` and `lib/format.ts`.
- **`DenseRowHeader`**, **`SkeletonCard`**, **`SkeletonMetric`** — shape-specific variants, not new families.

---

## CONTENT FUNDAMENTALS

**Voice: a competent operator explaining your money to you.** Plain, factual, second person. The user is "you"; the product is "we" only when it commits to something ("We run a paper-mode trial before your card goes live"). Agents are always "it", never "he/she" and never anthropomorphised beyond what they do.

**Casing is sentence case, everywhere.** Buttons: "Hire agent", "Grant and continue", "Browse the marketplace". Never Title Case, never ALL CAPS in prose. The only uppercase in the system is the 10px mono eyebrow label above a metric: `30D PNL`, `TOTAL DELEGATED`, `POSITIONS SAVED`.

**Say what happened, not what the mechanism is.**
- ✅ "Agent is now watching your position." ❌ "Session key granted."
- ✅ "Repaid 240 USDT to protect your position." ❌ "executeRepay() succeeded"
- ✅ "Skipped a trade — slippage above your 0.75% limit." ❌ "Tx reverted: MIN_AMOUNT_OUT"

**Permissions are sentences with numbers in them, never key-value settings.** This is the most important copy rule in the product. Amounts go in mono inside the sentence:
> Spend up to **500 USDT** per day from your funding balance.
> Trade only **BNB / USDT** on PancakeSwap v3.
> ✕ Withdraw funds to any wallet but yours.
> You can revoke this at any time.

Hex addresses, ABI names and contract jargon never appear in a permission line. They belong in the on-chain identity block, mono and labelled.

**Taglines: one sentence, one job, no jargon.** Max ~90 characters, always a verb the user recognises.
> "Places a ladder of buy and sell orders around BNB, and keeps refilling it."
> "Watches your loan and repays a little before you get liquidated."
> "Moves idle stablecoins to whichever lender pays most that day."

**Never a bare zero when data is missing.** Degraded state says so and keeps the last known number: "Data as of 5 min ago — BscScan indexer is lagging."

**Empty states name the next step.** "No agents hired yet" + "Pick an agent, set a spending limit, and it starts working on your position. You can revoke it at any time." + one gold button.

**Reassurance is placed, not repeated.** "You can revoke anytime" appears once per flow — under the Hire CTA, in the permission list, and in the success state. Not in every paragraph.

**No emoji. Ever.** Not in UI, not in empty states, not in toasts. Status is a coloured dot; categories are glyphs. (The marketing surfaces in `4alpha/landing/` use terminal affectations — `>_`, blinking cursors, `SYSTEM ONLINE` — those belong to marketing and must not leak into the product.)

**Numbers are formatted, not raw.** Signed percentages to one decimal (`+18.2%`), currency with thousands separators and two decimals when precision matters (`+$1,284.30`), counts bare (`412 hiring`), hashes truncated middle-out (`0x8f2a…c41`), durations human (`4m ago`, `in 3m`, `412d`).

---

## VISUAL FOUNDATIONS

### Surfaces and depth
Five near-black values, and depth is a **step in value plus a hairline** — nothing else. `--void #0A0A0A` is the page; `--base #0E0E0E` is sunken (inset metric strips, table headers); `--raised #121212` is a card; `--raised-2 #161616` is card hover and the modal; `--raised-3 #1C1C1C` is an active segment or a toast. There are no gradients on any surface in the product. No glow, no neon, no glass except the sticky header (`backdrop-filter: saturate(1.1) blur(12px)` over `rgb(10 10 10 / 0.86)`).

### Borders
Every border in the system is **1px, white, at 7% / 12% / 20%**. `--line-1` for cards and row separators, `--line-2` for controls and the modal edge, `--line-3` for hover and active. There are no 2px borders and no coloured borders — a category hue appears as a border only on the 32px glyph tile inside an Agent Card, and on filter-chip dots. Empty states are the one dashed border, so they read as a gap in content rather than a card.

### Shadows
Two, both neutral black, both reserved for things that float: `--shadow-pop` (`0 8px 24px / 48%`) for toasts and dropdowns, `--shadow-modal` (`0 24px 64px / 60%`) for the modal and bottom sheet. Cards, rows, chips and buttons are completely flat. No inner highlights (the current app's `inset 0 1px 0 rgba(255,255,255,.04)` is dropped deliberately).

### Colour behaviour
Gold is the only accent and it is **rationed**: the one primary button on a screen, the active step dot, the focus ring, the chart line, and a 10%-alpha tint behind the Verified badge. It is never a large fill, never a background, never a heading colour. An active filter chip goes one surface step *lighter*, not gold — because on a marketplace grid nothing should compete with the Hire buttons.

Semantics are absolute: green is profit or a safe state, red is loss or danger, and neither is ever used decoratively. Capital amounts and counts stay **neutral** — a large delegated balance is not good news. The four category hues sit at equal lightness (oklch L≈0.70, C≈0.10, hues 205 / 258 / 305 / 350) so no category looks more important than another, and they appear only as 6–8px dots, glyph tiles and chip accents.

### Typography
Inter Tight for everything readable, IBM Plex Mono with tabular figures for every number a user could compare. Titles are Semibold at `-0.02em`; body is Regular. The scale is dense — 13px is the workhorse row/label size, 14px for sentences the user must actually read (permissions, taglines, hints), 18px section titles, 28px page titles, 22px metrics. Uppercase appears only as the 10px mono eyebrow with `0.09em` tracking. Nothing in the product is below 10px, and nothing above 36px.

### Spacing rhythm
4px base. Controls 12/16 internal, cards 20 (`--card-pad`), rows 14×16 (`--row-pad-y`/`--row-pad-x`), sections 32, page bottom 72. Control heights are 28 / 34 / 40 — 40 for anything that commits money. Grid gap is 16px; the card grid is `repeat(auto-fill, minmax(300px, 1fr))` and collapses to one column under 760px. Page max width 1280 with 24px gutters (16 on mobile).

### Corner radii
Tight and mechanical: 4 (checkbox, small tags), 6 (buttons, inputs), 10 (cards, panels), 14 (modal, sheet), pill only for chips, dots and scrollbars. This is the clearest visual break from the current app's 18–28px cards.

### Imagery and backgrounds
There is **no product imagery**. No illustrations, no photography, no hero art, no repeating textures, no patterns. The only raster assets are the logo files. Density and interest come from information hierarchy, hairlines and mono numerals. If a screen feels empty, the fix is a real metric or a clearer sentence — not decoration.

### Animation
Short and calm, one easing family: `--ease-out cubic-bezier(0.2,0,0,1)` for state change, `--ease-in-out` for loops. 80ms press, 130ms hover and colour, 200ms modal and card hover, 320ms at most. Exactly two loops exist: the live status dot (2.4s opacity pulse, 1.4s for warning) and the skeleton (1.6s opacity pulse — an opacity pulse, not a shimmer sweep). Nothing bounces, nothing springs, nothing slides in from off-screen except the modal's 6px rise. `prefers-reduced-motion` kills all of it.

### Interaction states
- **Hover**: surface steps up one value (`--raised` → `--raised-2`), border steps up one alpha, muted text goes to `--ink-1`. Never a colour change on hover for non-primary elements.
- **Press**: `scale(0.98)` plus, for the primary button only, gold → `--brand-press #66BB3C`.
- **Focus**: `box-shadow: 0 0 0 2px var(--void), 0 0 0 3px var(--brand)` — a green ring with a black gap, never an outline offset.
- **Disabled**: `opacity: 0.4` and `cursor: not-allowed`, keeping the label readable ("At capacity", not a greyed-out mystery).
- **Selected**: one surface step up plus `--line-3`, no fill colour. Only mode switches (Live/Paper) and step dots get brand fill.

### Transparency and blur
Used in exactly three places: the sticky header (86% + blur), the modal scrim (`rgb(0 0 0 / 0.72)`, no blur — the page behind should stay legible so the user knows where they are), and 10–12% alpha tints behind status/category/tier badges. Nowhere else.

### Layout rules
The header is sticky, 56px, hairline-bottomed. The hire flow is a 480px centred modal on desktop and the *same content* as a bottom sheet under 720px — never a separate page. The dashboard stays a list at every width; only the marketplace grid reflows. Row actions (Pause, Revoke) are always visible, never behind a menu — on mobile they collapse to `sm` buttons, not an overflow.

---

## ICONOGRAPHY

**The 4lpha set is 29 original monochrome glyphs**, in `components/icons/Icon.jsx` (React) and `assets/icons/icons.svg` (sprite, `<use href="…#i-wallet">`). 24×24 grid, 1.75px stroke, round caps and joins, `currentColor`, no fills except small 1.1–1.5px radius dots used as indicators. Geometric and flat — circles, hexagons, rectangles, straight runs — with no perspective, no duotone, no rounded-blob shapes.

Sizes: **14px** inside badges and small buttons, **16px** default (rows, labels, buttons), **17–22px** in glyph tiles and section headers, 24px maximum. Icons never carry colour of their own: they inherit from the parent, which is how hover states carry through. The only coloured icons in the product are the four category glyphs, which take their category token inside a 32px tinted tile.

The four category glyphs are fixed and never substituted:

| Category | Glyph | Token |
| --- | --- | --- |
| Grid trading | `grid-trading` — price zigzag between two grid rails | `--cat-grid` |
| LP rebalancing | `lp-rebalance` — liquidity droplet inside two rotation arrows | `--cat-lp` |
| Yield optimization | `yield` — three rising bars with a trend arrow | `--cat-yield` |
| Health factor | `health-shield` — shield with a solid medical cross | `--cat-health` |

Remaining glyphs: `wallet` `activate` `pause` `key` `revoke` `live` `verified` `identity` `payment` `activity` `search` `filter` `settings` `sort` `external` `warning` `success` `info` `clock` `copy` `chevron-right` `chevron-down` `close` `plus` `arrow-right`.

**Rules**
- No emoji, ever. No Unicode symbols as icons (no `→`, `✓`, `•` in place of a glyph) — `arrow-right`, `success` and a styled dot exist for those.
- Never mix in a second icon library. The attached repos use `lucide-react`; this set replaces it for design work, and the two must not appear on the same screen (different construction and optical weight).
- Every row that corresponds to a transaction ends with `external` next to a truncated hash, linking to BscScan.
- `verified` (octagon + tick) is only ever the Verified tier. `success` (circle + tick) is only ever a completed action. Do not swap them.

### Logo
`assets/logo-wordmark-transparent.png` (430×101, transparent) is the primary wordmark — a green-to-teal circuit-etched `4LPHA_` with a trailing underscore, from the current brand. `assets/logo-mark-180.png` is the compact `4l` mark used in the app header at 22px, and `assets/logo-wordmark-official.png` is the high-resolution version on a white field.

The logo is used **as supplied** — never recoloured to gold, never re-drawn, never placed on a light background. In the app header it appears as the 22px mark plus "4lpha" set in Inter Tight Semibold 16px, which is how the shipped app does it. The wordmark's green/teal is the legacy brand colour and deliberately does not match the gold UI accent; keep logo and interface colour separate rather than reconciling them.

No vector logo was supplied — `4alpha/public/4lpha_logo.svg` in the repo is an empty `<image>` placeholder, so all logo assets here are raster. **Ask the brand owner for an SVG wordmark** before any print or large-format use.

---

## Known gaps and substitutions

- **Fonts are loaded from the Google Fonts CDN** (Inter Tight, IBM Plex Mono) rather than bundled binaries. The repo carries an unused `Switzer-Variable.woff2` in `4alpha/public/fonts/`; it is not referenced anywhere in the codebase, so it was left out. If Switzer is the intended display face, send the licensed files.
- **The icon set is authored for this system.** The attached repos use `lucide-react` and ship no icon assets, so there was nothing to copy; these 29 glyphs are original, drawn to the 24/1.75 spec in the brief.
- **Charts are a 1.5px line over three gridlines**, drawn from a plain number array. No charting library, no tooltips, no axes — a real implementation should keep the frame and the restraint.
- `4lpha-canton/` was read but contributed nothing visual.
