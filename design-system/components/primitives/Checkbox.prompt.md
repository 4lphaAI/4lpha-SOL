Checkbox whose label is a full sentence — used for opt-in terms and optional permissions in step 2 of the hire flow.

```jsx
<Checkbox checked={ack} onChange={setAck}>Email me if this agent pauses itself.</Checkbox>
<Checkbox locked>Trade only the pairs listed above.</Checkbox>
```

For the read-only permission summary use `PermissionItem` instead — it carries allow/deny semantics.
