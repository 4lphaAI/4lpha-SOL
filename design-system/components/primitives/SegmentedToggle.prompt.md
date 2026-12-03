Segmented control for 2–3 mutually exclusive options — the Live / Paper switch in hire step 1, chart ranges, and dashboard tabs.

```jsx
<SegmentedToggle accent value={mode} onChange={setMode} options={[{ value: "paper", label: "Paper" }, { value: "live", label: "Live" }]} />
<SegmentedToggle value={range} onChange={setRange} options={["7d", "30d", "90d"]} />
```

`accent` gold-fills the active option and is only for mode switches where the choice changes whether real money moves.
