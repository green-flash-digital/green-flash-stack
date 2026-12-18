import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** The front-end layers, top to bottom. Imports only flow down. */
export const LAYERS = ["routes", "features", "domain", "platform", "ui", "shared"] as const;
export type Layer = (typeof LAYERS)[number];

/** Every layer but `routes/` is made of units. `routes/` is one big unit. */
export const UNIT_LAYERS: readonly Layer[] = ["features", "domain", "platform", "ui", "shared"];

/** Which layers each layer may import with a `#` specifier. */
export const ALLOWED: Readonly<Record<Layer, readonly Layer[]>> = {
  routes: ["features", "domain", "platform", "ui", "shared"],
  features: ["features", "domain", "platform", "ui", "shared"],
  domain: ["domain", "platform", "shared"],
  platform: ["platform", "ui", "shared"],
  ui: ["ui", "shared"],
  shared: ["shared"]
};

/** A bare package only some layers may import. */
export type PackageRule = {
  /** Matched against the import specifier, e.g. `/^react-router(\/|$)/`. */
  match: RegExp;
  /** The layers allowed to import it. An empty list means none. */
  only: Layer[];
  /** Printed with the violation. */
  why: string;
};

/** A `#` import that isn't a unit, such as `#tokens` or `#content/`. */
export type AliasRule = {
  /** Matched against the start of the specifier. */
  prefix: string;
  only: Layer[];
  why: string;
};

export type Config = {
  /** The app's source folder, relative to the config file. Default `src`. */
  src?: string;
  /**
   * The `platform/` unit that `domain/` may import. Default `data`. Every
   * other `platform/` unit is off limits to the domain.
   */
  dataEngine?: string;
  /**
   * The `domain/` unit that holds the wire types, which features may never
   * import. Default `api-client`. Set to `false` if the app has none.
   */
  wireTypes?: string | false;
  /** Packages only some layers may import, added to the defaults. */
  packages?: PackageRule[];
  /** `#` imports that aren't units. */
  aliases?: AliasRule[];
};

export type ResolvedConfig = {
  root: string;
  src: string;
  dataEngine: string;
  wireTypes: string | false;
  packages: PackageRule[];
  aliases: AliasRule[];
};

/** React stays out of the plain-TypeScript layers; the router stays in `routes/`. */
export const DEFAULT_PACKAGES: readonly PackageRule[] = [
  {
    match: /^react(-dom)?(\/|$)/,
    only: ["routes", "features", "platform", "ui"],
    why: "domain/ and shared/ are plain TypeScript"
  },
  {
    match: /^react-router(-dom)?(\/|$)/,
    only: ["routes"],
    why: "only routes/ knows the router"
  }
];

/** Types the config file. Returns it unchanged. */
export function defineConfig(config: Config): Config {
  return config;
}

export function resolveConfig(root: string, config: Config = {}): ResolvedConfig {
  return {
    root,
    src: join(root, config.src ?? "src"),
    dataEngine: config.dataEngine ?? "data",
    wireTypes: config.wireTypes ?? "api-client",
    packages: [...DEFAULT_PACKAGES, ...(config.packages ?? [])],
    aliases: config.aliases ?? []
  };
}

export const CONFIG_FILES = [
  "boundary-driven.config.ts",
  "boundary-driven.config.js",
  "boundary-driven.config.mjs"
] as const;

/**
 * Reads `boundary-driven.config.ts` (or `.js`/`.mjs`) from `root`, falling
 * back to the defaults when there is none. A `.ts` config relies on Node's
 * type stripping.
 */
export async function loadConfig(root: string): Promise<ResolvedConfig> {
  const file = CONFIG_FILES.map((name) => join(root, name)).find((path) => existsSync(path));
  if (!file) return resolveConfig(root);
  const mod = (await import(pathToFileURL(file).href)) as { default?: Config };
  return resolveConfig(root, mod.default ?? {});
}
