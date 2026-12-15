/**
 * Browser-safe entry for `@chamfer-css/core` (the `browser` export condition):
 * the build's pure parts, for Studio previews, with no Node dependencies (fs,
 * esbuild, oxfmt, ...). Utils themselves are `@chamfer-css/core/runtime`.
 */
export type { CompileResult, CompiledFile, Diagnostic } from "./build/types.js";
export { formatDiagnostic } from "./build/build.3.report.js";
export { compile, helpersFor, resolveBuiltInVars } from "./build/build.2.compile.js";
export type { BuildGlobals, EvaluateUtils, LoadedUtil } from "./build/build.1.load.js";
