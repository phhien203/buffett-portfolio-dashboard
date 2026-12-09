import type * as React from 'react'

import { formatMoney, formatSignedPct } from '@/common/utils/format'
import { topEntitiesShare } from '@buffett/data'
import { trend } from '../constants'
import { useLiveValue, usePortfolio } from '../live/useLive'

interface KpiProps {
  value: string
  children: React.ReactNode
}

const Kpi = ({ value, children }: KpiProps) => (
  <div className="border-line flex items-baseline gap-2.5 rounded-xl border bg-white px-4 py-2.5">
    <span className="font-mono text-[22px] whitespace-nowrap">{value}</span>
    <span className="text-muted text-xs">{children}</span>
  </div>
)

const LiveKpi = () => {
  const portfolio = usePortfolio()
  const live = useLiveValue(portfolio.holdings.map((h) => h.ticker))
  const change = (live / portfolio.totalValueUsd - 1) * 100

  return (
    <div className="bg-ink flex items-baseline gap-2.5 rounded-xl px-4 py-2.5 text-white">
      <span
        className="font-mono text-[22px] whitespace-nowrap"
        style={{ color: change >= 0 ? trend.upOnDark : trend.downOnDark }}
      >
        {formatSignedPct(change)}
      </span>
      <span className="text-xs text-[#C9CDD4]">
        portfolio value since 30 Sep
      </span>
    </div>
  )
}

export const KpiStrip = () => {
  const portfolio = usePortfolio()
  const topFive = Math.round(topEntitiesShare(portfolio, 5))

  return (
    <section
      aria-label="Key numbers"
      className="grid flex-none grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3"
    >
      <Kpi value={formatMoney(portfolio.totalValueUsd, { digits: 0 })}>
        in {portfolio.entities.length} US companies, {portfolio.sectors.length}{' '}
        sectors
      </Kpi>
      <Kpi value={`$${topFive}/$100`}>sits in the 5 biggest companies</Kpi>
      <Kpi value={formatMoney(portfolio.meta.q3BuybackUsd)}>
        spent buying back its own shares in Q3
      </Kpi>
      <LiveKpi />
    </section>
  )
}
