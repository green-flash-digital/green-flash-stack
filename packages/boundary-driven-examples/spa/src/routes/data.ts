import { createDataContext } from "#platform/data";

/**
 * One cache and one transport for the page's lifetime. `/api` is proxied
 * to the backend by Vite in development (see vite.config.ts).
 */
export const data = createDataContext({ baseURL: "/api" });
