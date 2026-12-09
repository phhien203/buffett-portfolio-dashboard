import * as React from 'react'

import type { GicsSector } from '@buffett/data'
import { layoutSunburst, sunburstSize } from '@buffett/viz'
import { usePortfolio } from '../../live/useLive'
import { activeEntity, activeSector } from '../../model/focus'
import { setHover, useSelection } from '../../selection/useSelection'
import { buildSunburstView } from './buildSunburstView'
import { SunburstArc } from './SunburstArc'
import { SunburstCenter } from './SunburstCenter'
import { SunburstLabels } from './SunburstLabels'
import { useAnimatedLayout } from './useAnimatedLayout'

const half = sunburstSize / 2

const handleSectorHover = (id: string) =>
  setHover({ type: 'sector', name: id as GicsSector })
const handleCompanyHover = (id: string) => setHover({ type: 'entity', id })

/** Inner ring: companies. Outer ring: GICS sectors. Click a sector to zoom. */
export const Sunburst = () => {
  const portfolio = usePortfolio()
  const { state, drilled, drill, select } = useSelection()
  const groups = React.useMemo(
    () =>
      portfolio.sectors.map((s) => ({
        id: s.name,
        leaves: s.entities.map((e) => ({ id: e.id, value: e.valueUsd })),
      })),
    [portfolio],
  )
  const target = React.useMemo(
    () => layoutSunburst(groups, drilled ?? null),
    [groups, drilled],
  )
  const layout = useAnimatedLayout(target)
  const view = buildSunburstView(portfolio, layout, {
    activeSector: activeSector(portfolio, state),
    activeEntityId: activeEntity(portfolio, state)?.id,
    isZoomed: drilled !== undefined,
  })

  const handleSectorActivate = (id: string) =>
    drill(drilled === id ? undefined : (id as GicsSector))
  const handleCompanyActivate = (id: string) => {
    const entity = portfolio.entities.find((e) => e.id === id)
    if (entity) void select(entity)
  }

  return (
    <div className="@container relative aspect-square h-full max-w-full">
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- mouse-leave only clears the hover highlight */}
      <svg
        viewBox={`${-half} ${-half} ${sunburstSize} ${sunburstSize}`}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- an <svg> has no group element; the role names its arcs for assistive tech
        role="group"
        aria-label={
          drilled
            ? `Sunburst chart of ${drilled} holdings`
            : 'Sunburst chart: GICS sectors and their companies, sized by money invested'
        }
        className="block size-full"
        onMouseLeave={() => setHover(null)}
      >
        {view.groups.map((arc) => (
          <SunburstArc
            key={arc.id}
            arc={arc}
            strokeWidth={2}
            onActivate={handleSectorActivate}
            onHover={handleSectorHover}
          />
        ))}
        {view.leaves.map((arc) => (
          <SunburstArc
            key={arc.id}
            arc={arc}
            strokeWidth={1.5}
            onActivate={handleCompanyActivate}
            onHover={handleCompanyHover}
          />
        ))}
        <SunburstLabels view={view} />
      </svg>
      <SunburstCenter />
    </div>
  )
}
