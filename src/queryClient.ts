import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api/client.ts'

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Pokédex data practically never changes during a session.
        staleTime: Infinity,
        gcTime: 30 * 60 * 1000,
        // The default pauses requests while offline, which would stop the
        // service worker from answering them out of its cache.
        networkMode: 'always',
        retry: (failures, error) =>
          failures < 2 && !(error instanceof ApiError && error.status === 404),
      },
    },
  })
}
