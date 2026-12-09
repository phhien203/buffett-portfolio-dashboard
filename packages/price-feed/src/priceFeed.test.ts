import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  appendTick,
  createSimulatedPriceFeed,
  seedHistory,
  stepPrices,
  valueAt,
} from './index'
import type { PriceTick } from './index'

const baseline = { AAA: 100, BBB: 50 }
const fixed = (value: number) => () => value

describe('stepPrices', () => {
  it('leaves a price at its baseline unchanged when the shock is zero', () => {
    const next = stepPrices(baseline, baseline, {
      volatility: 0.01,
      volatilityByTicker: {},
      random: fixed(0.5),
    })

    expect(next).toEqual(baseline)
  })

  it('pulls a drifted price back towards the baseline', () => {
    const next = stepPrices({ AAA: 120 }, baseline, {
      volatility: 0.01,
      volatilityByTicker: {},
      random: fixed(0.5),
    })

    expect(next.AAA).toBeLessThan(120)
    expect(next.AAA).toBeGreaterThan(100)
  })

  it('moves at most by the volatility of each ticker', () => {
    const next = stepPrices(baseline, baseline, {
      volatility: 0.01,
      volatilityByTicker: { BBB: 0.1 },
      random: fixed(0.999_999),
    })

    expect(next.AAA).toBeCloseTo(101, 3)
    expect(next.BBB).toBeCloseTo(55, 3)
  })
})

describe('seedHistory', () => {
  it('produces the requested number of snapshots for every ticker', () => {
    const history = seedHistory(baseline, 40, { random: fixed(0.7) })

    expect(history).toHaveLength(40)
    expect(Object.keys(history[39] ?? {})).toEqual(['AAA', 'BBB'])
  })
})

describe('appendTick', () => {
  it('keeps only the most recent snapshots', () => {
    const history = Array.from({ length: 60 }, (_, i) => ({ AAA: i }))

    const next = appendTick(history, { AAA: 60 })

    expect(next).toHaveLength(60)
    expect(next.at(-1)).toEqual({ AAA: 60 })
    expect(next[0]).toEqual({ AAA: 1 })
  })
})

describe('valueAt', () => {
  it('sums shares × price over the given tickers only', () => {
    expect(valueAt(baseline, { AAA: 2, BBB: 4 }, ['AAA', 'BBB'])).toBe(400)
    expect(valueAt(baseline, { AAA: 2, BBB: 4 }, ['BBB'])).toBe(200)
  })
})

describe('createSimulatedPriceFeed', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('delivers a tick per interval until unsubscribed', () => {
    vi.useFakeTimers()
    const onTick = vi.fn<(tick: PriceTick) => void>()
    const feed = createSimulatedPriceFeed({
      baseline,
      intervalMs: 1000,
      random: fixed(0.6),
    })

    const unsubscribe = feed.subscribe(onTick)
    vi.advanceTimersByTime(3000)
    unsubscribe()
    vi.advanceTimersByTime(3000)

    expect(onTick).toHaveBeenCalledTimes(3)
  })
})
