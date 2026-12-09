# UI spec — v3 "Interactive sunburst (one screen)"

Reference implementation: `design/Sunburst.dc.html`. It is a self-contained design-component file.
Its `<script>` holds working logic (geometry, labels, simulation, copy) that you can port. Read it,
but rebuild it idiomatically in React. Do not embed the file.

All UI copy is **English**, written in plain language.

## 1. Design tokens

| Token                  | Value                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| Page background        | `#F4F2EC`                                                                                |
| Card                   | `#FFFFFF`, border `1px #E3E0D8`, radius 12–14px                                          |
| Ink / muted / subtle   | `#16181D` / `#555B66` / `#8A8F98`                                                        |
| Hover row              | `#F4F2EC`; selected row `#EAF0F7`                                                        |
| Up / down (text)       | `#1F5FAD` / `#9A3F12`                                                                    |
| Up / down (bars)       | `#2F66AE` / `#C0622E`                                                                    |
| Live KPI on dark card  | up `#9DBEEA`, down `#F0A47A` on `#16181D`                                                |
| Neutral company slices | `#D3D7DE` / `#E6E8EC` alternating, text `#16181D`                                        |
| Fonts                  | Be Vietnam Pro 400/500/600/700 (UI), JetBrains Mono 400/500 for figures (`tabular-nums`) |

GICS sector colours (white text must pass on all of them):

| Sector                 | Colour    | Ring short label |
| ---------------------- | --------- | ---------------- |
| Financials             | `#0E6F62` | Financials       |
| Information Technology | `#2B5C8F` | Info Tech        |
| Consumer Staples       | `#9A6512` | Staples          |
| Communication Services | `#6A4C9C` | Comm.            |
| Energy                 | `#93432A` | Energy           |
| Industrials            | `#4F5D6B` | Industrials      |
| Health Care            | `#A23B62` | Health           |
| Consumer Discretionary | `#56661F` | Disc.            |
| Materials              | `#7A5A3A` | Mat.             |

The sector ring fill is the sector colour darkened 20% (`mix(color, black, 0.2)`). A lit company
slice is the sector colour mixed with white at 8% or 28%, alternating by index within the sector.

## 2. Layout (≥1100 px wide: fixed one screen)

```
┌ header: kicker + H1 (24px) ──────────────────────── live pill (dot · "Live (simulated)" · clock) ┐
├ KPI strip: 4 compact cards (auto-fit, min 200px) ─────────────────────────────────────────────────┤
├ main grid: [1.25fr] [1fr] [1fr], gap 14, fills the remaining height (min-height 0)                  │
│  col 1 Chart card   │ col 2 Detail card (auto)       │ col 3 Movers card (auto)                    │
│   breadcrumb + hint │       List card (fills, scroll)│       Last-quarter card (fills, scroll)     │
│   sunburst (square, │                                │       + source footnote pinned to bottom    │
│   fits the height)  │                                │                                             │
│   sector legend 2×  │                                │                                             │
│   ▲▼★ key line      │                                │                                             │
└─────────────────────┴────────────────────────────────┴─────────────────────────────────────────────┘
```

- Root: `height: 100vh; min-height: 720px; padding: 20px 24px; overflow: hidden`, as a flex column.
- Below 1100 px: `height: auto`, the grid becomes one column, the chart is a 1:1 box, and the page scrolls.

### KPI strip (values computed from data)

1. `$304B` — "in 30 US companies, 9 sectors"
2. `$72/$100` — "sits in the 5 biggest companies" (top-5 entity share)
3. `$9.6B` — "record buyback of its own shares in Q3"
4. Dark card: live `±x.xx%` — "portfolio value since 30 Sep"

## 3. Sunburst geometry

- SVG `viewBox="0 0 600 600"`, centre (300,300). Angle 0 at 12 o'clock, clockwise.
- **Inner ring = companies (entities)**: r 114–208. **Outer ring = GICS sectors**: r 214–272.
- Q3 markers (▲ added, ▼ trimmed, ★ new) sit at r 101, the mid-angle of the company slice,
  11px bold. ▲ is up-blue, ▼ is down-orange, ★ is ink. Overview: show the marker only if the
  slice span is > 0.035 rad. Drilled: always show it.
- Order: sectors by value, descending. Companies by value, descending, within each sector.
- Strokes: sector arcs `#FFF` 2px, company arcs `#FFF` 1.5px.
- **Sector labels**: tangential text (rotate by mid-angle; add 180° when the mid-angle is between 90° and 270°),
  13px bold white. Use the full name if arcLen > len×8+24, else the short label if it fits, else no label.
  arcLen = span × 243.
