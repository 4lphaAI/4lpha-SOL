The marketplace filter row: one "All" chip plus one chip per agent category, in a fixed order.

```jsx
<FilterChip active count={24} />
<FilterChip categoryId="grid" count={9} />
<FilterChip categoryId="lp" count={6} />
<FilterChip categoryId="yield" count={5} />
<FilterChip categoryId="health" count={4} />
```

Order is always All → Grid trading → LP rebalancing → Yield optimization → Health factor. The active chip lifts one surface step; it never turns gold.
