/**
 * Type helpers that read an openapi-typescript `paths` type. They turn
 * "GET /issues/{issue_id}" into its params, request body and response body,
 * so a wrong path, a missing param or a misspelled field is a compile error.
 */

export type HttpMethod = "get" | "post" | "put" | "patch" | "delete";
export type MutationMethod = Exclude<HttpMethod, "get">;

/** The operation object for a path and method, or never if there isn't one. */
export type Operation<P, K extends keyof P, M extends HttpMethod> = NonNullable<
  P[K][M & keyof P[K]]
>;

/** Every path in `P` that supports method `M`. */
export type PathsWith<P, M extends HttpMethod> = {
  [K in keyof P]: [Operation<P, K, M>] extends [never] ? never : K;
}[keyof P] &
  string;

type DropNever<T> = {
  [K in keyof T as K extends "path" | "query"
    ? [NonNullable<T[K]>] extends [never]
      ? never
      : K
    : never]: T[K];
};

/** An object with no keys. */
export type NoParams = Record<never, never>;

/** `{ path, query }` for an operation, keeping only the parts it has. */
export type Params<O> = O extends { parameters: infer X } ? DropNever<X> : NoParams;

/** The JSON body of the operation's 200 or 201 response. */
export type ResponseBody<O> = O extends { responses: infer R }
  ? {
      [S in keyof R]: S extends 200 | 201
        ? R[S] extends { content: { "application/json": infer B } }
          ? B
          : never
        : never;
    }[keyof R]
  : never;

/** The JSON request body of the operation. */
export type RequestBody<O> = O extends {
  requestBody?: { content: { "application/json": infer B } };
}
  ? B
  : never;

/** Params are optional when every part of them is. */
export type ParamsArgs<O> = NoParams extends Params<O> ? [params?: Params<O>] : [params: Params<O>];

/** What every request is reduced to before it's sent. */
export type RequestParams = {
  path?: Record<string, string | number>;
  query?: Record<string, unknown>;
};
