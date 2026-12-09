import type { Prices } from './types'

export const HISTORY_LENGTH = 60

/** Appends a tick and keeps only the most recent `max` snapshots. */
export const appendTick = (
  history: Prices[],
  prices: Prices,
  max = HISTORY_LENGTH,
): Prices[] => [...history, prices].slice(-max)

/** Portfolio value (USD) of a set of tickers at one price snapshot. */
export const valueAt = (
  prices: Prices,
  shares: Record<string, number>,
  tickers: string[],
): number =>
  tickers.reduce(
    (sum, ticker) => sum + (shares[ticker] ?? 0) * (prices[ticker] ?? 0),
    0,
  )
