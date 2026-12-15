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
export { compileTokens } from "./build/build.2.compile.js";
export type { CompileResult, CompiledFile, Diagnostic } from "./build/build.2.compile.js";
export { formatDiagnostic } from "./build/build.3.report.js";
