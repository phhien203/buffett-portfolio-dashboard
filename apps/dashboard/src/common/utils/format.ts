const FALLBACK = '—'
const MINUS = '−'

const isMissing = (
  value: number | null | undefined,
): value is null | undefined => value == null || Number.isNaN(value)

const number = (value: number, digits: number) =>
  value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })

interface MoneyOptions {
  /** Decimals for billions; millions are always whole. Default 1. */
  digits?: number
  /** "$75.9 billion" instead of "$75.9B". */
  isLong?: boolean
}

/** USD amount in billions or millions: `$75.9B`, `$412M`, `$75.9 billion`. */
export const formatMoney = (
  usd: number | null | undefined,
  { digits = 1, isLong = false }: MoneyOptions = {},
): string => {
  if (isMissing(usd)) return FALLBACK
  const abs = Math.abs(usd)
  const sign = usd < 0 ? MINUS : ''
  if (abs >= 1e9) {
    return `${sign}$${number(abs / 1e9, digits)}${isLong ? ' billion' : 'B'}`
  }
  return `${sign}$${number(abs / 1e6, 0)}${isLong ? ' million' : 'M'}`
}

/** Signed dollar change: `+$412M`, `−$1.02B`. */
export const formatSignedMoney = (usd: number | null | undefined): string => {
  if (isMissing(usd)) return FALLBACK
  const sign = usd < 0 ? MINUS : '+'
  return `${sign}${formatMoney(Math.abs(usd), { digits: 2 })}`
}

/** Plain percentage: `31.1%`. */
export const formatPct = (value: number | null | undefined, digits = 1) =>
  isMissing(value) ? FALLBACK : `${number(value, digits)}%`

/** Signed percentage with a real minus sign: `+0.12%`, `−5.7%`. */
export const formatSignedPct = (
  value: number | null | undefined,
  digits = 2,
): string => {
  if (isMissing(value)) return FALLBACK
  const sign = value < 0 ? MINUS : '+'
  return `${sign}${number(Math.abs(value), digits)}%`
}

/** Share counts for prose: `228 million`, `1.6 million`, `11,112`. */
export const formatShares = (count: number | null | undefined): string => {
  if (isMissing(count)) return FALLBACK
  if (count >= 1e6) {
    const millions = count / 1e6
    return `${number(millions, millions >= 10 ? 0 : 1)} million`
  }
  return number(Math.round(count), 0)
}
