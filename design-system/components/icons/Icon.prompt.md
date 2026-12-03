Renders one glyph from the 4lpha icon set — use it for every icon in a 4lpha interface instead of an emoji, a Unicode character or a foreign icon library.

```jsx
<Icon name="grid-trading" size={16} />
<Icon name="live" size={14} color="var(--live)" title="Live" />
```

- 30 glyphs: grid-trading, lp-rebalance, yield, health-shield, wallet, activate, pause, key, revoke, live, verified, identity, payment, activity, search, filter, settings, sort, external, warning, success, info, clock, copy, chevron-right, chevron-down, close, plus, arrow-right.
- Default size 16px (row/label scale). 14px inside badges, 18–20px for section headers, 24px max.
- Colour comes from `currentColor` — set `color` on the parent, not the icon, so hover states carry through.
- Agent-category glyphs pair with their category colour token: `grid-trading`/`--cat-grid`, `lp-rebalance`/`--cat-lp`, `yield`/`--cat-yield`, `health-shield`/`--cat-health`.
