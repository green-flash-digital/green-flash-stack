import { ErrorResponseSchema as HttpErrorResponseSchema } from "@green-flash/http-errors";
import { z } from "@hono/zod-openapi";

/**
 * The error shape comes from @green-flash/http-errors, the same package
 * that produces it, so the spec can't describe a different error than the
 * API sends. Registered by id so the spec shows it as one named component.
 */
export const ErrorResponseSchema = HttpErrorResponseSchema.meta({ id: "ErrorResponse" });

/** A JSON response entry for `createRoute({ responses })`. */
export const json = <T extends z.ZodType>(schema: T, description: string) => ({
  content: { "application/json": { schema } },
  description
});

/** A JSON request body entry for `createRoute({ request })`. */
export const jsonBody = <T extends z.ZodType>(schema: T) => ({
  content: { "application/json": { schema } },
  required: true
});

/** The error responses any route with params or a body can return. */
export const errorResponses = {
  400: json(ErrorResponseSchema, "Invalid request"),
  404: json(ErrorResponseSchema, "Not found")
};

/** The error responses of a route that needs a signed-in user. */
export const signedInErrorResponses = {
  ...errorResponses,
  401: json(ErrorResponseSchema, "Not signed in")
};

/** Every list comes back in the same envelope. */
export function listEnvelope<T extends z.ZodType>(item: T, name: string) {
  return z.object({ results: z.array(item), total_count: z.number().int() }).openapi(name);
}

export const envelope = <T>(results: T[]) => ({ results, total_count: results.length });
