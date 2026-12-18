export { checkArchitecture, formatResult, importsOf } from "./check.js";
export type { CheckResult, Rule, Violation } from "./check.js";
export {
  ALLOWED,
  CONFIG_FILES,
  DEFAULT_PACKAGES,
  LAYERS,
  UNIT_LAYERS,
  defineConfig,
  loadConfig,
  resolveConfig
} from "./config.js";
export type { AliasRule, Config, Layer, PackageRule, ResolvedConfig } from "./config.js";
