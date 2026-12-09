import { formatMoney } from '@/common/utils/format'
import { useLiveClock, usePortfolio } from '../live/useLive'

interface DashboardHeaderProps {
  isPaused: boolean
  onTogglePause: () => void
}

const LivePill = ({ isPaused, onTogglePause }: DashboardHeaderProps) => {
  const { at, isRunning } = useLiveClock()

  return (
    <div className="border-line flex items-center gap-2 rounded-full border bg-white py-1 pr-1 pl-3 text-xs">
      <span
        aria-hidden="true"
        className="data-[running=true]:animate-live size-2 rounded-full bg-[#0E6F62] data-[running=false]:bg-[#8A8F98]"
        data-running={isRunning}
      />
      <span className="font-semibold">
        {isRunning ? 'Live (simulated)' : 'Paused'}
      </span>
      <time className="text-muted font-mono" dateTime={at.toISOString()}>
        {at.getTime() > 0 ? at.toLocaleTimeString('en-GB') : '--:--:--'}
      </time>
      <button
        type="button"
        aria-pressed={isPaused}
        className="bg-ink min-h-7 rounded-full px-3 text-[11px] font-semibold text-white"
        onClick={onTogglePause}
      >
        {isPaused ? 'Resume' : 'Pause'}
      </button>
    </div>
  )
}

export const DashboardHeader = ({
  isPaused,
  onTogglePause,
}: DashboardHeaderProps) => {
  const { totalValueUsd } = usePortfolio()

  return (
    <header className="flex flex-none flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0E6F62] uppercase">
          Warren Buffett’s Berkshire Hathaway · 13F, Jul–Sep 2026
        </p>
        <h1 className="text-2xl leading-tight font-bold">
          Where does Berkshire put its{' '}
          {formatMoney(totalValueUsd, { digits: 0, isLong: true })}?
        </h1>
      </div>
      <LivePill isPaused={isPaused} onTogglePause={onTogglePause} />
    </header>
  )
}
