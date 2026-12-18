import type { HttpTransport } from "./data.transport.ts";
import type {
  MutationMethod,
  Operation,
  ParamsArgs,
  PathsWith,
  RequestBody,
  RequestParams,
  ResponseBody
} from "./data.types.ts";

/**
 * A request described as plain data. It's what `useGet` and `prefetch`
 * take, and it works the same with or without React.
 */
export type Query<T> = {
  /** `["GET", template, params]`. Invalidate a template with `["GET", template]`. */
  readonly key: readonly ["GET", string, RequestParams];
  readonly fetch: (transport: HttpTransport) => Promise<T>;
};

export type Mutation<Input, Output> = {
  readonly method: MutationMethod;
  readonly path: string;
  readonly run: (transport: HttpTransport, input: Input) => Promise<Output>;
  /** GET templates whose cached data this mutation makes stale. */
  readonly invalidates: readonly string[];
};

/**
 * Every endpoint template that has a normalizer. Registering one twice is a
 * bug: two normalizers for one endpoint would put two shapes under one key.
 */
const registered = new Set<string>();

/**
 * Binds the engine to a backend's `paths` type. Call it once per domain
 * unit with that unit's normalizers:
 *
 *   const api = createEndpoints<paths>()({
 *     "/issues/{issue_id}": toIssue
 *   });
 *   export const issueQuery = (id: string) =>
 *     api.get("/issues/{issue_id}", { path: { issue_id: id } });
 *
 * Only endpoints with a normalizer can be fetched, so the cache always holds
 * the app's model, never the wire format.
 */
export function createEndpoints<P>() {
  return function define<
    N extends {
      [K in PathsWith<P, "get">]?: (raw: ResponseBody<Operation<P, K, "get">>) => unknown;
    }
  >(normalizers: N) {
    for (const path of Object.keys(normalizers)) {
      if (registered.has(path)) {
        throw new Error(`"${path}" already has a normalizer. Each endpoint gets exactly one.`);
      }
      registered.add(path);
    }

    return {
      get<K extends keyof N & PathsWith<P, "get">>(
        path: K,
        ...[params]: ParamsArgs<Operation<P, K, "get">>
      ): Query<ReturnType<NonNullable<N[K]>>> {
        const requestParams = (params ?? {}) as RequestParams;
        const normalize = normalizers[path] as (raw: unknown) => ReturnType<NonNullable<N[K]>>;
        return {
          key: ["GET", path, requestParams],
          fetch: async (transport) => normalize(await transport.send("get", path, requestParams))
        };
      },

      mutation<
        M extends MutationMethod,
        K extends PathsWith<P, M>,
        Input,
        Output = ResponseBody<Operation<P, K, M>>
      >(config: {
        method: M;
        path: K;
        /** Domain input → the wire request. */
        toRequest: (input: Input) => ParamsArgs<Operation<P, K, M>>[0] & {
          body?: RequestBody<Operation<P, K, M>>;
        };
        normalize?: (raw: ResponseBody<Operation<P, K, M>>) => Output;
        /** Defaults to the same template, when it has a GET. */
        invalidates?: PathsWith<P, "get">[];
      }): Mutation<Input, Output> {
        const invalidates =
          config.invalidates ?? (registered.has(config.path) ? [config.path] : []);
        return {
          method: config.method,
          path: config.path,
          invalidates,
          run: async (transport, input) => {
            const { body, ...params } = (config.toRequest(input) ?? {}) as RequestParams & {
              body?: unknown;
            };
            const raw = await transport.send(config.method, config.path, params, body);
            return (config.normalize ? config.normalize(raw as never) : raw) as Output;
          }
        };
      }
    };
  };
}
