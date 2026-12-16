/**
 * `@chamfer-css/core/studio`: what Chamfer Studio needs in the browser to
 * build live previews and check them. Not for apps; they import
 * `@chamfer-css/core`. Browser-safe: no Node dependencies.
 */
export {
  FONT_FALLBACKS,
  FONT_WEIGHTS,
  letterSpacingEm,
  THEMEABLE_KEYS,
  TokensFileSchema,
  vibePresets
} from "./schemas/schema.tokens-file.js";
export type {
  ChamferTokensFileInput,
  FontWeightName,
  VibeName
} from "./schemas/schema.tokens-file.js";
export { deepMerge, EXCLUSIVE_KEYS } from "./build/themes.js";
export type { Diagnostic } from "./build/types.js";
export { compile } from "./build/build.2.compile.js";
export { BUILT_INS, cssVarName } from "./runtime/index.js";
export {
  FOCUS_RING_MIN_CONTRAST,
  FOCUS_RING_MIN_WIDTH
} from "./runtime/built-ins/makeFocusRing.js";
export {
  bestTextColor,
  contrastRatio,
  gradeContrast,
  isLargeText,
  toHex
} from "./color/contrast.js";
export type { ContrastGrade } from "./color/contrast.js";
