import { HoldingsFile } from './schema'

export { buildPortfolio, topEntitiesShare } from './aggregate'
export type { Entity, Portfolio, Sector } from './aggregate'
export { HoldingsFile, Holding, Q3ShareChange, gicsSector } from './schema'
export type { GicsSector } from './schema'

/**
 * Loads and validates the Q3 2026 13F holdings. Today the file ships with the
 * package; swapping this for an API call keeps every caller unchanged.
 */
export const loadHoldings = async (): Promise<HoldingsFile> => {
  const { default: raw } = await import('./holdings-2026q3.json')
  return HoldingsFile.parse(raw)
}
