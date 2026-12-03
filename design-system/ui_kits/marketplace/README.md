# UI kit — 4lpha Marketplace

A click-through recreation of the whole product, built entirely out of this design system's components. Open `index.html`.

## Screens
| Route | File | Notes |
| --- | --- | --- |
| `/` | `MarketplaceScreen.jsx` | Filter chips, sort, responsive Agent Card grid. "Replay loading state" swaps the grid for 6 `SkeletonCard`s. Filtering to an empty result shows the no-match empty state. |
| `/agent/[id]` | `AgentDetailScreen.jsx` | Header with tier + status badges, 4 `MetricTile`s, `ChartFrame`, on-chain activity feed linking to BscScan, permission preview, pricing, ERC-8004 identity block. |
| hire flow | `HireFlow.jsx` | 3-step `Modal` (bottom sheet under 720px): capital + Live/Paper, permission sentences, summary, then the success state. |
| `/my` (Account) | `MyAgentsScreen.jsx` | 3 summary tiles, dense bordered rows with always-visible Pause and Revoke, a warning-state row, and the empty state (toggle in the page header). |
| `/my/[id]` | `HiredAgentScreen.jsx` | Run-log timeline + health-factor chart with the degraded-data footer, Permissions tab with session-key revoke, Billing tab. |
| `/list-your-agent` | `ListAgentScreen.jsx` | Developer submission form. Nav entry is disabled with a Soon badge (post-hackathon). |

`Header.jsx` is the shared top nav; `data.js` holds the mock catalogue; `App.jsx` is the router.

## How it is wired
Every screen reads components off the compiled bundle:

```js
const { AgentCard, FilterChip, Button } = window.Ds4lphaMarketplaceDesignSystem_2fcb39;
```

and exports itself with `Object.assign(window, { ScreenName })` at the end of the file, because each `text/babel` script has its own scope.

## Deliberately not built
Wallet connection, real charts with tooltips, pagination, and notification settings — no source existed for them in the attached repos.
