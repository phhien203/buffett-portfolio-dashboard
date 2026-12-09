import { describe, expect, it } from 'vite-plus/test'

import {
  arcPath,
  interpolateLayout,
  layoutSunburst,
  placeGroupLabel,
  placeLeafLabel,
  placeMarker,
  rings,
} from './index'

const TAU = Math.PI * 2
const groups = [
  { id: 'small', leaves: [{ id: 's1', value: 10 }] },
  {
    id: 'big',
    leaves: [
      { id: 'b1', value: 60 },
      { id: 'b2', value: 30 },
    ],
  },
]

describe('layoutSunburst', () => {
  it('splits the circle by value, largest group first', () => {
    const { groups: g, leaves } = layoutSunburst(groups)

    expect(g.big?.a0).toBe(0)
    expect(g.big?.a1).toBeCloseTo(TAU * 0.9)
    expect(g.small?.a0).toBeCloseTo(TAU * 0.9)
    expect(leaves.b1?.a1).toBeCloseTo(TAU * 0.6)
    expect(leaves.b2?.a1).toBeCloseTo(TAU * 0.9)
  })

  it('zooms a focused group to the full circle and collapses the rest', () => {
    const { groups: g, leaves } = layoutSunburst(groups, 'big')

    expect(g.big?.a0).toBe(0)
    expect(g.big?.a1).toBeCloseTo(TAU)
    expect(leaves.b1?.a1).toBeCloseTo(TAU * (60 / 90))
    expect(g.small?.a1).toBeCloseTo(g.small?.a0 ?? -1)
  })
})

describe('interpolateLayout', () => {
  it('starts at the first layout and ends at the second', () => {
    const from = layoutSunburst(groups)
    const to = layoutSunburst(groups, 'big')
    const at = interpolateLayout(from, to)

    expect(at(0).leaves.b1?.a1).toBeCloseTo(from.leaves.b1?.a1 ?? -1)
    expect(at(1).leaves.b1?.a1).toBeCloseTo(to.leaves.b1?.a1 ?? -1)
  })
})

describe('arcPath', () => {
  it('draws nothing for a collapsed arc', () => {
    expect(arcPath(rings.leaf, { a0: 1, a1: 1 })).toBe('')
    expect(arcPath(rings.leaf, { a0: 0, a1: 1 })).toMatch(/^M/)
  })
})

describe('labels', () => {
  it('uses the full sector name when it fits, else the short name', () => {
    expect(placeGroupLabel({ a0: 0, a1: 2 }, 'Financials', 'Fin')?.text).toBe(
      'Financials',
    )
    expect(
      placeGroupLabel({ a0: 0, a1: 0.25 }, 'Information Technology', 'IT')
        ?.text,
    ).toBe('IT')
    expect(placeGroupLabel({ a0: 0, a1: 0.05 }, 'Materials', 'Mat.')).toBeNull()
  })

  it('flips labels on the lower half so they read upright', () => {
    const label = placeGroupLabel({ a0: 3, a1: 3.4 }, 'Energy', 'Energy')

    expect(label?.rotate).toBeGreaterThan(270)
  })

  it('hides company labels on thin slices', () => {
    expect(placeLeafLabel({ a0: 0, a1: 0.05 }, 'Coca-Cola')).toBeNull()
    expect(placeLeafLabel({ a0: 0, a1: 1 }, 'Apple')?.text).toBe('Apple')
  })

  it('shows markers on thin slices only when zoomed in', () => {
    expect(placeMarker({ a0: 0, a1: 0.02 }, false)).toBeNull()
    expect(placeMarker({ a0: 0, a1: 0.02 }, true)).not.toBeNull()
  })
})
