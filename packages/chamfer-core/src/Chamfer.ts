import { existsSync } from "node:fs";
import path from "node:path";

import { input } from "@inquirer/prompts";
import { watch } from "chokidar";
import type { IsoScribeLogLevel } from "isoscribe";
import { Isoscribe, printAsBullets } from "isoscribe";

import { findChamferDir, load } from "./build/build.1.load.js";
import { compile } from "./build/build.2.compile.js";
import { reportDiagnostics } from "./build/build.3.report.js";
import { writeCompiledFiles } from "./build/build.4.write.js";
import { emitDist } from "./build/build.5.dist.js";
import type { Diagnostic } from "./build/types.js";
import { writeProject } from "./scaffold.js";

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
export { findChamferDir, findUtilFiles, load } from "./build/build.1.load.js";
export type { BuildGlobals, EvaluateUtils, Loaded, LoadedUtil } from "./build/build.1.load.js";
export { compile, helpersFor, resolveBuiltInVars } from "./build/build.2.compile.js";
export type { CompileResult, CompiledFile, Diagnostic } from "./build/types.js";
export { formatDiagnostic, reportDiagnostics } from "./build/build.3.report.js";
export { writeCompiledFiles } from "./build/build.4.write.js";
export { emitDist } from "./build/build.5.dist.js";

export type LogLevel = IsoScribeLogLevel;

export type BuildResult = {
  /** True when everything was written; false when nothing was. */
  ok: boolean;
  /** Every warning and error, from loading through writing. */
  diagnostics: Diagnostic[];
  /** Local files the build read (tokens.json, util files and what they import). */
  inputs: string[];
};

/**
 * Builds one `.chamfer/` directory: load → compile → write. Writes nothing
 * unless loading and compiling produce no errors. Logs nothing: the
 * diagnostics are returned (the CLI prints them; Studio shows them).
 */
export async function buildProject(chamferDir: string): Promise<BuildResult> {
  const loaded = await load(chamferDir);
  const diagnostics: Diagnostic[] = [...loaded.diagnostics];
  try {
    const result = await compile(loaded);
    diagnostics.push(...result.diagnostics);
    if (!result.ok || diagnostics.some((d) => d.level === "error")) {
      return { ok: false, diagnostics, inputs: loaded.inputs };
    }
    await writeCompiledFiles({
      chamferDir,
      files: result.files,
      clean: ["_generated"],
      onFormatError: (message) =>
        diagnostics.push({ level: "warning", code: "format-failed", message })
    });
    return { ok: true, diagnostics, inputs: loaded.inputs };
  } catch (error) {
    diagnostics.push({ level: "error", code: "build-failed", message: (error as Error).message });
    return { ok: false, diagnostics, inputs: loaded.inputs };
  } finally {
    await loaded.dispose();
  }
}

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
  private _autoInit: boolean;
  private _dist: string | undefined;
  /** Local files the last build read; watched by `dev()`. */
  private _inputs: string[] = [];

  constructor(options: {
    logLevel?: IsoScribeLogLevel;
    env?: "development" | "production";
    /** Scaffold a `.chamfer/` directory when none is found. */
    autoInit?: boolean;
    /**
     * Also compile the output to JavaScript + types in this directory
     * (relative to the folder that holds `.chamfer/`), for publishing.
     */
    dist?: string;
  }) {
    const logLevel =
      (process.env.CHAMFER_CSS_LOG_LEVEL as IsoScribeLogLevel) ?? options.logLevel ?? "info";
    process.env.CHAMFER_CSS_ENV = options.env ?? process.env.CHAMFER_CSS_ENV ?? "development";

    this._autoInit = options.autoInit ?? false;
    this._dist = options.dist;
    this._log = new Isoscribe({
      name: "@chamfer-css/core",
      logFormat: "string",
      logLevel
    });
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
   * Builds the `.chamfer/` found by walking up from `process.cwd()`:
   *   1. load    — read tokens.json; bundle `.chamfer/utils/*.ts` once
   *   2. compile — run every util's toVars, check, emit `_generated/` (make*.ts, root.css, …)
   *   3. report  — log diagnostics; stop on any error
   *   4. write   — format, then replace `_generated/` in one go
   *   5. dist    — with `dist`: compile `_generated/` and `utils/` to JS + types there
   * Nothing is written unless every step succeeds. Returns `true` on success
   * and `false` on failure; the CLI uses the result to exit non-zero.
   */
  async build(): Promise<boolean> {
    let chamferDir = findChamferDir(process.cwd());
    if (!chamferDir) {
      if (!this._autoInit) {
        this.printError(
          'Could not locate ".chamfer/tokens.json". Run `chamfer init` to create one.'
        );
        return false;
      }
      this._log.warn("Unable to locate a .chamfer/ directory — bootstrapping a new project");
      chamferDir = (await bootstrap()).chamferDir;
    }

    this._log.info("Building chamfer-css tokens and utils");
    const result = await buildProject(chamferDir);
    this._inputs = result.inputs;
    const errorCount = reportDiagnostics(result.diagnostics, this._log);
    if (!result.ok) {
      this._log.error(`Build failed with ${errorCount} error(s). No files were written.`);
      return false;
    }
    try {
      if (this._dist) {
        const outDir = path.resolve(path.dirname(chamferDir), this._dist);
        const distErrors = reportDiagnostics(await emitDist({ chamferDir, outDir }), this._log);
        if (distErrors > 0) {
          this._log.error(`Couldn't compile ${this._dist}/ (${distErrors} error(s)).`);
          return false;
        }
      }
      this._log.success(`Built ${path.relative(process.cwd(), chamferDir) || ".chamfer"}`);
      return true;
    } catch (error) {
      this.printError(error);
      return false;
    }
  }

  /**
   * Builds, then rebuilds whenever an input changes: `tokens.json`, a file in
   * `.chamfer/utils/` (added, changed or deleted) and every local file the
   * utils import. Rebuilds never overlap: changes made during a build trigger
   * one more build after it.
   */
  async dev() {
    let ok = await this.build();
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
      ok = await this.build();
      // A util may now import files it didn't before.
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
