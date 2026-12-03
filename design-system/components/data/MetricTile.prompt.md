One headline number with its label and context — the dashboard's three summary tiles and the four metric cards on an agent detail page.

```jsx
<MetricTile label="Total delegated" value="$4,820" note="across 3 agents" />
<MetricTile label="Total PnL" value="+$612.40" tone="profit" delta="+12.7%" note="all time" />
<MetricTile label="30d PnL" value="+18.2%" tone="profit" note="data as of 5 min ago" />
```

Use 3 or 4 per row, never 5. When data is stale, say so in `note` rather than showing a zero.
