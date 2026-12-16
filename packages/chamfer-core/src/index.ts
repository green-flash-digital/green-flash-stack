/**
 * `@chamfer-css/core`: everything an app and its util files import.
 *
 * - `defineUtil` and its types, for your own utils in `.chamfer/utils/`.
 * - The `Make*` types, for typing your own helpers around the built-ins.
 * - `createMake*`, which the generated `_generated/make*.ts` files call.
 *   You won't call these yourself: import `makeSpace` and friends from
 *   your `_generated/index.js`.
 *
 * Safe anywhere and tree-shakable: nothing here builds anything (no zod,
 * no chroma), so an app bundles only the utils it imports.
 */
export { defineUtil } from "./runtime/define.js";
export type {
  Config,
  CSSVars,
  TokenMap,
  Util,
  UtilDefinition,
  UtilHelpers,
  UtilProblem
} from "./runtime/define.js";
export * from "./runtime/create.js";
