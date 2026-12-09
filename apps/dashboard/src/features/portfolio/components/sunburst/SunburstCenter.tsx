import { formatMoney, formatSignedPct } from '@/common/utils/format'
import { trendText } from '../../constants'
import { useLiveValue, usePortfolio } from '../../live/useLive'
import { focusTickers, focusValue, resolveFocus } from '../../model/focus'
import type { Focus } from '../../model/focus'
import { useSelection } from '../../selection/useSelection'
import { shareOfHundred } from '../../utils/copy'

const kicker = (focus: Focus) => {
  switch (focus.kind) {
    case 'entity':
      return focus.sector.name
    case 'sector':
      return 'Sector'
    case 'all':
      return 'Berkshire'
  }
}

const title = (focus: Focus) => {
  switch (focus.kind) {
    case 'entity':
      return focus.entity.name
    case 'sector':
      return focus.sector.name
    case 'all':
      return 'Whole portfolio'
  }
}

/** Label in the hole of the donut: what the pointer or selection is on. */
export const SunburstCenter = () => {
  const portfolio = usePortfolio()
  const { state } = useSelection()
  const focus = resolveFocus(portfolio, state)
  const baseValue = focusValue(portfolio, focus)
  const live = useLiveValue(focusTickers(portfolio, focus))
  const change = (live / baseValue - 1) * 100
  const share =
    focus.kind === 'all'
      ? `${portfolio.entities.length} companies, ${portfolio.sectors.length} sectors`
      : shareOfHundred((baseValue / portfolio.totalValueUsd) * 100)

  return (
    <div className="pointer-events-none absolute top-1/2 left-1/2 flex w-[29%] -translate-1/2 flex-col items-center gap-0.5 text-center">
      <p className="text-muted text-[clamp(8px,2cqw,10px)] font-semibold tracking-wider uppercase">
        {kicker(focus)}
      </p>
      <p className="text-[clamp(9px,2.9cqw,14px)] leading-tight font-bold">
        {title(focus)}
      </p>
      <p className="font-mono text-[clamp(12px,4.1cqw,20px)]">
        {formatMoney(baseValue, { digits: baseValue >= 10e9 ? 0 : 1 })}
      </p>
      <p className="text-muted text-[clamp(8px,2.25cqw,11px)] leading-snug">
        {share}
      </p>
      <p
        className="font-mono text-[clamp(8px,2.25cqw,11px)] font-semibold"
        style={{ color: trendText(change) }}
      >
        {formatSignedPct(change)} today
      </p>
    </div>
  )
}
