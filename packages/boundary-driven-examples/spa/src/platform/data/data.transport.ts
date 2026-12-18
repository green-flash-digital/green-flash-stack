import { ApiClient, type ApiClientArgs } from "@green-flash/fetchify";
import type { ErrorResponse } from "@green-flash/http-errors";
import { z } from "zod";

import type { HttpMethod, RequestParams } from "./data.types.ts";

/** Thrown for any failed request. `response` is the API's ErrorResponse. */
export class ApiRequestError extends Error {
  readonly response: ErrorResponse;

  constructor(response: ErrorResponse) {
    super(response.message);
    this.name = "ApiRequestError";
    this.response = response;
  }

  /** Per-field messages when the API rejected the input, keyed by wire field name. */
  get fieldErrors(): Record<string, string[]> | undefined {
    return this.response.error_type === "validation" ? this.response.fieldErrors : undefined;
  }
}

const anyRecord = z.record(z.string(), z.unknown());

/**
 * Fills `{issue_id}` style segments. Values are encoded, and a missing
 * value is a bug in the caller, so it throws.
 */
export function interpolatePath(template: string, path: RequestParams["path"] = {}) {
  return template.replace(/\{([^}]+)\}/g, (_, name: string) => {
    const value = path[name];
    if (value === undefined) throw new Error(`Missing path param "${name}" for ${template}`);
    return encodeURIComponent(String(value));
  });
}

/**
 * The only code that talks HTTP. It's fetchify's ApiClient, so retries,
 * timeouts, error parsing and (on a server) cookie forwarding come from there.
 * Validation already happened at the type level, so bodies and queries pass
 * through an open schema.
 */
export class HttpTransport extends ApiClient {
  readonly #request: Request | undefined;

  constructor(args: ApiClientArgs & { request?: Request }) {
    super(args);
    this.#request = args.request;
  }

  async send<T>(
    method: HttpMethod,
    template: string,
    params: RequestParams = {},
    body?: unknown
  ): Promise<T> {
    const path = interpolatePath(template, params.path);
    const query: [typeof anyRecord, Record<string, unknown> | undefined] = [
      anyRecord,
      params.query
    ];
    const result =
      method === "get"
        ? await this.get<T>({ path, query, request: this.#request })
        : await this.mutate<T>({
            method: method.toUpperCase() as "POST" | "PUT" | "PATCH" | "DELETE",
            path,
            query,
            body: body === undefined ? undefined : [z.unknown(), body],
            request: this.#request
          });

    if (!result.success) throw new ApiRequestError(result.error);
    return result.data;
  }
}
