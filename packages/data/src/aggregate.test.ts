import { describe, expect, it } from 'vite-plus/test'

import { buildPortfolio, loadHoldings, topEntitiesShare } from './index'

const portfolio = buildPortfolio(await loadHoldings())

const sectorWeight = (name: string) =>
  portfolio.sectors.find((s) => s.name === name)?.weightPct

describe('buildPortfolio', () => {
  it('keeps all 30 reported positions and their $304.2B total', () => {
    expect(portfolio.holdings).toHaveLength(30)
    expect(portfolio.totalValueUsd / 1e9).toBeCloseTo(304.2, 0)
  })

  it('merges share classes of the same company into one entity', () => {
    const alphabet = portfolio.entities.find((e) => e.id === 'ALPH')

    expect(alphabet?.tickers).toEqual(['GOOGL', 'GOOG'])
    expect(alphabet?.valueUsd).toBe(27.11e9 + 9.26e9)
    expect(portfolio.entities).toHaveLength(27)
  })

  it('uses the largest class for the Q3 change of a merged entity', () => {
    const lennar = portfolio.entities.find((e) => e.id === 'LEN')

    expect(lennar?.q3ShareChange).toEqual({ type: 'added', pct: 98.6 })
  })

  it('groups companies into the nine GICS sectors, summing to 100%', () => {
    const total = portfolio.sectors.reduce((sum, s) => sum + s.weightPct, 0)

    expect(portfolio.sectors).toHaveLength(9)
    expect(total).toBeCloseTo(100, 6)
  })

  it('matches the expected sector weights from DATA.md', () => {
    const expected: Record<string, number> = {
      Financials: 31.07,
      'Information Technology': 25.73,
      'Consumer Staples': 14.42,
      'Communication Services': 13.85,
      Energy: 10.48,
      Industrials: 1.89,
      'Health Care': 1.65,
      'Consumer Discretionary': 0.79,
      Materials: 0.12,
    }
    for (const [name, weight] of Object.entries(expected)) {
      expect(sectorWeight(name)).toBeCloseTo(weight, 1)
    }
  })

  it('orders sectors and their companies by value, largest first', () => {
    const [first] = portfolio.sectors

    expect(first?.name).toBe('Financials')
    expect(first?.entities[0]?.id).toBe('AXP')
  })

  it('derives the 30 Sep baseline price from value and shares', () => {
    expect(portfolio.baselinePrices.AAPL).toBeCloseTo(75.9e9 / 227.92e6, 6)
  })
})

describe('topEntitiesShare', () => {
  it('puts about $72 of every $100 in the five largest companies', () => {
    expect(Math.round(topEntitiesShare(portfolio, 5))).toBe(72)
  })
})
