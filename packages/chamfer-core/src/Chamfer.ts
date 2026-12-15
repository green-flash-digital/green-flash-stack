import { existsSync } from "node:fs";
import path from "node:path";

import { input } from "@inquirer/prompts";
import { watch } from "chokidar";
import type { IsoScribeLogLevel } from "isoscribe";
import { Isoscribe, printAsBullets } from "isoscribe";

import { compileTokens } from "./build-legacy/compile.js";
import { loadChamferDefinition } from "./build-legacy/load.js";
import { findChamferDir, isLegacyProject, load } from "./build/build.1.load.js";
import { compile } from "./build/build.2.compile.js";
import { reportDiagnostics } from "./build/build.3.report.js";
import { writeCompiledFiles } from "./build/build.4.write.js";
import { defineTemplate } from "./built-ins/types.js";
import type { ChamferDefinition } from "./defineTokens.js";
import { writeProject } from "./scaffold.js";
import { type ChamferConfig } from "./schemas/schema.js";

export { defineTokens } from "./defineTokens.js";
export type { ChamferConfigInput, ChamferDefinition } from "./defineTokens.js";
export { TokensFileSchema } from "./schemas/schema.tokens-file.js";
export type { ChamferTokensFile, ChamferTokensFileInput } from "./schemas/schema.tokens-file.js";
// Scaffolding (chamfer init, chamfer add util)
export {
  addUtil,
  tokensFileContents,
  toUtilKey,
  utilFileContents,
  writeProject
} from "./scaffold.js";
// The build (tokens.json + .chamfer/utils/)
export { findChamferDir, findUtilFiles, isLegacyProject, load } from "./build/build.1.load.js";
export type { BuildGlobals, EvaluateUtils, Loaded, LoadedUtil } from "./build/build.1.load.js";
export { compile, helpersFor, resolveBuiltInVars } from "./build/build.2.compile.js";
export type { CompileResult, CompiledFile, Diagnostic } from "./build/types.js";
// The legacy build (template API v1)
export { loadChamferDefinition } from "./build-legacy/load.js";
export type { LoadedChamferDefinition } from "./build-legacy/load.js";
export { compileTokens } from "./build-legacy/compile.js";
export { formatDiagnostic, reportDiagnostics } from "./build/build.3.report.js";
export { writeCompiledFiles } from "./build/build.4.write.js";
import type { TemplateInput, TokenTemplate } from "./built-ins/types.js";

export type { TemplateInput, TokenTemplate };
export { defineTemplate };

export type TokensConfigDirectories = {
  generated: string;
  versions: string;
};

export type TokensConfigMeta = {
  /** Absolute path to the `.chamfer/` directory */
  dirPath: string;
  /** Absolute path to the directory that contains `.chamfer/` */
  dirName: string;
  /** Absolute path to `tokens.json` */
  filePath: string;
};

export type TokensConfig = {
  config: ChamferConfig;
  meta: TokensConfigMeta;
  dirs: TokensConfigDirectories;
};

type GetConfigOptions = {
  noCache?: boolean;
};

export type LogLevel = IsoScribeLogLevel;

