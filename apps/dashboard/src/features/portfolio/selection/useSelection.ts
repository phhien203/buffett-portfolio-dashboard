import { useNavigate, useSearch } from '@tanstack/react-router'
import { Store, useSelector } from '@tanstack/react-store'
import { z } from 'zod'

import type { Entity, GicsSector } from '@buffett/data'
import { sectorBySlug, sectorStyles } from '../constants'
import type { FocusState, Hover } from '../model/focus'

/** `?sector=<slug>&company=<entityId>`: shareable drill and selection. */
export const portfolioSearch = z.object({
  sector: z.string().optional().catch(undefined),
  company: z.string().optional().catch(undefined),
})
export type PortfolioSearch = z.infer<typeof portfolioSearch>

/** Hover changes on every pointer move, so it lives outside React state. */
const hoverStore = new Store<Hover>(null)

export const setHover = (hover: Hover) => hoverStore.setState(() => hover)

export const useSelection = () => {
  const search = useSearch({ from: '/' })
  const navigate = useNavigate({ from: '/' })
  const hover = useSelector(hoverStore)
  const drilled = sectorBySlug(search.sector)
  const state: FocusState = { hover, companyId: search.company, drilled }

  /** Zoom into a sector, or back to the overview with `undefined`. */
  const drill = (name: GicsSector | undefined) =>
    navigate({
      search: (prev) => ({
        ...prev,
        sector: name === undefined ? undefined : sectorStyles[name].id,
        company: undefined,
      }),
    })

  /** Select a company; leave the zoom if it belongs to another sector. */
  const select = (entity: Entity) =>
    navigate({
      search: (prev) => ({
        sector: drilled === entity.sector ? prev.sector : undefined,
        company: entity.id,
      }),
    })

  return { state, drilled, drill, select }
}
