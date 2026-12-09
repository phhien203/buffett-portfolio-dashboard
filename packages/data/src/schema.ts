import { z } from 'zod'

export const gicsSector = {
  financials: 'Financials',
  informationTechnology: 'Information Technology',
  consumerStaples: 'Consumer Staples',
  communicationServices: 'Communication Services',
  energy: 'Energy',
  industrials: 'Industrials',
  healthCare: 'Health Care',
  consumerDiscretionary: 'Consumer Discretionary',
  materials: 'Materials',
} as const
export type GicsSector = (typeof gicsSector)[keyof typeof gicsSector]

const GicsSectorName = z.enum(Object.values(gicsSector))

export const Q3ShareChange = z.discriminatedUnion('type', [
  z.object({ type: z.literal('new') }),
  z.object({ type: z.literal('unchanged') }),
  z.object({ type: z.enum(['added', 'trimmed']), pct: z.number() }),
])
export type Q3ShareChange = z.infer<typeof Q3ShareChange>

export const Holding = z.object({
  ticker: z.string().min(1),
  issuer: z.string(),
  entityId: z.string().min(1),
  displayName: z.string(),
  shortLabel: z.string(),
  shares: z.number().nonnegative(),
  valueUsd: z.number().nonnegative(),
  weightPct: z.number().nonnegative(),
  q3ShareChange: Q3ShareChange,
  gics: z.object({
    sector: GicsSectorName,
    subIndustry: z.string(),
    source: z.string(),
  }),
})
export type Holding = z.infer<typeof Holding>

export const HoldingsFile = z.object({
  meta: z.object({
    filer: z.string(),
    cik: z.string(),
    periodEnd: z.iso.date(),
    filedOn: z.iso.date(),
    totalValueUsd: z.number().positive(),
    positions: z.number().int().positive(),
    priorQuarterTotalUsd: z.number().positive(),
    q3BuybackUsd: z.number().nonnegative(),
    q3StocksBoughtUsd: z.number().nonnegative(),
    q3StocksSoldUsd: z.number().nonnegative(),
    notes: z.array(z.string()),
  }),
  sources: z.record(z.string(), z.url()),
  holdings: z.array(Holding).min(1),
})
export type HoldingsFile = z.infer<typeof HoldingsFile>
