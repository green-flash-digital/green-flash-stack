import type { Config } from "../define.js";

/**
 * How a contrast problem is reported (base.contrastCheck says how strictly):
 * the level to give it, and what to add to its message. `undefined` when
 * contrast isn't checked at all.
 */
export function contrastProblem(
  config: Config
): { level: "error" | "warning"; hint: string } | undefined {
  const { contrastCheck } = config.base;
  if (contrastCheck === "off") return undefined;
  return contrastCheck === "error"
    ? { level: "error", hint: ' Fix the color, or set base.contrastCheck to "warn".' }
    : { level: "warning", hint: "" };
}
