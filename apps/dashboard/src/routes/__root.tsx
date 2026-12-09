import type { QueryClient } from '@tanstack/react-query'
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'

interface RouterContext {
  queryClient: QueryClient
}

const NotFound = () => (
  <main className="mx-auto max-w-3xl p-6">
    <h1 className="text-2xl font-semibold">Page not found</h1>
  </main>
)

export const Route = createRootRouteWithContext<RouterContext>()({
  component: Outlet,
  notFoundComponent: NotFound,
})
