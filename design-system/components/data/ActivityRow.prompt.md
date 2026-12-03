Every row of the on-chain activity feed and the hired-agent run log. Each row that corresponds to a transaction links out to BscScan.

```jsx
<ActivityRow icon="activate" tone="live" title="Bought 0.42 BNB at grid level 3"
  detail="Filled at $612.40 · fee $0.18" time="4m ago" txHash="0x8f2a…c41" href="https://bscscan.com/tx/0x…" />
<ActivityRow timeline tone="warning" title="Repaid 240 USDT to protect your position"
  detail="Health factor recovered 1.18 → 1.62" time="09:41" txHash="0x11be…7a2" />
```

- Feed variant (agent detail) uses boxed icons; `timeline` variant (run log) uses a rail with nodes.
- Title says what the agent did for the user; `detail` carries the numbers. Never surface a raw address in the title.
