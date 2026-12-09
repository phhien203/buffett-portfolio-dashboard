import {
  formatMoney,
  formatShares,
  formatSignedPct,
} from '@/common/utils/format'
import type { Entity, Portfolio, Q3ShareChange, Sector } from '@buffett/data'

/** "$25 of every $100", the plain-language form of a weight. */
export const shareOfHundred = (weightPct: number): string => {
  const dollars = Math.round(weightPct)
  return dollars >= 1 ? `$${dollars} of every $100` : 'under $1 of every $100'
}

export const q3Action = (change: Q3ShareChange): string => {
  switch (change.type) {
    case 'new':
      return 'bought for the first time'
    case 'added':
      return `bought more (${formatSignedPct(change.pct, 0)} shares)`
    case 'trimmed':
      return `sold some (${formatSignedPct(change.pct, 0)} shares)`
    case 'unchanged':
      return 'no buying or selling'
  }
}

export const q3Mark = (change: Q3ShareChange): string => {
  switch (change.type) {
    case 'new':
      return '★'
    case 'added':
      return '▲'
    case 'trimmed':
      return '▼'
    case 'unchanged':
      return ''
  }
}

export const entitySentence = (entity: Entity, sector: Sector): string => {
  const ofSector = Math.round((entity.valueUsd / sector.valueUsd) * 100)
  return [
    `Berkshire owns ${formatShares(entity.shares)} shares, worth about`,
    `${formatMoney(entity.valueUsd, { isLong: true })} on 30 Sep.`,
    `That is ${shareOfHundred(entity.weightPct)} in the portfolio,`,
    `and ${ofSector}% of its ${sector.name.toLowerCase()} money.`,
  ].join(' ')
}

export const sectorSentence = (sector: Sector): string => {
  const count = sector.entities.length
  const companies = count === 1 ? 'One company' : `${count} companies`
  const [largest] = sector.entities
  const biggest = count > 1 && largest ? ` The biggest is ${largest.name}.` : ''
  return `${companies}, worth ${formatMoney(sector.valueUsd, { isLong: true })} together. That is ${shareOfHundred(sector.weightPct)}.${biggest}`
}

export const overviewSentence = (portfolio: Portfolio): string => {
  const [first, second] = portfolio.sectors
  const head = `Berkshire holds ${portfolio.entities.length} US companies worth ${formatMoney(portfolio.totalValueUsd, { digits: 0, isLong: true })}.`
  if (!first || !second) return head
  return `${head} ${first.name} and ${second.name} together hold ${shareOfHundred(first.weightPct + second.weightPct)}.`
}

export const sectorChanges = (sector: Sector): string => {
  const changed = sector.entities.filter(
    (e) => e.q3ShareChange.type !== 'unchanged',
  ).length
  if (changed === 0) return 'no buying or selling'
  return `${changed} of ${sector.entities.length} companies changed`
}

export const overviewChanges = (portfolio: Portfolio): string => {
  const count = (type: Q3ShareChange['type']) =>
    portfolio.entities.filter((e) => e.q3ShareChange.type === type).length
  return `${count('new')} new, ${count('added')} bought more, ${count('trimmed')} sold some`
}
