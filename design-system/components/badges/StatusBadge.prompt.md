Shows whether an agent is running — the same four states everywhere in the product: live, paused, warning, danger.

```jsx
<StatusBadge status="live" pill />
<StatusBadge status="warning" label="Handling risk event" />
<StatusBadge status="paused" />
```

- `live` and `warning` pulse their dot; `paused` and `danger` are static.
- On an Agent Card use `pill`; inside a dense dashboard row use the bare version so the row stays quiet.
- `danger` means the agent stopped itself, not that the user lost money — losses are shown by `Num` in red instead.
