import { useMutation, type UseMutationResult } from "@tanstack/react-query";

import type { Mutation } from "./data.endpoints.ts";
import type { ApiRequestError } from "./data.transport.ts";
import { useDataContext } from "./DataProvider.tsx";

/**
 * Runs a mutation, then marks every GET template it declares as stale, so
 * each screen showing that data refetches it.
 */
export function useMutate<Input, Output>(
  mutation: Mutation<Input, Output>
): UseMutationResult<Output, ApiRequestError, Input> {
  const { transport, queryClient } = useDataContext();
  return useMutation<Output, ApiRequestError, Input>({
    mutationFn: (input) => mutation.run(transport, input),
    onSuccess: () =>
      Promise.all(
        mutation.invalidates.map((path) =>
          queryClient.invalidateQueries({ queryKey: ["GET", path] })
        )
      )
  });
}
