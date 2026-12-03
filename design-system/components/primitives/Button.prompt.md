The 4lpha action button — use `primary` for the one gold action on a screen (Hire, Confirm, Connect wallet) and `secondary`/`ghost` for everything else.

```jsx
<Button variant="primary" size="lg" block>Hire agent</Button>
<Button variant="secondary" icon={<Icon name="pause" />}>Pause</Button>
<Button variant="ghost" size="sm" iconRight={<Icon name="chevron-right" size={14} />}>View profile</Button>
<Button variant="danger" size="sm" icon={<Icon name="revoke" size={14} />}>Revoke</Button>
```

- Never put two `primary` buttons in the same view — gold marks the single next step.
- `danger` is text + hairline only, never a filled red button: revoking is deliberate, not alarming.
- Registry (external ERC-8004) agents get `<Button variant="secondary">View profile</Button>` instead of Hire.
