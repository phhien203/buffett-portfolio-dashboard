import { describe, expect, it } from 'vite-plus/test'

import {
  formatMoney,
  formatPct,
  formatShares,
  formatSignedMoney,
  formatSignedPct,
} from './format'

describe('formatMoney', () => {
  it('formats billions and millions, short and long', () => {
    expect(formatMoney(75.9e9)).toBe('$75.9B')
    expect(formatMoney(304.2e9, { digits: 0 })).toBe('$304B')
    expect(formatMoney(412e6)).toBe('$412M')
    expect(formatMoney(75.9e9, { isLong: true })).toBe('$75.9 billion')
  })

  it('falls back to a dash for missing values', () => {
    expect(formatMoney(undefined)).toBe('—')
    expect(formatMoney(Number.NaN)).toBe('—')
  })
})

describe('signed formats', () => {
  it('uses a plus sign and a real minus sign', () => {
    expect(formatSignedPct(0.123)).toBe('+0.12%')
    expect(formatSignedPct(-5.7, 1)).toBe('−5.7%')
    expect(formatSignedMoney(-1.024e9)).toBe('−$1.02B')
    expect(formatSignedMoney(412e6)).toBe('+$412M')
  })
})

describe('formatPct and formatShares', () => {
  it('formats weights and share counts for prose', () => {
    expect(formatPct(31.07)).toBe('31.1%')
    expect(formatShares(227.92e6)).toBe('228 million')
    expect(formatShares(1.58e6)).toBe('1.6 million')
    expect(formatShares(11_112)).toBe('11,112')
  })
})
