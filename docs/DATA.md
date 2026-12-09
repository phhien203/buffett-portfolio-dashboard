# Data — provenance and rules

File: `packages/data/src/holdings-2026q3.json`, loaded and validated by `loadHoldings()` in `@buffett/data`.

## Provenance

| What                                                               | Source                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 30 holdings: shares, value at 30 Sep 2026, weight, Q3 share change | Berkshire Hathaway Form 13F for the quarter ended 2026-09-30 (filed 2026-11-16), as tabulated by financialtechwiz.com. **Before submission, check the totals against the filing on SEC EDGAR** (CIK 0001067983).                           |
| Prior-quarter 13F total ($299.3B)                                  | Q2 2026 13F, from press coverage                                                                                                                                                                                                           |
| Q3 buyback $9.6B, stocks bought $2.37B / sold $2.79B               | Press coverage of the Q3 10-Q (acquirersmultiple.com). These figures are **not** in the 13F.                                                                                                                                               |
| GICS sector and sub-industry                                       | S&P 500 and S&P 400 constituent lists (Wikipedia). Liberty Live: S&P Global data via Simply Wall St (Movies & Entertainment → Communication Services). Bending Spoons: Snowball Analytics (Information Technology / Application Software). |

The JSON lists every source URL under `sources`, and each holding records its GICS source key.

## Shape

```ts
type Holding = {
  ticker: string // share class, e.g. "GOOGL"
  issuer: string
  entityId: string // company id; share classes share one (ALPH, LEN, LLYV)
  displayName: string // plain-language name shown to users
  shortLabel: string // fits inside a ring slice
  shares: number
  valueUsd: number // at 2026-09-30
  weightPct: number // % of 13F total, as reported
  q3ShareChange:
    | { type: 'new' }
    | { type: 'unchanged' }
    | { type: 'added' | 'trimmed'; pct: number }
  gics: { sector: string; subIndustry: string; source: string }
}
```

## Derivations (in `packages/data`, pure functions, unit-tested)

- **Entity** = holdings grouped by `entityId`. shares = Σ, value = Σ, weight = value / total.
  Q3 change for a merged entity: use the class with the larger value (LEN: +98.6%). Show
  "almost doubled" in copy.
- **Sector** = entities grouped by `gics.sector`, sorted by value descending. Weights must sum to 100% (±0.05 for rounding).
- **Implied price at 30 Sep** = valueUsd / shares, per ticker. This is the baseline for the
  simulated feed and for "since 30 Sep" changes.
- **Top-5 share** is computed after merging Alphabet's classes (≈71.6%, shown as "$72 of every $100").
  Do not hard-code it.
- **Live value** = Σ shares × livePrice. The dollar move per entity is liveValue − valueUsd.

## Expected sector weights (for tests)

Financials 31.07 · Information Technology 25.73 · Consumer Staples 14.42 · Communication Services 13.85 ·
Energy 10.48 · Industrials 1.89 · Health Care 1.65 · Consumer Discretionary 0.79 · Materials 0.12
