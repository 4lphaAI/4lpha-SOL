"What this agent is allowed to do" — the permission preview on agent detail and step 2 of the hire flow. Sentences only; hex addresses and ABI names never appear here.

```jsx
<PermissionItem>Spend up to <b>500 USDT</b> per day from your funding balance.</PermissionItem>
<PermissionItem>Trade only <b>BNB / USDT</b> on PancakeSwap v3.</PermissionItem>
<PermissionItem kind="deny">Withdraw funds to any wallet but yours.</PermissionItem>
<PermissionItem kind="info" note="Takes effect immediately, on-chain.">You can revoke this at any time.</PermissionItem>
```

Always include at least one `deny` line and close with the revoke reassurance — the deny lines are what make the allow lines believable.
