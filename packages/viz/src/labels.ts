import { polar, rings } from './sunburst'
import type { Angles } from './sunburst'

export interface PlacedLabel {
  text: string
  x: number
  y: number
  /** Rotation in degrees, for tangential text. */
  rotate: number
}

const groupMid = (rings.group.inner + rings.group.outer) / 2
const leafMid = (rings.leaf.inner + rings.leaf.outer) / 2

/** Approximate rendered widths (px) for the label fonts in the spec. */
const groupTextWidth = (text: string) => text.length * 8
const leafTextWidth = (text: string) => text.length * 7

/**
 * Sector label along the outer ring: the full name if it fits, else the
 * short one, else nothing. Text on the lower half is flipped to stay upright.
 */
export const placeGroupLabel = (
  { a0, a1 }: Angles,
  name: string,
  shortName: string,
): PlacedLabel | null => {
  const arcLength = (a1 - a0) * groupMid
  const text = [
    { value: name, room: groupTextWidth(name) + 24 },
    { value: shortName, room: groupTextWidth(shortName) + 16 },
  ].find((candidate) => arcLength > candidate.room)?.value
  if (!text) return null
  const mid = (a0 + a1) / 2
  const degrees = (mid * 180) / Math.PI
  const isLowerHalf = degrees > 90 && degrees < 270
  return {
    text,
    ...polar(groupMid, mid),
    rotate: isLowerHalf ? degrees + 180 : degrees,
  }
}

/** Company label, horizontal, centred in the leaf ring when it fits. */
export const placeLeafLabel = (
  { a0, a1 }: Angles,
  text: string,
): PlacedLabel | null => {
  if ((a1 - a0) * leafMid <= leafTextWidth(text) + 12) return null
  return { text, ...polar(leafMid, (a0 + a1) / 2), rotate: 0 }
}

/** Q3 marker inside the leaf ring; tiny slices only show it when zoomed. */
export const placeMarker = (
  { a0, a1 }: Angles,
  isZoomed: boolean,
): { x: number; y: number } | null => {
  if (a1 - a0 <= 0.035 && !isZoomed) return null
  if (a1 - a0 <= 1e-6) return null
  return polar(rings.marker, (a0 + a1) / 2)
}
