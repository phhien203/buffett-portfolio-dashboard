import * as React from 'react'

import { ChartCard } from './components/ChartCard'
import { DashboardHeader } from './components/DashboardHeader'
import { DetailCard } from './components/DetailCard'
import { FocusList } from './components/FocusList'
import { KpiStrip } from './components/KpiStrip'
import { LastQuarterCard } from './components/LastQuarterCard'
import { MoversCard } from './components/MoversCard'
import { useRunPriceFeed } from './live/useLive'
import { setHover } from './selection/useSelection'

/**
 * One screen at ≥1100×720: header, KPI strip, then three columns that share
 * the remaining height. Narrower screens stack the columns and scroll.
 */
export const PortfolioPage = () => {
  const [isPaused, setIsPaused] = React.useState(false)
  useRunPriceFeed(isPaused)
  // Hover lives in a module store; don't carry it into the next visit.
  React.useEffect(() => () => setHover(null), [])

  return (
    <div className="bg-paper text-ink fit:h-dvh fit:min-h-[720px] fit:overflow-hidden flex min-h-dvh flex-col gap-3.5 px-6 py-5">
      <DashboardHeader
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((paused) => !paused)}
      />
      <KpiStrip />
      <main className="fit:grid-cols-[1.25fr_1fr_1fr] grid min-h-0 flex-1 grid-cols-1 gap-3.5">
        <ChartCard />
        <div className="flex min-h-0 flex-col gap-3.5">
          <DetailCard />
          <FocusList />
        </div>
        <div className="flex min-h-0 flex-col gap-3.5">
          <MoversCard />
          <LastQuarterCard />
        </div>
      </main>
    </div>
  )
}
