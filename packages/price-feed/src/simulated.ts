import type { PriceFeed, Prices, RandomSource } from './types'

export interface SimulationOptions {
  /** Starting and mean-reversion price per ticker (the 30 Sep implied price). */
  baseline: Prices
  /** Where the walk starts (e.g. the last seeded history point). */
  initial?: Prices
  intervalMs?: number
  /** Default per-tick volatility; overridable per ticker. */
  volatility?: number
  volatilityByTicker?: Record<string, number>
  random?: RandomSource
}

const DEFAULT_VOLATILITY = 0.0018
const MEAN_REVERSION = 0.02

/**
 * One step of a mean-reverting random walk:
 * p' = p × (1 + (r − 0.5) × 2 × vol + (base / p − 1) × k)
 */
export const stepPrices = (
  prices: Prices,
  baseline: Prices,
  {
    volatility,
    volatilityByTicker,
    random,
  }: Required<
    Pick<SimulationOptions, 'volatility' | 'volatilityByTicker' | 'random'>
  >,
): Prices =>
  Object.fromEntries(
    Object.entries(prices).map(([ticker, price]) => {
      const base = baseline[ticker] ?? price
      const vol = volatilityByTicker[ticker] ?? volatility
      const shock = (random() - 0.5) * 2 * vol
      const pull = (base / price - 1) * MEAN_REVERSION
      return [ticker, price * (1 + shock + pull)]
    }),
  )

export const createSimulatedPriceFeed = ({
  baseline,
  initial = baseline,
  intervalMs = 1500,
  volatility = DEFAULT_VOLATILITY,
  volatilityByTicker = {},
  random = Math.random,
}: SimulationOptions): PriceFeed => {
  const stepOptions = { volatility, volatilityByTicker, random }
  return {
    subscribe: (onTick) => {
      let prices: Prices = { ...initial }
      const id = setInterval(() => {
        prices = stepPrices(prices, baseline, stepOptions)
        onTick({ prices, at: new Date() })
      }, intervalMs)
      return () => clearInterval(id)
    },
  }
}

/** Seeds a few minutes of fake history so sparklines aren't empty on load. */
export const seedHistory = (
  baseline: Prices,
  points: number,
  options: Omit<SimulationOptions, 'baseline' | 'initial' | 'intervalMs'> = {},
): Prices[] => {
  const stepOptions = {
    volatility: options.volatility ?? DEFAULT_VOLATILITY,
    volatilityByTicker: options.volatilityByTicker ?? {},
    random: options.random ?? Math.random,
  }
  const history: Prices[] = []
  let prices: Prices = { ...baseline }
  for (let i = 0; i < points; i++) {
    prices = stepPrices(prices, baseline, stepOptions)
    history.push(prices)
  }
  return history
}
