import { bestTextColor } from "./contrast.js";

/** Black or white text, whichever contrasts more with `color` (WCAG contrast, not a luminance cutoff). */
export function getAccessibleTextColor(color: string): "white" | "black" {
  return bestTextColor(color)?.color ?? "black";
}
