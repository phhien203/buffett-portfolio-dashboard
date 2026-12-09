import { Card } from '@/common/components/card'
import { trend } from '../constants'
import { useSelection } from '../selection/useSelection'
import { SectorLegend } from './sunburst/SectorLegend'
import { Sunburst } from './sunburst/Sunburst'

export const ChartCard = () => {
  const { drilled, drill } = useSelection()

  return (
    <Card aria-labelledby="chart-title" className="flex min-h-0 flex-col gap-2">
      <h2 id="chart-title" className="sr-only">
        Portfolio by sector and company
      </h2>
      <div className="flex flex-none flex-wrap items-center justify-between gap-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
          <button
            type="button"
            className="data-[drilled=true]:bg-paper min-h-8 rounded-lg px-2.5 text-[13px] font-semibold"
            data-drilled={drilled !== undefined}
            onClick={() => drill(undefined)}
          >
            All sectors
          </button>
          {drilled !== undefined && (
            <>
              <span aria-hidden="true" className="text-subtle">
                ›
              </span>
              <span aria-current="page" className="px-1 text-[13px] font-bold">
                {drilled}
              </span>
            </>
          )}
        </nav>
        <p className="text-muted text-[11px]">
          Inner ring: companies · outer ring: GICS sectors
        </p>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center max-[1099px]:aspect-square">
        <Sunburst />
      </div>
      <SectorLegend />
      <p className="flex flex-none flex-wrap justify-center gap-x-3.5 gap-y-1 text-[11px] text-[#3A3F48]">
        <span>
          Last quarter: <strong style={{ color: trend.upText }}>▲</strong>{' '}
          bought more
        </span>
        <span>
          <strong style={{ color: trend.downText }}>▼</strong> sold some
        </span>
        <span>
          <strong>★</strong> new
        </span>
        <span>· hover a sector to colour its companies</span>
      </p>
    </Card>
  )
}
