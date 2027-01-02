import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import { Header } from '../components/layout/Header'
// Shared with every route's loader, e.g. context.queryClient.ensureQueryData(...)
interface RouterContext {
  queryClient: QueryClient
}

// Root route for the whole app. It only renders an <Outlet /> that swaps in the
// matched child route; RouterContext is made available to every route's loader.
export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <>
      <Header />
      <Outlet />
    </>
  ),
})
