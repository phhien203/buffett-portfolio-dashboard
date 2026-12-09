import { mixColor, readableTextOn } from '@/common/utils/color'
import type { Portfolio } from '@buffett/data'
import {
  arcPath,
  placeGroupLabel,
  placeLeafLabel,
  placeMarker,
  rings,
} from '@buffett/viz'
import type { PlacedLabel, SunburstLayout } from '@buffett/viz'
import { neutralSlices, sectorStyles, trend } from '../../constants'
import { q3Action, q3Mark } from '../../utils/copy'

export interface ArcView {
  id: string
  d: string
  fill: string
  opacity: number
  ariaLabel: string
  label: (PlacedLabel & { color: string }) | null
}

export interface MarkerView {
  id: string
  x: number
  y: number
  symbol: string
  color: string
}

interface ViewState {
  activeSector: string | undefined
  activeEntityId: string | undefined
  isZoomed: boolean
}

const DIMMED = 0.35
const markerColor: Record<string, string> = {
  '▲': trend.upText,
  '▼': trend.downText,
  '★': '#16181D',
}

/** Pure view model for the sunburst: paths, colours, labels, markers. */
export const buildSunburstView = (
  portfolio: Portfolio,
  layout: SunburstLayout,
  { activeSector, activeEntityId, isZoomed }: ViewState,
) => {
  const groups: ArcView[] = []
  const leaves: ArcView[] = []
  const markers: MarkerView[] = []

  for (const sector of portfolio.sectors) {
    const style = sectorStyles[sector.name]
    const angles = layout.groups[sector.name] ?? { a0: 0, a1: 0 }
    const label = placeGroupLabel(angles, sector.name, style.shortLabel)
    groups.push({
      id: sector.name,
      d: arcPath(rings.group, angles),
      fill: mixColor(style.color, -0.2),
      opacity: activeSector && activeSector !== sector.name ? DIMMED : 1,
      ariaLabel: `${sector.name}, ${sector.weightPct.toFixed(1)}% of the portfolio`,
      label: label && { ...label, color: '#FFFFFF' },
    })

    const isLit = isZoomed || activeSector === sector.name
    for (const [index, entity] of sector.entities.entries()) {
      const a = layout.leaves[entity.id] ?? { a0: 0, a1: 0 }
      const fill = isLit
        ? mixColor(style.color, index % 2 === 0 ? 0.08 : 0.28)
        : neutralSlices[index % 2 === 0 ? 0 : 1]
      const isDimmed = activeEntityId
        ? activeEntityId !== entity.id
        : Boolean(activeSector) && activeSector !== sector.name
      const leafLabel = placeLeafLabel(a, entity.shortLabel)
      leaves.push({
        id: entity.id,
        d: arcPath(rings.leaf, a),
        fill,
        opacity: isDimmed ? DIMMED : 1,
        ariaLabel: `${entity.name}, ${entity.weightPct.toFixed(1)}%, last quarter: ${q3Action(entity.q3ShareChange)}`,
        label: leafLabel && {
          ...leafLabel,
          // Faded slices read as a light tint, so dark text stays legible.
          color: isDimmed ? '#16181D' : readableTextOn(fill),
        },
      })
      const symbol = q3Mark(entity.q3ShareChange)
      const point = symbol ? placeMarker(a, isZoomed) : null
      if (point) {
        markers.push({
          id: entity.id,
          ...point,
          symbol,
          color: markerColor[symbol] ?? '#16181D',
        })
      }
    }
  }
  return { groups, leaves, markers }
}
