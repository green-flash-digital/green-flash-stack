import type { Query } from "./data.endpoints.ts";
import type { DataContext } from "./DataProvider.tsx";

/**
 * Starts a query without React: from a route before it renders, or from a
 * server loader. Components that read the same query find it in the cache.
 */
export function prefetch<T>({ queryClient, transport }: DataContext, query: Query<T>) {
  return queryClient.prefetchQuery({
    queryKey: query.key,
    queryFn: () => query.fetch(transport)
  });
}
