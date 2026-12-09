import { queryOptions } from '@tanstack/react-query'

import { buildPortfolio, loadHoldings } from '@buffett/data'

export const portfolioKeys = {
  all: ['portfolio'] as const,
  holdings: (period: string) =>
    [...portfolioKeys.all, 'holdings', period] as const,
}

/** The Q3 2026 13F, validated and aggregated. Static, so it never goes stale. */
export const portfolioQueryOptions = () =>
  queryOptions({
    queryKey: portfolioKeys.holdings('2026-q3'),
    queryFn: async () => buildPortfolio(await loadHoldings()),
    staleTime: Infinity,
  })
