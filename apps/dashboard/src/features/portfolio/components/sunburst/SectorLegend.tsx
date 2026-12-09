import { formatPct } from '@/common/utils/format'
import { sectorStyles } from '../../constants'
import { usePortfolio } from '../../live/useLive'
import { activeSector } from '../../model/focus'
import { setHover, useSelection } from '../../selection/useSelection'

/** Colour key for the nine sectors; hover highlights, click zooms. */
export const SectorLegend = () => {
  const portfolio = usePortfolio()
  const { state, drilled, drill } = useSelection()
  const active = activeSector(portfolio, state)

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- mouse-leave only clears the hover highlight; the buttons handle focus
    <ul
      aria-label="Sector colours"
      className="border-line-soft grid flex-none grid-cols-2 gap-x-2 gap-y-0.5 border-t pt-2"
      onMouseLeave={() => setHover(null)}
    >
      {portfolio.sectors.map((sector) => {
        const isPressed = drilled === sector.name
        const isFaded =
          (active !== undefined && active !== sector.name) ||
          (drilled !== undefined && !isPressed)
        return (
          <li key={sector.name}>
            <button
              type="button"
              aria-pressed={isPressed}
              className="hover:bg-paper aria-pressed:bg-paper flex min-h-7 w-full min-w-0 items-center gap-1.5 rounded-md px-1.5 text-left transition-opacity"
              style={{ opacity: isFaded ? 0.45 : 1 }}
              onClick={() => drill(isPressed ? undefined : sector.name)}
              onMouseEnter={() =>
                setHover({ type: 'sector', name: sector.name })
              }
              onFocus={() => setHover({ type: 'sector', name: sector.name })}
            >
              <span
                aria-hidden="true"
                className="size-3 flex-none rounded-[3px]"
                style={{ background: sectorStyles[sector.name].color }}
              />
              <span className="min-w-0 flex-1 truncate text-[11px] font-semibold">
                {sector.name}
              </span>
              <span className="text-muted font-mono text-[11px]">
                {formatPct(sector.weightPct)}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
