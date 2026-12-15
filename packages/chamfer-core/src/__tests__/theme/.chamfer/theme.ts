/**
 * Test fixture: a project's .chamfer/theme.ts, built by `yarn test` with the
 * real `chamfer build` code path, then typechecked by ../theme.test.ts.
 * The only TypeScript a project writes.
 *   tokens.json       values (Studio edits it)
 *   this file         utils (code)
 */
import { createTheme } from "@chamfer-css/core/theme";

import tokens from "./_generated/tokens.js";
import { focusRing } from "./utils/makeFocusRing.js";

export const theme = createTheme(tokens) // built-ins: makeColor, makeSpace, makeFontVariant, … (see src/theme/built-ins)
  // A util for a scale whose values live in tokens.json (`scales.radius`)
  .use({
    utils: ({ vars }) => ({ makeRadius: vars.radius })
  })
  // A util that ADDS tokens. `scales.elevation` in tokens.json would replace these.
  .use({
    tokens: {
      elevation: { low: "0 1px 2px rgb(0 0 0 / 0.1)", high: "0 8px 24px rgb(0 0 0 / 0.16)" }
    },
    utils: ({ vars }) => ({ makeElevation: vars.elevation })
  })
  // A shareable util (could come from a package), typed by THIS theme's tokens
  .use(focusRing())
  // A util with no tokens at all
  .use({
    utils: () => ({
      makeTruncate: (lines = 1) =>
        lines === 1
          ? "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
          : `display: -webkit-box; -webkit-line-clamp: ${lines}; -webkit-box-orient: vertical; overflow: hidden;`
    })
  });

export const {
  makeColor,
  makeLightDark,
  makeSemanticColor,
  makeSize,
  makeFontFamily,
  makeFontWeight,
  makeFontVariant,
  makeRem,
  makePx,
  makeReset,
  makeVisuallyHidden,
  makeSpace,
  makeResponsive,
  makeCustom,
  makeRadius,
  makeElevation,
  makeFocusRing,
  makeTruncate
} = theme.utils;
