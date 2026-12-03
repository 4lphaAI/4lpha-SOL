Loading state. Always mirror the shape of what is arriving — never a spinner over the whole page.

```jsx
<div className="fl-grid">{[0,1,2,3,4,5].map(i => <SkeletonCard key={i} />)}</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
  <SkeletonMetric /><SkeletonMetric /><SkeletonMetric />
</div>
```

Skeletons pulse opacity only (1.6s), no shimmer sweep. Show 6 card skeletons for the marketplace grid — enough to fill the fold, not the whole catalogue.
