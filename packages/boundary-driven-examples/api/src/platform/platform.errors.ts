import { HTTPError, serializeError } from "@green-flash/http-errors";
import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";

export function findOr404<T>(item: T | undefined, what: string): T {
  if (!item) throw HTTPError.notFound(`${what} not found.`);
  return item;
}

/**
 * Every failure leaves the API as an `ErrorResponse`, including ones nobody
 * threw on purpose. Hono's own exceptions (like a malformed JSON body) keep
 * their status instead of becoming a 500.
 */
export const handleError: ErrorHandler = (err, c) => {
  const error =
    err instanceof HTTPException
      ? err.status === 400
        ? HTTPError.badRequest(err.message)
        : HTTPError.unknown(err.message, err.status)
      : err;
  const body = serializeError(error);
  return c.json(body, body.status as 400);
};
