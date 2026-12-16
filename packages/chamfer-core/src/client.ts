/**
 * Browser-safe entry for `@chamfer-css/core` (the `browser` export condition):
 * the build's pure parts and the tokens.json schema, for Studio's live
 * previews, with no Node dependencies (fs, esbuild, oxfmt, ...). Utils
 * themselves are `@chamfer-css/core/runtime`.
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
  ChamferColorVibe,
  ChamferTokensFile,
  ChamferTokensFileInput,
  FontFallback,
  FontWeightName,
  VibeName
} from "./schemas/schema.tokens-file.js";
export { DEFAULT_THEME, deepMerge, EXCLUSIVE_KEYS } from "./build/themes.js";
export type { CompileResult, CompiledFile, Diagnostic } from "./build/types.js";
export { formatDiagnostic } from "./build/build.3.report.js";
export { compile, helpersFor, resolveBuiltInVars } from "./build/build.2.compile.js";
export type { BuildGlobals, EvaluateUtils, LoadedUtil } from "./build/build.1.load.js";
