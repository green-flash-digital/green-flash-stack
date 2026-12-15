import { z } from "zod";

/**
 * Named scales: `{ "radius": { "sm": "4px", "md": "8px" } }`.
 *
 * Their VALUES live here, so Studio can edit them. The utils that use them
 * live in the project's `.chamfer/theme.ts` (`vars.radius`). Each scale
 * becomes a token namespace and CSS variables: `--<prefix>-radius-sm`.
 */
export const ScaleSchema = z.record(
  z.string(),
  z.union([z.string(), z.number()], { error: "Scale values must be strings or numbers" })
);
export type ChamferScale = z.infer<typeof ScaleSchema>;

export const ScalesSchema = z
  .record(z.string(), ScaleSchema)
  .default({})
  .describe("Named scales whose values Studio edits; utils for them live in theme.ts");
export type ChamferConfigScales = z.infer<typeof ScalesSchema>;
