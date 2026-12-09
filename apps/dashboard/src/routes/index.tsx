import { createFileRoute } from '@tanstack/react-router'

import {
  PortfolioPage,
  portfolioQueryOptions,
  portfolioSearch,
} from '@/features/portfolio'

// Route files stay thin: validate the URL, prefetch the data, render the page.
export const Route = createFileRoute('/')({
  validateSearch: portfolioSearch,
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(portfolioQueryOptions()),
  component: PortfolioPage,
})
