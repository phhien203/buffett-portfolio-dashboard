import type { GicsSector, Holding, HoldingsFile, Q3ShareChange } from './schema'

/** One company: share classes of the same issuer merged (GOOGL + GOOG). */
export interface Entity {
  id: string
  name: string
  shortLabel: string
  sector: GicsSector
  subIndustry: string
  tickers: string[]
  shares: number
  valueUsd: number
  /** % of the 13F total, computed from value. */
  weightPct: number
  q3ShareChange: Q3ShareChange
}

export interface Sector {
  name: GicsSector
  entities: Entity[]
  tickers: string[]
  valueUsd: number
  weightPct: number
}

export interface Portfolio {
  meta: HoldingsFile['meta']
  sources: HoldingsFile['sources']
  holdings: Holding[]
  entities: Entity[]
  sectors: Sector[]
  totalValueUsd: number
  /** Per-ticker price implied by the 13F (value / shares) at period end. */
  baselinePrices: Record<string, number>
}

const byValueDesc = <T extends { valueUsd: number }>(a: T, b: T) =>
  b.valueUsd - a.valueUsd

const groupBy = <T>(items: T[], key: (item: T) => string) => {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const k = key(item)
    groups.set(k, [...(groups.get(k) ?? []), item])
  }
  return groups
}

/**
 * Merged entities report the share change of their largest class, which is
 * the one that moves the money (Lennar A +98.6% rather than Lennar B +85.5%).
 */
const toEntity = (classes: Holding[], totalValueUsd: number): Entity => {
  const sorted = classes.toSorted(byValueDesc)
  const [main] = sorted
  if (!main) throw new Error('An entity needs at least one share class')
  const valueUsd = sorted.reduce((sum, h) => sum + h.valueUsd, 0)
  return {
    id: main.entityId,
    name: main.displayName,
    shortLabel: main.shortLabel,
    sector: main.gics.sector,
    subIndustry: main.gics.subIndustry,
    tickers: sorted.map((h) => h.ticker),
    shares: sorted.reduce((sum, h) => sum + h.shares, 0),
    valueUsd,
    weightPct: (valueUsd / totalValueUsd) * 100,
    q3ShareChange: main.q3ShareChange,
  }
}

export const buildPortfolio = (file: HoldingsFile): Portfolio => {
  const totalValueUsd = file.holdings.reduce((sum, h) => sum + h.valueUsd, 0)
  const entities = [...groupBy(file.holdings, (h) => h.entityId).values()]
    .map((classes) => toEntity(classes, totalValueUsd))
    .toSorted(byValueDesc)
  const sectors = [...groupBy(entities, (e) => e.sector).entries()]
    .map(([name, members]): Sector => {
      const valueUsd = members.reduce((sum, e) => sum + e.valueUsd, 0)
      return {
        name: name as GicsSector,
        entities: members,
        tickers: members.flatMap((e) => e.tickers),
        valueUsd,
        weightPct: (valueUsd / totalValueUsd) * 100,
      }
    })
    .toSorted(byValueDesc)
  const baselinePrices = Object.fromEntries(
    file.holdings
      .filter((h) => h.shares > 0)
      .map((h) => [h.ticker, h.valueUsd / h.shares]),
  )
  return {
    meta: file.meta,
    sources: file.sources,
    holdings: file.holdings,
    entities,
    sectors,
    totalValueUsd,
    baselinePrices,
  }
}

/** Share of the portfolio held by the `count` largest companies, in %. */
export const topEntitiesShare = (portfolio: Portfolio, count: number) =>
  portfolio.entities.slice(0, count).reduce((sum, e) => sum + e.weightPct, 0)
