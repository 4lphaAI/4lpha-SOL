The hired-agents list on /my — a bordered row, deliberately not a card, so many agents stay scannable.

```jsx
<div className="fl-rows">
  <DenseRowHeader columns={["Agent", "PnL", ""]} />
  <DenseRow name="Grid Keeper" categoryId="grid" status="live"
    statusLine="12 buy levels armed · BNB/USDT" value="+$284.10" valueSub="since 12 Jun"
    actions={<><Button variant="secondary" size="sm">Pause</Button><Button variant="danger" size="sm">Revoke</Button></>} />
  <DenseRow name="Health Guard" categoryId="health" warning
    statusLine="Repaying 240 USDT — health factor hit 1.18" value="+$0.00" valueTone="flat"
    actions={<Button variant="secondary" size="sm">View</Button>} />
</div>
```

- `statusLine` is category-specific and written in plain language: grid → levels armed, health → what it is doing about the risk, yield → where capital sits, LP → current range.
- Pause and Revoke stay visible at all times — never behind a menu.
