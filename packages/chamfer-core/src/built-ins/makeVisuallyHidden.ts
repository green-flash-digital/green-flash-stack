import { defineTemplate } from "./types.js";

const VISUALLY_HIDDEN = `
  clip-path: inset(100%);
  clip: rect(1px, 1px, 1px, 1px);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

function makeVisuallyHiddenUtil<T>(_tokens: T) {
  return {
    /**
     * Hides an element visually while keeping it available to screen readers.
     *
     * With `focusable: true`, the element becomes visible again while it (or
     * anything inside it) has focus, e.g. a "Skip to content" link.
     */
    makeVisuallyHidden(options?: { focusable?: boolean }): string {
      if (!options?.focusable) return VISUALLY_HIDDEN;
      return `
        &:not(:focus):not(:focus-within) {
          ${VISUALLY_HIDDEN}
        }
      `;
    }
  };
}

export const visuallyHiddenTemplate = defineTemplate({
  name: "makeVisuallyHidden",
  namespace: "visuallyHidden",
  description:
    "Hides content visually while keeping it accessible to screen readers, optionally revealing it on focus.",
  tokens(_config) {
    return {};
  },
  cssProperties(_config) {
    return [];
  },
  util: makeVisuallyHiddenUtil
});
