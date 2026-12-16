import { type CSSVars, type CreateMake, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

const VISUALLY_HIDDEN = `
  clip-path: inset(100%);
  clip: rect(1px, 1px, 1px, 1px);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

export type MakeVisuallyHidden = (options?: { focusable?: boolean }) => string;

/**
 * Hides an element visually while keeping it available to screen readers.
 * With `focusable: true` it shows again while it (or anything inside it) has
 * focus, e.g. a "Skip to content" link.
 */
export const createMakeVisuallyHidden: CreateMake<MakeVisuallyHidden> = () => (options) =>
  options?.focusable
    ? `
      &:not(:focus):not(:focus-within) {
        ${VISUALLY_HIDDEN}
      }
    `
    : VISUALLY_HIDDEN;

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/**
 * Hides an element visually while keeping it available to screen readers.
 * With `focusable: true` it shows again while it (or anything inside it) has
 * focus, e.g. a "Skip to content" link.
 */
export const visuallyHidden: UtilDefinition<CSSVars, MakeVisuallyHidden> = {
  name: "visuallyHidden",
  toVars: () => ({}),
  toUtil: createMakeVisuallyHidden
};
