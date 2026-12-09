# Kickoff prompt for Claude Code

Paste this into Claude Code from the root of this repository:

---

Read `CLAUDE.md`, `docs/SPEC.md` and `docs/DATA.md`, then study `design/Sunburst.dc.html` (the approved design).

Plan first and show me the plan before you write code:

1. Scaffold the pnpm workspace monorepo with Vite+ (`vp create`; check `vp help` and the Vite+ docs first,
   because it is in beta): `apps/dashboard`, `packages/data`, `packages/price-feed`, `packages/viz`.
2. `packages/data`: move `data/holdings-2026q3.json` in, add a zod schema, and write pure aggregation
   (entities, sectors, totals, top-5 share). Add unit tests using the expected sector weights in DATA.md.
3. `packages/price-feed`: the `PriceFeed` interface plus `SimulatedPriceFeed`, with tests (mean reversion, history length).
4. `packages/viz`: sunburst geometry (angles, arc paths, label rules, marker placement), with tests.
5. `apps/dashboard`: TanStack Router (search params `sector`, `company`), TanStack Query for the holdings,
   TanStack Store for live prices, and the layout and panels from SPEC §2–5. Aim for visual parity at 1440×900.
6. A GitHub Actions workflow (`voidzero-dev/setup-vp`): check, test, build, deploy to GitHub Pages.

Work in small commits, one step at a time. Run `vp check` and `vp test` after each step.
Never invent data: if something is missing, ask me.
