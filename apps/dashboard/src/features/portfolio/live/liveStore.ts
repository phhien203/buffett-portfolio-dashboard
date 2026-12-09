import { Store } from '@tanstack/react-store'

import { appendTick, seedHistory } from '@buffett/price-feed'
import type { PriceTick, Prices } from '@buffett/price-feed'

export interface LiveState {
  prices: Prices
  history: Prices[]
  at: Date
  isRunning: boolean
}

/** Bending Spoons listed in 2026 and moves more than the blue chips. */
export const volatilityByTicker: Record<string, number> = { BSP: 0.005 }

/**
 * High-frequency prices live outside React. Components subscribe through
 * selectors (`useSelector`), so a tick only re-renders what reads it.
 */
export const liveStore = new Store<LiveState>({
  prices: {},
  history: [],
  at: new Date(0),
  isRunning: false,
})

export const seedLiveState = (baseline: Prices): LiveState => {
  const history = seedHistory(baseline, 40, { volatilityByTicker })
  return {
    prices: history.at(-1) ?? baseline,
    history,
    at: new Date(),
    isRunning: true,
  }
}

export const applyTick = (state: LiveState, tick: PriceTick): LiveState => ({
  ...state,
  prices: tick.prices,
  history: appendTick(state.history, tick.prices),
  at: tick.at,
})

/** Value of `tickers` at `prices`, falling back to the 30 Sep baseline. */
export const liveValue = (
  prices: Prices,
  baseline: Prices,
  shares: Record<string, number>,
  tickers: string[],
): number =>
  tickers.reduce(
    (sum, t) => sum + (shares[t] ?? 0) * (prices[t] ?? baseline[t] ?? 0),
    0,
  )
