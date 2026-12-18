import { defineConfig } from "@boundary-driven/core";

/**
 * Read by `boundary-driven check`. The defaults already keep React out of
 * domain/ and shared/ and the router inside routes/. Add a rule here for
 * every vendor that only one layer should touch, e.g.
 *
 *   packages: [{ match: /^@tanstack\//, only: ["platform"], why: "the cache is a vendor, wrapped once in platform/data" }]
 */
export default defineConfig({
  dataEngine: "data",
  wireTypes: false
});
