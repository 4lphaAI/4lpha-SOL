Labelled 40px text input — the only text field in the system; use `mono` for every amount, id or address.

```jsx
<Input label="Capital to delegate" mono prefix="$" suffix="USDT" defaultValue="500" hint="You can withdraw at any time." />
<Input icon={<Icon name="search" size={15} />} placeholder="Search agents" />
<Input label="ERC-8004 agent id" mono placeholder="8004:56:…" error="This id is not registered on BNB Chain." />
```

Hints carry the reassurance, not the label: "You can revoke anytime", "Paper mode uses live prices with no real funds."
