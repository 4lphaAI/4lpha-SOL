# docs_search Tool Activity

**Status:** Stub implementation ready, awaiting Luna's tool registration in engine.ts (WP-L2).

## Implementation

**File:** `web/lib/copilot/docsSearch.ts`

**Pure function:** `docsSearch(query: string)` returns:
```ts
{
  results: Array<{ path: string; label: string; score: number }>;
  sources: SourceRef[];
}
```

**Activity metadata:** `DOCS_SEARCH_ACTIVITY`
- action: "search"
- domains: ["docs"]
- visibility: "primary"
- label: { running: "Searching docs", done: "Docs searched" }

**Search algorithm:**
- Simple text match scoring (not BM25, to stay lightweight)
- Splits query into words, counts occurrences, weights by word length
- Returns top 3 results, filters zero-score docs
- Sources use `provider: "phoenix-docs"` and synthetic URLs

**Docs corpus:** `web/content/docs/`
- 8 markdown files (funding, collateral, auto-sell, liquidation, neutral-carry, grid, regime-switch, faq)
- Loaded once on first search, cached thereafter
- File path as source label for attribution

## Request for Luna (WP-L2)

Please register `docs_search` in `web/lib/copilot/engine.ts`:

1. Import: `import { docsSearch, DOCS_SEARCH_ACTIVITY } from "./docsSearch";`
2. Add to `TOOL_ACTIVITY`: `docs_search: DOCS_SEARCH_ACTIVITY,`
3. Add to `TOOLS` spec (description: search the docs corpus for Phoenix concepts)
4. Implement the tool case:
```ts
case "docs_search": {
  const q = str(args.query) ?? "";
  const { results, sources } = docsSearch(q);
  const output = JSON.stringify({
    found: results.length,
    results: results.map(r => ({ label: r.label, path: r.path })),
  });
  return JSON.stringify({ ...JSON.parse(output), sources });
}
```

## Notes

- Not in `PARALLEL_READ_TOOLS` (file I/O, synchronous disk reads)
- Called when user asks about concepts: "What is funding?", "Tell me about collateral", etc.
- No LLM-generated paths or URLs; all from code
