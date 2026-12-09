# Buffett Portfolio Dashboard

An interactive, one-screen dashboard of Berkshire Hathaway's US equity portfolio (13F, Q3 2026),
designed for people without a finance background. Data Visualization course project, MIND
Master's programme, Arcada UAS.

Live site (after the first deploy): https://phhien203.github.io/buffett-portfolio-dashboard/

## What it shows

- A sunburst: companies on the inner ring, GICS sectors on the outer ring, sized by money invested.
  Click a sector to zoom in, a company to read about it. The URL keeps the view (`?sector=…&company=…`).
- A plain-language detail card, a list for keyboard users, the biggest dollar movers, and the
  quarter's trades.
- Prices move live but are **simulated** around the 30 Sep 2026 values. The 13F figures and GICS
  sectors are real and sourced (see `docs/DATA.md`).

## Workspace

| Path                      | What                                                                |
| ------------------------- | ------------------------------------------------------------------- |
| `apps/dashboard`          | React app (TanStack Router, Query, Store; Tailwind; React Compiler) |
| `packages/data`           | Holdings JSON, zod schema, aggregation into companies and sectors   |
| `packages/price-feed`     | `PriceFeed` interface and the simulated feed                        |
| `packages/viz`            | Sunburst geometry with d3-hierarchy / d3-shape (math only)          |
| `docs/`                   | `SPEC.md` (UI spec), `DATA.md` (provenance), `KICKOFF_PROMPT.md`    |
| `design/Sunburst.dc.html` | The approved design, for reference                                  |

## Develop

Requires Node 24.11+ and the Vite+ CLI (`curl -fsSL https://vite.plus | bash`).

```bash
vp install
vp run dev          # start the dashboard
vp run ready        # check + tests + build, what CI runs
vp run -r e2e       # Playwright end-to-end tests
```

Stack: React 19 · TypeScript · Vite+ · pnpm 12 workspace · TanStack Router / Query / Store · D3 · Tailwind v4
