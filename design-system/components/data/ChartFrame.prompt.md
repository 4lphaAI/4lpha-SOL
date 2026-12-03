Container for any performance chart — the agent detail page's track record, and PnL over time on a hired agent.

```jsx
<ChartFrame title="Cumulative PnL" value="+$1,284.30" valueTone="profit"
  right={<SegmentedToggle value="30d" options={["7d","30d","90d"]} />}
  series={[0,40,30,80,120,110,180,240]} axis={["12 Jun","27 Jun","Today"]} />

<ChartFrame title="Realized APR" value="14.2%" series={apr}
  stale="Data as of 5 min ago — BscScan indexer is lagging." />
```

- One line, 1.5px, gold by default. Three faint gridlines only; no axes, no legend, no tooltips in mock work.
- Never show zeros when data is missing: pass the `stale` sentence and keep the last known values.
