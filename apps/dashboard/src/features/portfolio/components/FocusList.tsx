import { Card } from '@/common/components/card'
import type { Portfolio, Sector } from '@buffett/data'
import { sectorStyles } from '../constants'
import { usePortfolio } from '../live/useLive'
import { setHover, useSelection } from '../selection/useSelection'
import { q3Mark } from '../utils/copy'
import { FocusRow } from './FocusRow'
import type { FocusRowModel } from './FocusRow'

const sectorRows = (portfolio: Portfolio): FocusRowModel[] => {
  const largest = portfolio.sectors[0]?.valueUsd ?? 1
  return portfolio.sectors.map((s) => ({
    id: s.name,
    name: s.name,
    color: sectorStyles[s.name].color,
    barPct: (s.valueUsd / largest) * 100,
    valueUsd: s.valueUsd,
    tickers: s.tickers,
    mark: '›',
    isSelected: false,
  }))
}

const companyRows = (
  sector: Sector,
  companyId: string | undefined,
): FocusRowModel[] => {
  const largest = sector.entities[0]?.valueUsd ?? 1
  return sector.entities.map((e) => ({
    id: e.id,
    name: e.name,
    color: sectorStyles[sector.name].color,
    barPct: (e.valueUsd / largest) * 100,
    valueUsd: e.valueUsd,
    tickers: e.tickers,
    mark: q3Mark(e.q3ShareChange),
    isSelected: e.id === companyId,
  }))
}

/** Keyboard path to everything in the chart: sectors, or one sector's companies. */
export const FocusList = () => {
  const portfolio = usePortfolio()
  const { state, drilled, drill, select } = useSelection()
  const sector = portfolio.sectors.find((s) => s.name === drilled)
  const rows = sector
    ? companyRows(sector, state.companyId)
    : sectorRows(portfolio)
  const count = sector?.entities.length ?? 0
  const title = sector
    ? `${sector.name}: ${count === 1 ? '1 company' : `${count} companies`}`
    : `${portfolio.sectors.length} GICS sectors, biggest first`

  const handleActivate = (row: FocusRowModel) => {
    if (!sector) {
      void drill(row.id as Sector['name'])
      return
    }
    const entity = sector.entities.find((e) => e.id === row.id)
    if (entity) void select(entity)
  }
  const handleHover = (row: FocusRowModel) =>
    setHover(
      sector
        ? { type: 'entity', id: row.id }
        : { type: 'sector', name: row.id as Sector['name'] },
    )

  return (
    <Card
      aria-labelledby="focus-list-title"
      className="min-h-0 flex-1 overflow-y-auto px-2 py-2.5"
    >
      <h2
        id="focus-list-title"
        className="mx-2 mt-0.5 mb-1.5 text-[13px] font-bold"
      >
        {title}
      </h2>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- mouse-leave only clears the hover highlight; the buttons handle focus */}
      <ul
        aria-labelledby="focus-list-title"
        className="flex flex-col gap-0.5"
        onMouseLeave={() => setHover(null)}
      >
        {rows.map((row) => (
          <FocusRow
            key={row.id}
            row={row}
            onActivate={() => handleActivate(row)}
            onHover={() => handleHover(row)}
          />
        ))}
      </ul>
    </Card>
  )
}