/** Walks up from `startDir` looking for `.chamfer/tokens.json`. Returns the path or null. */
export async function findChamferTokensFile(startDir: string): Promise<string | null> {
  let dir = startDir;
  while (true) {
    const candidate = path.resolve(dir, ".chamfer", "tokens.json");
    if (existsSync(candidate)) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/**
 * Scaffolds a new chamfer-css project in `cwd` (defaults to `process.cwd()`):
 *   .chamfer/tokens.json  — token values (Studio edits them), with `$schema` for editors
 * The built-in utils need nothing else; add your own with `chamfer add util`.
 * Existing files are never overwritten.
 */
export async function bootstrap(options?: { cwd?: string; prefix?: string }) {
  const rootDir = options?.cwd ?? process.cwd();
  const prefix =
    options?.prefix ??
    (await input({
      message:
        "What prefix would you like to use for your CSS tokens? (https://chamfer-css/concepts/token-prefixing)",
      default: path.basename(rootDir)
    }));
  return writeProject(rootDir, prefix);
}

export class Chamfer {
  private _log: Isoscribe;
  private _config: TokensConfig | undefined = undefined;
  private _configAutoInit: boolean;
  private _inlineDefinition: ChamferDefinition | undefined;
  private _inlineCwd: string | undefined;
  /** The definition the current config was resolved from (inline or loaded from disk). */
  private _definition: ChamferDefinition | undefined;
  /** Local files the loaded definition depends on; watched by `dev()`. */
  private _inputs: string[] = [];

  constructor(options: {
    logLevel?: IsoScribeLogLevel;
    env?: "development" | "production";
    autoInit?: boolean;
    /** Definition produced by `defineTokens()`. When provided, file lookup is skipped. */
    definition?: ChamferDefinition;
    /** Directory that contains the `.chamfer/` folder. Defaults to `process.cwd()`. Used when `definition` is provided. */
    cwd?: string;
  }) {
    const logLevel =
      (process.env.CHAMFER_CSS_LOG_LEVEL as IsoScribeLogLevel) ?? options.logLevel ?? "info";
    process.env.CHAMFER_CSS_ENV = options.env ?? process.env.CHAMFER_CSS_ENV ?? "development";

    this._configAutoInit = options.autoInit ?? false;
    this._inlineDefinition = options.definition;
    this._inlineCwd = options.cwd;
    this._log = new Isoscribe({
      name: "@chamfer-css/core",
      logFormat: "string",
      logLevel
    });
  }

  private _getDirsFromMeta(meta: TokensConfigMeta): TokensConfigDirectories {
    return {
      generated: path.resolve(meta.dirPath, "_generated"),
      versions: path.resolve(meta.dirPath, "_versions")
    };
  }

  /**
   * Resolves the token configuration, in this order:
   *   1. an inline `definition` passed to the constructor
   *   2. `.chamfer/config.ts` (found by walking up from `process.cwd()`)
   *   3. `.chamfer/tokens.json`
   *   4. bootstrapping a new `.chamfer/` directory, when `autoInit` is set
   */
  async getConfig(options?: GetConfigOptions): Promise<TokensConfig> {
    const shouldGetNew = options?.noCache ?? false;
    if (this._config && !shouldGetNew) return this._config;

    let chamferDir: string;
    let definition: ChamferDefinition;

    if (this._inlineDefinition) {
      chamferDir = path.resolve(this._inlineCwd ?? process.cwd(), ".chamfer");
      definition = this._inlineDefinition;
      this._inputs = [];
    } else {
      let foundDir = findChamferDir(process.cwd());
      if (!foundDir) {
        if (!this._configAutoInit) {
          throw new Error(
            'Could not locate ".chamfer/tokens.json". Run `chamfer init` to create one.'
          );
        }
        this._log.warn("Unable to locate a .chamfer/ directory — bootstrapping a new project");
        foundDir = (await bootstrap()).chamferDir;
      }
      const loaded = await loadChamferDefinition(foundDir);
      this._log.debug(
        `Loaded token definition from .chamfer/${loaded.source} (${loaded.definition.templates.length} custom templates)`
      );
      chamferDir = foundDir;
      definition = loaded.definition;
      this._inputs = loaded.inputs;
    }

    this._definition = definition;
    const meta: TokensConfigMeta = {
      dirPath: chamferDir,
      dirName: path.dirname(chamferDir),
      filePath: path.resolve(chamferDir, "tokens.json")
    };
    this._config = { config: definition.config, meta, dirs: this._getDirsFromMeta(meta) };
    return this._config;
  }

  printError(error: string | Error | unknown) {
    if (error instanceof Error) {
      this._log.fatal(error);
      return;
    }
    if (typeof error === "string") {
      this._log.fatal(new Error(error));
      return;
    }
    this._log.fatal(new Error(String(`Unknown error: ${error}`)));
  }

  /**
   * Builds the tokens in four steps:
   *   1. load    — resolve the definition (inline, config.ts or tokens.json)
   *   2. compile — `compileTokens()`, pure: files + diagnostics, no I/O
   *   3. report  — log warnings and errors; stop on any error
   *   4. write   — format with Prettier, then write every file
   *
   * Nothing is written unless compiling succeeded, so a failed build never
   * leaves half-updated output. Returns `true` on success and `false` on
   * failure; the CLI uses the result to exit non-zero.
   */
  async build(options?: GetConfigOptions & { extraTemplates?: TokenTemplate[] }): Promise<boolean> {
    if (!this._inlineDefinition) {
      let chamferDir = findChamferDir(process.cwd());
      if (!chamferDir && this._configAutoInit) {
        this._log.warn("Unable to locate a .chamfer/ directory — bootstrapping a new project");
        chamferDir = (await bootstrap()).chamferDir;
      }
      if (chamferDir && !isLegacyProject(chamferDir)) return this._buildProject(chamferDir);
    }
    try {
      // 1. Load
      const config = await this.getConfig(options);
      if (!this._definition) throw new Error("No token definition was loaded.");
      this._log.info("Building chamfer-css tokens");

      // 2. Compile
      const result = compileTokens(this._definition, { extraTemplates: options?.extraTemplates });

      // 3. Report
      const errorCount = reportDiagnostics(result.diagnostics, this._log);
      if (errorCount > 0) {
        throw new Error(`Build failed with ${errorCount} error(s). No files were written.`);
      }

      // 4. Write
      this._log.debug("Formatting and writing generated files...");
      await writeCompiledFiles({
        chamferDir: config.meta.dirPath,
        files: result.files,
        onFormatError: (message) => this._log.warn(message)
      });

      this._log.success(
        `Alright, alright alright! Successfully built the "${config.config.runtime.prefix}" tokens & utilities`
      );
      return true;
    } catch (error) {
      this.printError(error);
      return false;
    }
  }

  /**
   * The build, for any `.chamfer/` without a legacy `config.ts`:
   *   1. load    — read tokens.json; bundle `.chamfer/utils/*.ts` once
   *   2. compile — run every util's toVars, check, emit `_generated/` (make*.ts, root.css, …)
   *   3. report  — log diagnostics; stop on any error
   *   4. write   — format, then replace `_generated/` in one go
   * Nothing is written unless every step succeeds.
   */
  private async _buildProject(chamferDir: string): Promise<boolean> {
    this._log.info("Building chamfer-css tokens and utils");
    const loaded = await load(chamferDir);
    try {
      this._inputs = loaded.inputs;
      const result = await compile(loaded);
      const errorCount = reportDiagnostics(
        [...loaded.diagnostics, ...result.diagnostics],
        this._log
      );
      if (errorCount > 0 || !result.ok) {
        this._log.error(`Build failed with ${errorCount} error(s). No files were written.`);
        return false;
      }
      await writeCompiledFiles({
        chamferDir,
        files: result.files,
        clean: ["_generated"],
        onFormatError: (message) => this._log.warn(message)
      });
      this._log.success(`Built ${path.relative(process.cwd(), chamferDir) || ".chamfer"}`);
      return true;
    } catch (error) {
      this.printError(error);
      return false;
    } finally {
      await loaded.dispose();
    }
  }

  /**
   * Builds, then rebuilds whenever an input changes: `tokens.json`, a file in
   * `.chamfer/utils/` (added, changed or deleted) and every local file the
   * utils import (or, for legacy projects, `config.ts` and the template files
   * it imports). Rebuilds
   * never overlap: changes made during a build trigger one more build after it.
   */
  async dev() {
    let ok = await this.build({ noCache: true });
    // Nothing to watch if loading never got far enough to know the inputs.
    if (!ok && this._inputs.length === 0) return;

    let counter = 1;
    const watched = new Set(this._inputs);
    const watcher = watch([...watched], { ignoreInitial: true });

    const relative = (file: string) => path.relative(process.cwd(), file);
    this._log.watch(`Running subsequent builds in watch mode

Watching for changes in the following files:${printAsBullets([...watched].map(relative))}
`);

    let building = false;
    let pendingFile: string | undefined;
    const rebuild = async (file: string) => {
      if (building) {
        pendingFile = file;
        return;
      }
      building = true;
      counter++;
      this._log.watch(`"${relative(file)}" changed. Rebuilding.... (${counter}x)`);
      ok = await this.build({ noCache: true });
      // config.ts may now import files it didn't before.
      for (const input of this._inputs) {
        if (!watched.has(input)) {
          watched.add(input);
          watcher.add(input);
        }
      }
      building = false;
      if (pendingFile) {
        const next = pendingFile;
        pendingFile = undefined;
        await rebuild(next);
      }
    };

    watcher.on("change", rebuild);
    // A new or deleted file in .chamfer/utils/ is a new or removed util.
    watcher.on("add", rebuild);
    watcher.on("unlink", rebuild);
  }
}
