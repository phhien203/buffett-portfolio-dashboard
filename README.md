# Buffett Portfolio Dashboard

An interactive, one-screen dashboard of Berkshire Hathaway's US equity portfolio (13F, Q3 2026),
designed for people without a finance background. Data Visualization course project, MIND
Master's programme, Arcada UAS.

**Status:** design approved, implementation not started. This repository is the hand-off package for Claude Code.

| Path                        | What                                                                  |
| --------------------------- | --------------------------------------------------------------------- |
| `CLAUDE.md`                 | Project rules, stack, monorepo layout, definition of done             |
| `docs/SPEC.md`              | Full UI spec: tokens, layout, sunburst geometry, interactions, panels |
| `docs/DATA.md`              | Data provenance, shape, derivations, test expectations                |
| `docs/KICKOFF_PROMPT.md`    | Prompt to start the implementation in Claude Code                     |
| `data/holdings-2026q3.json` | 30 holdings with GICS sectors and source links                        |
| `design/Sunburst.dc.html`   | Approved design (v3), reference only                                  |

**Stack:** React · TypeScript · Vite+ (`vp`) · pnpm workspace · TanStack Router / Query / Store · D3 (math only)

> Live prices in the design are **simulated**. The 13F figures and GICS sectors are real and sourced (see `docs/DATA.md`).
