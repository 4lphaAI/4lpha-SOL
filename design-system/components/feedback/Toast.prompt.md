Confirms an action that already completed. Bottom-right on desktop, top on mobile; one at a time.

```jsx
<Toast title="Agent is now watching your position." detail="Grid Keeper · 500 USDT delegated" onClose={dismiss} />
<Toast tone="warning" title="Health Guard repaid 240 USDT for you." detail="Health factor 1.18 → 1.62"
  action={<Button variant="ghost" size="sm" iconRight={<Icon name="external" size={13} />}>BscScan</Button>} />
<Toast tone="danger" title="Permissions revoked." detail="Grid Keeper can no longer trade." />
```

Write the title as the outcome the user cares about, not the mechanism ("Agent is now watching your position", not "Session key granted").
