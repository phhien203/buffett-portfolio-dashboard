import { hierarchy, partition } from 'd3-hierarchy'
import { interpolateObject } from 'd3-interpolate'
import { arc } from 'd3-shape'

/** Geometry in a 600×600 viewBox, drawn around the centre (0, 0). */
export const sunburstSize = 600
export const rings = {
  /** Inner ring: leaves (companies). */
  leaf: { inner: 114, outer: 208 },
  /** Outer ring: groups (sectors). */
  group: { inner: 214, outer: 272 },
  /** Q3 change markers sit inside the leaf ring. */
  marker: 101,
} as const

export interface SunburstLeafInput {
  id: string
  value: number
}

export interface SunburstGroupInput {
  id: string
  leaves: SunburstLeafInput[]
}

export interface Angles {
  a0: number
  a1: number
}

export interface SunburstLayout {
  groups: Record<string, Angles>
  leaves: Record<string, Angles>
}

const TAU = Math.PI * 2

interface TreeDatum {
  id: string
  value?: number
  children?: TreeDatum[]
}

/**
 * Partitions groups → leaves around the full circle, largest first. With
 * `focusId`, that group fills 360° and the rest collapse to zero width at
 * the edges, so every id keeps an angle and transitions can interpolate.
 */
export const layoutSunburst = (
  groups: SunburstGroupInput[],
  focusId?: string | null,
): SunburstLayout => {
  const root = hierarchy<TreeDatum>({
    id: '__root__',
    children: groups.map((g) => ({ id: g.id, children: g.leaves })),
  })
    .sum((d) => d.value ?? 0)
    // oxlint-disable-next-line unicorn/no-array-sort -- d3 HierarchyNode#sort, not Array#sort
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))
  const nodes = partition<TreeDatum>().size([TAU, 3])(root).descendants()
  const focus = nodes.find((n) => n.depth === 1 && n.data.id === focusId)
  const f0 = focus?.x0 ?? 0
  const f1 = focus?.x1 ?? TAU
  const zoom = (x: number) =>
    Math.max(0, Math.min(1, (x - f0) / (f1 - f0))) * TAU

  const layout: SunburstLayout = { groups: {}, leaves: {} }
  for (const node of nodes) {
    const angles = { a0: zoom(node.x0), a1: zoom(node.x1) }
    if (node.depth === 1) layout.groups[node.data.id] = angles
    if (node.depth === 2) layout.leaves[node.data.id] = angles
  }
  return layout
}

/** Interpolates every arc between two layouts, for the zoom transition. */
export const interpolateLayout = (from: SunburstLayout, to: SunburstLayout) => {
  const groups = interpolateObject(from.groups, to.groups)
  const leaves = interpolateObject(from.leaves, to.leaves)
  return (t: number): SunburstLayout => ({
    groups: groups(t),
    leaves: leaves(t),
  })
}

const arcGenerator = arc<Angles & { inner: number; outer: number }>()
  .innerRadius((d) => d.inner)
  .outerRadius((d) => d.outer)
  .startAngle((d) => d.a0)
  .endAngle((d) => d.a1)

/** SVG path for a ring segment. Empty for zero-width (collapsed) arcs. */
export const arcPath = (
  ring: { inner: number; outer: number },
  { a0, a1 }: Angles,
): string => {
  if (a1 - a0 <= 1e-6) return ''
  return arcGenerator({ ...ring, a0, a1 }) ?? ''
}

/** Point at radius `r` and angle `a` (0 = 12 o'clock, clockwise). */
export const polar = (r: number, a: number) => ({
  x: r * Math.sin(a),
  y: -r * Math.cos(a),
})
