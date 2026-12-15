import { defineUtil, type TokenMap } from "../define.js";

const VISUALLY_HIDDEN = `
  clip-path: inset(100%);
  clip: rect(1px, 1px, 1px, 1px);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

export type MakeVisuallyHidden<_T extends TokenMap = TokenMap> = (options?: {
  focusable?: boolean;
}) => string;

/**
 * Hides an element visually while keeping it available to screen readers.
 * With `focusable: true` it shows again while it (or anything inside it) has
 * focus, e.g. a "Skip to content" link.
 */
export const visuallyHidden = defineUtil({
  name: "visuallyHidden",
  toVars: () => ({}),
  toUtil: () => (options?: { focusable?: boolean }) =>
    options?.focusable
      ? `
      &:not(:focus):not(:focus-within) {
        ${VISUALLY_HIDDEN}
      }
    `
      : VISUALLY_HIDDEN
});
