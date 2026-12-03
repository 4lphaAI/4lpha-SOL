Used wherever a list can be empty — most importantly /my with no hired agents, which must invite the user back to the marketplace.

```jsx
<EmptyState icon="wallet" title="No agents hired yet"
  action={<Button variant="primary">Browse the marketplace</Button>}>
  Pick an agent, set a spending limit, and it starts working on your position. You can revoke it at any time.
</EmptyState>

<EmptyState icon="search" title="No agents match these filters">
  Try clearing a filter, or browse all 24 agents.
</EmptyState>
```

Every empty state carries exactly one action. Bordered with a dashed hairline so it reads as a gap in content, not as a card.
