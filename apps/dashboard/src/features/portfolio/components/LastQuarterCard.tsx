import { Card } from '@/common/components/card'
import { formatSignedPct } from '@/common/utils/format'
import type { Entity } from '@buffett/data'
import { trend } from '../constants'
import { usePortfolio } from '../live/useLive'

const changePct = (entity: Entity) =>
  'pct' in entity.q3ShareChange ? entity.q3ShareChange.pct : 0

const listWithChange = (entities: Entity[]) =>
  entities
    .toSorted((a, b) => Math.abs(changePct(b)) - Math.abs(changePct(a)))
    .map((e) => `${e.name} (${formatSignedPct(changePct(e), 0)})`)
    .join(', ')

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

/** The quarter's trades in three sentences, all derived from the 13F data. */
export const LastQuarterCard = () => {
  const { entities, meta } = usePortfolio()
  const byType = (type: Entity['q3ShareChange']['type']) =>
    entities.filter((e) => e.q3ShareChange.type === type)
  const added = byType('added')
  const trimmed = byType('trimmed')
  const fresh = byType('new')

  return (
    <Card
      aria-labelledby="quarter-title"
      className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto"
    >
      <h2 id="quarter-title" className="text-[15px] font-bold">
        Last quarter (Jul–Sep) at a glance
      </h2>
      {fresh.length > 0 && (
        <p className="text-xs leading-normal text-[#3A3F48]">
          <strong>★ New:</strong> {fresh.map((e) => e.name).join(', ')}.
        </p>
      )}
      {added.length > 0 && (
        <p className="text-xs leading-normal text-[#3A3F48]">
          <strong style={{ color: trend.upText }}>▲ Bought more:</strong>{' '}
          {listWithChange(added)}.
        </p>
      )}
      {trimmed.length > 0 && (
        <p className="text-xs leading-normal text-[#3A3F48]">
          <strong style={{ color: trend.downText }}>▼ Sold some:</strong>{' '}
          {listWithChange(trimmed)}.
        </p>
      )}
      <p className="text-muted mt-auto text-[10px] leading-normal">
        Source: Berkshire’s 13F, values at {formatDate(meta.periodEnd)} (filed{' '}
        {formatDate(meta.filedOn)}). Sectors: GICS via S&amp;P 500/400 lists,
        S&amp;P Global (Simply Wall St) and Snowball Analytics. Live prices
        simulated.
      </p>
    </Card>
  )
}
