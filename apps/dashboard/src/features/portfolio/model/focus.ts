import type { Entity, GicsSector, Portfolio, Sector } from '@buffett/data'

/** What the pointer or keyboard is currently on. */
export type Hover =
  | { type: 'sector'; name: GicsSector }
  | { type: 'entity'; id: string }
  | null

/** What the centre label and detail card describe. */
export type Focus =
  | { kind: 'entity'; entity: Entity; sector: Sector }
  | { kind: 'sector'; sector: Sector }
  | { kind: 'all' }

export interface FocusState {
  hover: Hover
  /** `?company=` */
  companyId: string | undefined
  /** `?sector=` resolved to a GICS name. */
  drilled: GicsSector | undefined
}

const findEntity = (portfolio: Portfolio, id: string | undefined) =>
  id === undefined ? undefined : portfolio.entities.find((e) => e.id === id)

const findSector = (portfolio: Portfolio, name: GicsSector | undefined) =>
  name === undefined
    ? undefined
    : portfolio.sectors.find((s) => s.name === name)

/** The active entity: hovered, else selected. Hovering a sector clears it. */
export const activeEntity = (
  portfolio: Portfolio,
  { hover, companyId }: FocusState,
): Entity | undefined => {
  if (hover?.type === 'sector') return undefined
  return findEntity(portfolio, hover?.id ?? companyId)
}

/** The sector whose companies are lit up in the chart. */
export const activeSector = (
  portfolio: Portfolio,
  state: FocusState,
): GicsSector | undefined => {
  if (state.hover?.type === 'sector') return state.hover.name
  return activeEntity(portfolio, state)?.sector
}

export const resolveFocus = (
  portfolio: Portfolio,
  state: FocusState,
): Focus => {
  const entity = activeEntity(portfolio, state)
  const entitySector = findSector(portfolio, entity?.sector)
  if (entity && entitySector) {
    return { kind: 'entity', entity, sector: entitySector }
  }
  const hoveredName =
    state.hover?.type === 'sector' ? state.hover.name : undefined
  const sector = findSector(portfolio, hoveredName ?? state.drilled)
  if (sector) return { kind: 'sector', sector }
  return { kind: 'all' }
}

/** Tickers, 30 Sep value and colour key shared by every focus kind. */
export const focusTickers = (portfolio: Portfolio, focus: Focus): string[] => {
  switch (focus.kind) {
    case 'entity':
      return focus.entity.tickers
    case 'sector':
      return focus.sector.tickers
    case 'all':
      return portfolio.holdings.map((h) => h.ticker)
  }
}

export const focusValue = (portfolio: Portfolio, focus: Focus): number => {
  switch (focus.kind) {
    case 'entity':
      return focus.entity.valueUsd
    case 'sector':
      return focus.sector.valueUsd
    case 'all':
      return portfolio.totalValueUsd
  }
}
