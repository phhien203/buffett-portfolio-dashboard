import { describe, expect, it } from 'vite-plus/test'

import { buildPortfolio, loadHoldings } from '@buffett/data'
import {
  entitySentence,
  overviewChanges,
  overviewSentence,
  q3Action,
  sectorSentence,
  shareOfHundred,
} from './copy'

const portfolio = buildPortfolio(await loadHoldings())
const sector = (name: string) => {
  const found = portfolio.sectors.find((s) => s.name === name)
  if (!found) throw new Error(`Missing sector ${name}`)
  return found
}

describe('plain-language copy', () => {
  it('turns a weight into dollars out of every hundred', () => {
    expect(shareOfHundred(24.95)).toBe('$25 of every $100')
    expect(shareOfHundred(0.2)).toBe('under $1 of every $100')
  })

  it('describes the Q3 action for each kind of change', () => {
    expect(q3Action({ type: 'added', pct: 12.4 })).toBe(
      'bought more (+12% shares)',
    )
    expect(q3Action({ type: 'trimmed', pct: -5.7 })).toBe(
      'sold some (−6% shares)',
    )
    expect(q3Action({ type: 'new' })).toBe('bought for the first time')
  })

  it('explains a company in one paragraph', () => {
    const tech = sector('Information Technology')
    const apple = tech.entities[0]
    if (!apple) throw new Error('Missing Apple')

    expect(entitySentence(apple, tech)).toBe(
      'Berkshire owns 228 million shares, worth about $75.9 billion on 30 Sep. That is $25 of every $100 in the portfolio, and 97% of its information technology money.',
    )
  })

  it('uses the singular for a one-company sector', () => {
    expect(sectorSentence(sector('Health Care'))).toMatch(/^One company,/)
  })

  it('summarises the whole portfolio and the quarter', () => {
    expect(overviewSentence(portfolio)).toBe(
      'Berkshire holds 27 US companies worth $304 billion. Financials and Information Technology together hold $57 of every $100.',
    )
    expect(overviewChanges(portfolio)).toBe(
      // Lennar's two share classes count as one company.
      '1 new, 3 bought more, 5 sold some',
    )
  })
})
