The hero component of the marketplace. Every card shows exactly ONE headline metric, chosen by category — do not add a second number.

```jsx
<AgentCard name="Grid Keeper" categoryId="grid" protocol="PancakeSwap v3"
  tagline="Places a ladder of buy and sell orders around BNB, and keeps refilling it."
  metricValue="+18.2%" hiredCount={412} price="$12" priceUnit="per month" onHire={hire} />

<AgentCard name="Aegis LP" categoryId="lp" tier="registry" status="paused"
  tagline="Moves your liquidity back into range when price drifts."
  metricValue="+$412 vs -$96 IL" metricTone="profit" price="0.8%" priceUnit="performance fee" />
```

Headline metric per category — fixed, never mixed:
- grid → 30d PnL · lp → Fees earned vs IL · yield → Realized APR · health → Positions saved

Rules
- `tagline` explains the job in one sentence a first-time user understands.
- Registry agents render "View profile" instead of Hire and sit on the sunken surface.
- Category colour appears only in the 32px glyph tile and the category label — never as a card background.
