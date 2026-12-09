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
- **Vite+** (`vp` CLI: dev, check, test, build, run) as the single toolchain (scaffolded on
  vite-plus 1.10). Confirm commands with `vp help`. Lint and format live in the root
  `vite.config.ts` through `vite-plus`; never add separate ESLint or Prettier configs.
- **pnpm 12 workspace monorepo** with a strict, exact-pinned catalog in `pnpm-workspace.yaml`.
  Add dependencies with `pnpm add <pkg> --filter <package>` so they land in the catalog.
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

1. **No invented data.** Every number comes from `packages/data/src/holdings-2026q3.json` or is computed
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

## Commands

See AGENTS.md. Notes for this repo:

- Browser-mode tests and Playwright need Chromium (`vp run -r e2e:install`). Where it can't be
  downloaded, point both at an installed Chrome: `CHROME_PATH=/usr/bin/google-chrome vp run -r test`.
- `BASE_PATH=/buffett-portfolio-dashboard/` builds for GitHub Pages (`.github/workflows/deploy.yml`).
- Vercel builds from `vercel.json` at the root (pnpm 12 through corepack, output `apps/dashboard/dist`).
- Share classes of one issuer are merged, so the UI shows 27 companies for the 30 reported positions.

## Definition of done

- Visual parity with `design/Sunburst.dc.html` at 1440×900, every interaction in SPEC §4 works,
  and the URL reflects drill and selection.
- `vp check` and `vp test` pass. Aggregation and geometry have unit tests (sector totals
  sum to 100%, share classes merge correctly).
- A GitHub Actions workflow runs check, test and build with `voidzero-dev/setup-vp`, and the
  app deploys to GitHub Pages.
