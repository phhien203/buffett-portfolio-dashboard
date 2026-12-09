import { formatMoney, formatSignedPct } from '@/common/utils/format'
import { trend, trendText } from '../constants'
import { useLiveValue } from '../live/useLive'

export interface FocusRowModel {
  id: string
  name: string
  color: string
  /** Bar length relative to the largest row, 0–100. */
  barPct: number
  valueUsd: number
  tickers: string[]
  /** `›` for a sector, ▲ ▼ ★ for a company. */
  mark: string
  isSelected: boolean
}

interface FocusRowProps {
  row: FocusRowModel
  onActivate: () => void
  onHover: () => void
}

const markColor = (mark: string) => {
  if (mark === '▲') return trend.upText
  if (mark === '▼') return trend.downText
  return '#555B66'
}

export const FocusRow = ({ row, onActivate, onHover }: FocusRowProps) => {
  const live = useLiveValue(row.tickers)
  const change = (live / row.valueUsd - 1) * 100

  return (
    <li>
      <button
        type="button"
        aria-pressed={row.isSelected}
        className="hover:bg-paper aria-pressed:bg-selected grid min-h-10 w-full grid-cols-[10px_minmax(0,1fr)_60px_52px_14px] items-center gap-2 rounded-lg px-2 text-left"
        onClick={onActivate}
        onMouseEnter={onHover}
        onFocus={onHover}
      >
        <span
          aria-hidden="true"
          className="size-2.5 rounded-[3px]"
          style={{ background: row.color }}
        />
        <span className="flex min-w-0 flex-col gap-[3px]">
          <span className="truncate text-xs font-semibold">{row.name}</span>
          <span
            aria-hidden="true"
            className="bg-line-soft block h-1 rounded-sm"
          >
            <span
              className="block h-full rounded-sm"
              style={{ width: `${row.barPct}%`, background: row.color }}
            />
          </span>
        </span>
        <span className="text-right font-mono text-[11px]">
          {formatMoney(row.valueUsd)}
        </span>
        <span
          className="text-right font-mono text-[11px]"
          style={{ color: trendText(change) }}
        >
          {formatSignedPct(change, 1)}
        </span>
        <span
          aria-hidden="true"
          className="text-center text-[11px] font-bold"
          style={{ color: markColor(row.mark) }}
        >
          {row.mark}
        </span>
      </button>
    </li>
  )
}
