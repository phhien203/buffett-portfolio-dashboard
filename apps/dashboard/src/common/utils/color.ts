const channels = (hex: string) => {
  const value = Number.parseInt(hex.replace('#', ''), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const
}

const toHex = (channel: number) =>
  Math.round(channel).toString(16).padStart(2, '0')

/**
 * Mixes a hex colour with white (amount > 0) or black (amount < 0).
 * `mixColor('#0E6F62', -0.2)` darkens by 20%.
 */
export const mixColor = (hex: string, amount: number): string => {
  const target = amount >= 0 ? 255 : 0
  const t = Math.abs(amount)
  return `#${channels(hex)
    .map((c) => toHex(c + (target - c) * t))
    .join('')}`
}

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255
    return s <= 0.039_28 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0)
}

/** WCAG contrast ratio between two hex colours. */
export const contrastRatio = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].toSorted((x, y) => y - x)
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05)
}

const WHITE = '#FFFFFF'
const INK = '#16181D'

/** White text when it reaches 4.5:1 on `background`, otherwise ink. */
export const readableTextOn = (background: string): string =>
  contrastRatio(WHITE, background) >= 4.5 ? WHITE : INK
