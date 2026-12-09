import type { GicsSector } from '@buffett/data'

interface SectorStyle {
  /** URL-safe id used in `?sector=`. */
  id: string
  shortLabel: string
  color: string
}

/** GICS sector colours from the approved design (white text passes on all). */
export const sectorStyles: Record<GicsSector, SectorStyle> = {
  Financials: { id: 'financials', shortLabel: 'Financials', color: '#0E6F62' },
  'Information Technology': {
    id: 'information-technology',
    shortLabel: 'Info Tech',
    color: '#2B5C8F',
  },
  'Consumer Staples': {
    id: 'consumer-staples',
    shortLabel: 'Staples',
    color: '#9A6512',
  },
  'Communication Services': {
    id: 'communication-services',
    shortLabel: 'Comm.',
    color: '#6A4C9C',
  },
  Energy: { id: 'energy', shortLabel: 'Energy', color: '#93432A' },
  Industrials: {
    id: 'industrials',
    shortLabel: 'Industrials',
    color: '#4F5D6B',
  },
  'Health Care': { id: 'health-care', shortLabel: 'Health', color: '#A23B62' },
  'Consumer Discretionary': {
    id: 'consumer-discretionary',
    shortLabel: 'Disc.',
    color: '#56661F',
  },
  Materials: { id: 'materials', shortLabel: 'Mat.', color: '#7A5A3A' },
}

export const sectorBySlug = (slug: string | undefined) =>
  (Object.keys(sectorStyles) as GicsSector[]).find(
    (name) => sectorStyles[name].id === slug,
  )

/** Up/down colours: blue and orange, never red and green. */
export const trend = {
  upText: '#1F5FAD',
  downText: '#9A3F12',
  upBar: '#2F66AE',
  downBar: '#C0622E',
  upOnDark: '#9DBEEA',
  downOnDark: '#F0A47A',
} as const

export const neutralSlices = ['#D3D7DE', '#E6E8EC'] as const

export const trendText = (change: number) =>
  change >= 0 ? trend.upText : trend.downText
