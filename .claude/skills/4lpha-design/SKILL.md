---
name: 4lpha-design
description: Use when building or reviewing any 4lpha SOL user interface (web app screens, copilot panel, deploy flow, dashboard, explainers, mocks). Points to the 4lpha design system in this repository: tokens, components, copy rules, icons and logo rules.
user-invocable: true
---

The 4lpha design system lives in `design-system/` at the repository root. It is the same system the other 4lpha editions use; the SOL edition follows it so the products stay consistent.

1. Read `design-system/readme.md` (voice, copy rules, visual foundations, iconography, logo rules).
2. Read `COPILOT-UI.md` section "Design system" for the SOL-specific rules: `design-system/tokens/*.css` wins over hex values quoted in the readme, how components are ported to TSX, the lint config, and the BNB-to-Solana substitutions.
3. Before using a component, read its `.prompt.md` and `.d.ts` in `design-system/components/`.
4. For any surface that teaches a mechanism (how Neutral Carry or Grid works), follow `design-system/guidelines/explainer-animation.md`.
5. Visual reference (this wins over the readme when they disagree): `design-system/reference/standard-marketplace-home.webp` and the live UI kit `design-system/ui_kits/marketplace/index.html` with its plain `.jsx` files. View it with `node scripts/preview-design-system.mjs`, then `http://127.0.0.1:5178/ui_kits/marketplace/index.html`; it does not open from disk. Ignore `.sa.jsx`, `.offline.jsx`, `-standalone.jsx` and `index-*.html` export variants.