- **Company labels**: horizontal, centred at radius 161, 11px semibold. Show one if span × 161 > len×7 + 12.
- **Centre overlay** (HTML over the SVG, width 29%, pointer-events none): kicker, name, value
  (`$76B`), share ("$25 of every $100"), change ("+0.12% today").
- Zoom (drill into a sector): that sector takes the full 360°. Animate angles from the
  current to the target layout over 450ms with `d3-interpolate`, honouring reduced motion.

## 4. Interactions and state

State lives in the URL (TanStack Router search params) plus a local `hover`:

| State     | Where           | Values                                |
| --------- | --------------- | ------------------------------------- |
| `sector`  | search param    | GICS sector id or absent (overview)   |
| `company` | search param    | entityId or absent                    |
| `hover`   | component state | `S:<sectorId>`, `<entityId>`, or null |

- **Active** = `hover ?? company`. `activeSector` is the hovered sector, or the active company's sector.
- **Focus + context colouring**: company slices are neutral grey unless the view is drilled
  or their sector is the `activeSector`. When something is active, every other slice fades to opacity 0.35.
  If a company is active, every other company fades.
- Hover a slice, a legend item or a list row → sets `hover`. Leaving the SVG or the legend clears it.
- Click a sector arc or legend item → drill into it (click again or the breadcrumb → overview).
  In drilled view, clicking the sector ring returns to the overview.
- Click a company slice, list row or mover row → sets `company`. If that company is in another
  sector than the drilled one, leave the drill.
- Breadcrumb: "All sectors" › sector name.

## 5. Panels

**Detail card** (`aria-live="polite"`), driven by the focus (company › sector › whole portfolio):

- Kicker: company → "Sector · Sub-industry"; sector → "GICS sector"; overview → "Overview".
- One paragraph, plain language. For a company: "Berkshire owns 228 million shares, worth about
  $75.9 billion on 30 Sep. That is $25 of every $100 in the portfolio, and 97% of its information technology money."
- Sparkline: the focus's live value over the last 60 ticks, with a dashed baseline at the 30 Sep value. 40px tall.
- Footer: "Last quarter: bought more (+12% shares) | sold some (−6% shares) | bought for the
  first time | no buying or selling". For a sector: "N of M companies changed".

**List card**: in the overview, the 9 sectors, each a row button. In drilled view, that sector's
companies. A row shows: swatch, name, mini bar (relative to the largest row), value (`$31.1B`),
live % (coloured), and a mark (› for a sector, ▲▼★ for a company). Rows are at least 40px tall, and the card scrolls inside.

**Movers card** "Who moved the portfolio today?": the 8 entities with the largest |live value − 30 Sep value|
in dollars. It is a diverging bar: orange on the left (lost), blue on the right (gained), with the bar
width scaled to the largest |Δ| = 80% of a half. Labels look like `+$412M` or `−$1.02B`. The header on the right shows
the total `Δ$ (±x.xx%)`. Clicking a row selects the company.

**Last quarter card**: three plain sentences (★ new, ▲ bought more, ▼ sold some), all built from
the data, and nothing sold out. The source footnote is pinned to the bottom (see DATA.md).

**Sector legend** (under the chart): a 2-column grid of buttons (swatch, full GICS name, weight %).
Hovering one highlights that sector, and clicking drills into it. The pressed state shows the current drill.

## 6. Simulated live feed (`packages/price-feed`)

```ts
interface PriceFeed {
  subscribe(
    onTick: (prices: Record<string, number>, at: Date) => void,
  ): () => void
}
```

- `SimulatedPriceFeed({ baseline, intervalMs = 1500 })`. On every tick, for every ticker:
  `p *= 1 + (rand − 0.5) × 2 × vol + (base / p − 1) × 0.02`. Here vol is 0.0018 (0.005 for BSP).
  This is a mean-reverting random walk around the 30 Sep implied price.
- Seed about 40 history points at start, so the sparklines are not empty. Keep 60 points per ticker.
- Write the ticks into a TanStack Store. Throttle UI updates if profiling shows jank.
- A "Pause/Resume feed" control is optional. The live pill shows a clock that updates every tick.

## 7. Number formatting (en-US)

- Money: ≥ $1B → `$75.9B` / long form "$75.9 billion"; < $1B → `$412M` / "$412 million".
- Percent: 2 decimals for live changes, 1 for weights and the Q3 change. Use the real minus sign `−`.
- Shares: "228 million" in prose; small counts are written in full ("11,112").

## 8. Accessibility checklist

- Every interactive element is a `<button>` (SVG arcs may stay paths, because the list and
  legend give a full keyboard path to the same actions). Add `aria-pressed` to toggles and the legend.
- The SVG has `role="img"` with a descriptive `aria-label` that changes with the drill.
- Visible focus rings, and touch targets of at least 40–44px in the lists.
