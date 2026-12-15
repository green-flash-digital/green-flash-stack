import type { Extension, None, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";

const VISUALLY_HIDDEN = `
  clip-path: inset(100%);
  clip: rect(1px, 1px, 1px, 1px);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

/**
 * Hides an element visually while keeping it available to screen readers.
 * With `focusable: true` it shows again while it (or anything inside it) has
 * focus, e.g. a "Skip to content" link.
 */
export const visuallyHidden = defineBuiltIn({
  util: <T extends Tokens>(): Extension<
    T,
    None,
    { makeVisuallyHidden: (options?: { focusable?: boolean }) => string }
  > => ({
    utils: () => ({
      makeVisuallyHidden: (options) =>
        options?.focusable
          ? `
        &:not(:focus):not(:focus-within) {
          ${VISUALLY_HIDDEN}
        }
      `
          : VISUALLY_HIDDEN
    })
  })
});
