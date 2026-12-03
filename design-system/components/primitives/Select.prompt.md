Native select styled to match `Input` — the marketplace sort control and the category picker on /list-your-agent.

```jsx
<Select options={["Most hired", "Best 30d PnL", "Newest", "Lowest fee"]} />
<Select label="Category" options={[{ value: "grid", label: "Grid trading" }, { value: "lp", label: "LP rebalancing" }]} />
```

Sort controls render without a label; form pickers always carry one.
