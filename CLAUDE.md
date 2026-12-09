@AGENTS.md

# Buffett Portfolio Dashboard — project guide for Claude Code

A one-screen, interactive dashboard of Berkshire Hathaway's 13F equity portfolio (Q3 2026).
It is a Data Visualization course project in the MIND Master's programme at Arcada UAS.
The audience is people **without** a finance background, so keep the copy plain and the
visual encodings few.

The approved design is `design/Sunburst.dc.html` (v3). Implement it faithfully. The full
spec is in `docs/SPEC.md` and the data rules are in `docs/DATA.md`. Read both before writing code.

## Stack (fixed: do not substitute)

- **React + TypeScript** (strict mode)
- **Vite+** (`vp` CLI: dev, check, test, build, run) as the single toolchain. Vite+ is in beta,
  so read the current docs at https://github.com/voidzero-dev/vite-plus before you scaffold and
  confirm each command with `vp help`. Configure lint and format in `vite.config.ts` through
  `vite-plus` instead of separate ESLint or Prettier configs.
- **pnpm workspace monorepo** (`pnpm-workspace.yaml`). Use `vp create` to scaffold if it
  supports a monorepo with pnpm. Otherwise set up pnpm workspaces by hand and run tasks with `vp run`.
- **TanStack**
  - `@tanstack/react-router`: URL state. Search params `?sector=<id>&company=<entityId>`
    let a drilled or selected view be shared or bookmarked.
  - `@tanstack/react-query`: loads the holdings JSON (static file now, an API later) and
    owns the server-state boundary.
  - `@tanstack/store` + `@tanstack/react-store`: the high-frequency live price store.
    Components subscribe with selectors, so a tick re-renders only what changed.
  - Optional: `@tanstack/react-table`, only for an accessible "view as table" fallback
    of the chart. Optional: `@tanstack/pacer` to throttle hover updates if needed.
- **D3 modules for math only** (`d3-hierarchy`, `d3-shape`, `d3-interpolate`, `d3-format`).
  React renders the SVG, so D3 must never touch the DOM.

Use the latest stable versions. Do not pin versions from memory: check npm.

## Monorepo layout

```
apps/
  dashboard/            React app (routes, layout, components)
packages/
  data/                 holdings JSON + zod schema + pure aggregation (entities, sectors, totals)
  price-feed/           PriceFeed interface, SimulatedPriceFeed, (later) WebSocket adapter
  viz/                  sunburst geometry (partition, arcs, label placement) as pure functions + hooks
```

Keep `data`, `price-feed` and `viz` framework-light and unit-tested with `vp test`.

## Non-negotiable rules

1. **No invented data.** Every number comes from `data/holdings-2026q3.json` or is computed
   from it. If something is missing, show a visible placeholder and leave a TODO. Never make up a value.
2. **Live prices are simulated** until a real feed is wired in. The UI must say "Live (simulated)".
   Keep the `PriceFeed` interface so a real provider can replace the simulation without UI changes.
3. **Sectors are GICS** as given in the data file. Do not re-categorise.
4. **One screen.** At ≥1100 px wide and ≥720 px tall the page must not scroll. Lists may scroll
   inside their own panels. Below 1100 px wide the columns stack and the page scrolls normally.
5. **Accessibility.** Use real `<button>` elements for every clickable thing. Each chart has
   a keyboard path (the side list). Text contrast must be ≥ 4.5:1. Up and down are shown with
   blue and orange, never red and green.
6. Respect `prefers-reduced-motion` for the zoom transition.

## Commands (verify with `vp help`)

- `vp install`: install dependencies
- `vp dev`: dev server
- `vp check`: format, lint and type-check
- `vp test`: unit tests (Vitest)
- `vp build`: production build
- `vp run <task> -r`: run a task across the workspace

## Definition of done

- Visual parity with `design/Sunburst.dc.html` at 1440×900, every interaction in SPEC §4 works,
  and the URL reflects drill and selection.
- `vp check` and `vp test` pass. Aggregation and geometry have unit tests (sector totals
  sum to 100%, share classes merge correctly).
- A GitHub Actions workflow runs check, test and build with `voidzero-dev/setup-vp`, and the
  app deploys to GitHub Pages.
