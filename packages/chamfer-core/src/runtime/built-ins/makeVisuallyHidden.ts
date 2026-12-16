import { createMakeVisuallyHidden } from "../create.js";
import { defineUtil, type CSSVars } from "../define.js";

/**
 * Hides an element visually while keeping it available to screen readers.
 * With `focusable: true` it shows again while it (or anything inside it) has
 * focus, e.g. a "Skip to content" link.
 */
export const visuallyHidden = defineUtil({
  name: "visuallyHidden",
  toVars: (): CSSVars => ({}),
  toUtil: createMakeVisuallyHidden
});
