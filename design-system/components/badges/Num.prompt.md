Wraps every price, PnL, percentage and count so it renders in IBM Plex Mono with tabular figures and the right profit/loss colour.

```jsx
<Num value="+$1,284.30" />          {/* green, sign read from the string */}
<Num value="-2.4%" />               {/* red */}
<Num value="1,204" tone="flat" />   {/* neutral: counts, users hiring, positions */}
<Num value="+18.2%" size="var(--text-2xl)" />
```

Rules: green is only ever profit or a safe state, red only loss or danger. Counts and capital amounts are `flat` — a large delegated balance is not "good news", so it stays neutral.
