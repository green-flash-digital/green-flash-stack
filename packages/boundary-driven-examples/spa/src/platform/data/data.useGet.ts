import { useQuery, type UseQueryResult } from "@tanstack/react-query";

import type { Query } from "./data.endpoints.ts";
import type { ApiRequestError } from "./data.transport.ts";
import { useDataContext } from "./DataProvider.tsx";

export type UseGetOptions<T, S> = {
  /** Derive what this call site needs. Not part of the cache key. */
  select?: (data: T) => S;
  /** Wait until this is true, e.g. until an id is known. Defaults to true. */
  shouldLoad?: boolean;
};

/**
 * Reads a query. Every call site with the same query shares one cache entry,
 * whatever it selects.
 */
export function useGet<T, S = T>(
  query: Query<T>,
  { select, shouldLoad = true }: UseGetOptions<T, S> = {}
): UseQueryResult<S, ApiRequestError> {
  const { transport } = useDataContext();
  return useQuery<T, ApiRequestError, S>({
    queryKey: query.key,
    queryFn: () => query.fetch(transport),
    select,
    enabled: shouldLoad
  });
}
