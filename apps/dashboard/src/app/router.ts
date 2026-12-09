import { createRouter } from '@tanstack/react-router'

import { queryClient } from '@/common/lib/queryClient'
import { env } from '@/config/env'
import { routeTree } from '@/routeTree.gen'

export const router = createRouter({
  routeTree,
  context: { queryClient },
  // GitHub Pages serves the app from /<repo>/; BASE_URL comes from Vite `base`.
  basepath: env.BASE_URL,
  defaultPreload: 'intent',
  // Let TanStack Query own caching; the router only triggers loaders.
  defaultPreloadStaleTime: 0,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
