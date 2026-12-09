import { useSuspenseQuery } from '@tanstack/react-query'
import { useSelector } from '@tanstack/react-store'
import * as React from 'react'

import { createSimulatedPriceFeed } from '@buffett/price-feed'
import { portfolioQueryOptions } from '../api/queries'
import {
  applyTick,
  liveStore,
  liveValue,
  seedLiveState,
  volatilityByTicker,
} from './liveStore'

export const usePortfolio = () => useSuspenseQuery(portfolioQueryOptions()).data

const useShares = () => {
  const portfolio = usePortfolio()
  return React.useMemo(
    () =>
      Object.fromEntries(portfolio.holdings.map((h) => [h.ticker, h.shares])),
    [portfolio],
  )
}

/**
 * Runs the simulated price feed while mounted. Swap the factory for a real
 * provider that implements `PriceFeed` and nothing else changes.
 */
export const useRunPriceFeed = (isPaused: boolean) => {
  const { baselinePrices } = usePortfolio()
  React.useEffect(() => {
    if (isPaused) {
      liveStore.setState((state) => ({ ...state, isRunning: false }))
      return undefined
    }
    const current = liveStore.get()
    const seeded =
      current.history.length > 0
        ? { ...current, isRunning: true }
        : seedLiveState(baselinePrices)
    liveStore.setState(() => seeded)
    const feed = createSimulatedPriceFeed({
      baseline: baselinePrices,
      initial: seeded.prices,
      volatilityByTicker,
    })
    return feed.subscribe((tick) =>
      liveStore.setState((state) => applyTick(state, tick)),
    )
  }, [baselinePrices, isPaused])
}

/** Live value (USD) of a set of tickers. */
export const useLiveValue = (tickers: string[]) => {
  const { baselinePrices } = usePortfolio()
  const shares = useShares()
  return useSelector(liveStore, (s) =>
    liveValue(s.prices, baselinePrices, shares, tickers),
  )
}

/** Live value of a set of tickers at each point of the recent history. */
export const useLiveSeries = (tickers: string[]) => {
  const { baselinePrices } = usePortfolio()
  const shares = useShares()
  return useSelector(liveStore, (s) =>
    s.history.map((prices) =>
      liveValue(prices, baselinePrices, shares, tickers),
    ),
  )
}

/** Every entity's dollar move since 30 Sep, largest absolute move first. */
export const useMovers = (count: number) => {
  const portfolio = usePortfolio()
  const shares = useShares()
  return useSelector(liveStore, (s) =>
    portfolio.entities
      .map((entity) => ({
        entity,
        deltaUsd:
          liveValue(
            s.prices,
            portfolio.baselinePrices,
            shares,
            entity.tickers,
          ) - entity.valueUsd,
      }))
      .toSorted((a, b) => Math.abs(b.deltaUsd) - Math.abs(a.deltaUsd))
      .slice(0, count),
  )
}

export const useLiveClock = () =>
  useSelector(liveStore, (s) => ({ at: s.at, isRunning: s.isRunning }), {
    compare: (a, b) => a.at === b.at && a.isRunning === b.isRunning,
  })
