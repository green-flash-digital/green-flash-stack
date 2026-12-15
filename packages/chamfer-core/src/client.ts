/**
 * Browser-safe entry for `@chamfer-css/core` (the `browser` export condition).
 * Exports what a `.chamfer/config.ts` needs, plus the pure compiler, with no
 * Node dependencies (fs, esbuild, oxfmt, ...).
 */
export { defineTokens } from "./defineTokens.js";
export type { ChamferConfigInput, ChamferDefinition } from "./defineTokens.js";
export { defineTemplate } from "./built-ins/types.js";
export type { TokenTemplate } from "./built-ins/types.js";
export type { TemplateInput } from "./built-ins/types.js";
export { compileTokens } from "./build-legacy/compile.js";
export type { CompileResult, CompiledFile, Diagnostic } from "./build/types.js";
export { formatDiagnostic } from "./build/build.3.report.js";

// The build's pure parts (Studio previews). Utils themselves are
// `@chamfer-css/core/util`.
export { compile, helpersFor, resolveBuiltInVars } from "./build/build.2.compile.js";
export type { BuildGlobals, EvaluateUtils, LoadedUtil } from "./build/build.1.load.js";
