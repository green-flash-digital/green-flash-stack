import { useEffect, useState } from "react";

import type { QueryDescriptor, QueryState } from "./data.model.ts";

/**
 * Loads a descriptor and tracks its state. Business-blind: it knows keys
 * and promises, never what a greeting is. Swap the inside for a real cache
 * (TanStack Query, SWR) without touching a single feature.
 */
export function useGet<T>(descriptor: QueryDescriptor<T>): QueryState<T> {
  const [state, setState] = useState<QueryState<T>>({ status: "loading" });
  const cacheKey = JSON.stringify(descriptor.key);

  useEffect(() => {
    let current = true;
    setState({ status: "loading" });
    descriptor.load().then(
      (data) => current && setState({ status: "success", data }),
      (error: unknown) =>
        current &&
        setState({
          status: "error",
          error: error instanceof Error ? error : new Error(String(error))
        })
    );
    return () => {
      current = false;
    };
    // The key identifies the request; the descriptor object is new every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  return state;
}
