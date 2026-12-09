import { Card } from '@/common/components/card'
import { formatSignedPct } from '@/common/utils/format'
import type { Portfolio } from '@buffett/data'
import { sectorStyles, trendText } from '../constants'
import { useLiveSeries, usePortfolio } from '../live/useLive'
import { focusTickers, focusValue, resolveFocus } from '../model/focus'
import type { Focus } from '../model/focus'
import { useSelection } from '../selection/useSelection'
import {
  entitySentence,
  overviewChanges,
  overviewSentence,
  q3Action,
  sectorChanges,
  sectorSentence,
} from '../utils/copy'
import { Sparkline } from './Sparkline'

const describe = (portfolio: Portfolio, focus: Focus) => {
  switch (focus.kind) {
    case 'entity':
      return {
        color: sectorStyles[focus.sector.name].color,
        kicker: `${focus.sector.name} · ${focus.entity.subIndustry}`,
        name: focus.entity.name,
        text: entitySentence(focus.entity, focus.sector),
        quarter: q3Action(focus.entity.q3ShareChange),
      }
    case 'sector':
      return {
        color: sectorStyles[focus.sector.name].color,
        kicker: 'GICS sector',
        name: focus.sector.name,
        text: sectorSentence(focus.sector),
        quarter: sectorChanges(focus.sector),
      }
    case 'all':
      return {
        color: '#16181D',
        kicker: 'Overview',
        name: 'Whole portfolio',
        text: `${overviewSentence(portfolio)} Hover over or click any slice to see more.`,
        quarter: overviewChanges(portfolio),
      }
  }
}

/** Plain-language explanation of whatever is in focus, with a live sparkline. */
export const DetailCard = () => {
  const portfolio = usePortfolio()
  const { state } = useSelection()
  const focus = resolveFocus(portfolio, state)
  const details = describe(portfolio, focus)
  const baseValue = focusValue(portfolio, focus)
  const series = useLiveSeries(focusTickers(portfolio, focus))
  const change = ((series.at(-1) ?? baseValue) / baseValue - 1) * 100

  return (
    <Card aria-live="polite" className="flex flex-none flex-col gap-1.5">
      <p className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="size-2.5 flex-none rounded-[3px]"
          style={{ background: details.color }}
        />
        <span className="text-muted truncate text-[11px] font-semibold tracking-wide uppercase">
          {details.kicker}
        </span>
      </p>
      <h2 className="text-lg leading-tight font-bold">{details.name}</h2>
      <p className="text-[13px] leading-normal">{details.text}</p>
      <div className="bg-paper rounded-lg px-2.5 py-1.5">
        <p className="text-muted flex justify-between text-[11px]">
          <span>Value, last few minutes</span>
          <span
            className="font-mono font-semibold"
            style={{ color: trendText(change) }}
          >
            {formatSignedPct(change)} since 30 Sep
          </span>
        </p>
        <Sparkline
          values={series}
          baseline={baseValue}
          color={trendText(change)}
          label={`${details.name}: value over the last few minutes`}
        />
      </div>
      <p className="text-muted text-xs">
        Last quarter: <strong className="text-ink">{details.quarter}</strong>
      </p>
    </Card>
  )
}
