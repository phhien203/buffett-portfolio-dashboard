import { Card } from '@/common/components/card'
import { formatSignedMoney, formatSignedPct } from '@/common/utils/format'
import { sectorStyles, trend, trendText } from '../constants'
import { useLiveValue, useMovers, usePortfolio } from '../live/useLive'
import { useSelection } from '../selection/useSelection'

const MOVER_COUNT = 8

/** Dollars each company added or took away since 30 Sep: a diverging bar. */
export const MoversCard = () => {
  const portfolio = usePortfolio()
  const { select } = useSelection()
  const movers = useMovers(MOVER_COUNT)
  const total = useLiveValue(portfolio.holdings.map((h) => h.ticker))
  const totalDelta = total - portfolio.totalValueUsd
  const totalChange = (total / portfolio.totalValueUsd - 1) * 100
  const largest = Math.abs(movers[0]?.deltaUsd ?? 1) || 1

  return (
    <Card
      aria-labelledby="movers-title"
      className="flex flex-none flex-col gap-2"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="movers-title" className="text-[15px] font-bold">
          Who moved the portfolio today?
        </h2>
        <span
          className="font-mono text-[13px] font-semibold whitespace-nowrap"
          style={{ color: trendText(totalChange) }}
        >
          {formatSignedMoney(totalDelta)} ({formatSignedPct(totalChange)})
        </span>
      </div>
      <p className="text-muted text-xs leading-snug">
        Dollars gained or lost since 30 Sep. Big companies moving a little often
        matter most.
      </p>
      <p
        aria-hidden="true"
        className="grid grid-cols-[130px_1fr_1fr] text-[11px] font-semibold"
      >
        <span />
        <span className="pr-1.5 text-right" style={{ color: trend.downText }}>
          ◀ lost
        </span>
        <span className="pl-1.5" style={{ color: trend.upText }}>
          gained ▶
        </span>
      </p>
      <ul className="flex flex-col gap-0.5">
        {movers.map(({ entity, deltaUsd }) => {
          const width = `${(Math.abs(deltaUsd) / largest) * 65}%`
          const isGain = deltaUsd >= 0
          return (
            <li key={entity.id}>
              <button
                type="button"
                aria-label={`${entity.name}: ${formatSignedMoney(deltaUsd)} since 30 Sep`}
                className="hover:bg-paper grid min-h-[30px] w-full grid-cols-[130px_1fr_1fr] items-center rounded-md text-left"
                onClick={() => select(entity)}
              >
                <span className="flex min-w-0 items-center gap-1.5 pl-1 text-xs font-semibold">
                  <span
                    className="size-2 flex-none rounded-[2px]"
                    style={{ background: sectorStyles[entity.sector].color }}
                  />
                  <span className="truncate">{entity.name}</span>
                </span>
                <span className="border-subtle flex h-5 items-center justify-end gap-1 border-r">
                  {!isGain && (
                    <>
                      <span
                        className="font-mono text-[10px] whitespace-nowrap"
                        style={{ color: trend.downText }}
                      >
                        {formatSignedMoney(deltaUsd)}
                      </span>
                      <span
                        className="block h-3.5 rounded-l-[3px]"
                        style={{ width, background: trend.downBar }}
                      />
                    </>
                  )}
                </span>
                <span className="flex h-5 items-center gap-1">
                  {isGain && (
                    <>
                      <span
                        className="block h-3.5 rounded-r-[3px]"
                        style={{ width, background: trend.upBar }}
                      />
                      <span
                        className="font-mono text-[10px] whitespace-nowrap"
                        style={{ color: trend.upText }}
                      >
                        {formatSignedMoney(deltaUsd)}
                      </span>
                    </>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
