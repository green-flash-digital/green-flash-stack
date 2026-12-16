import { existsSync } from "node:fs";
import path from "node:path";

import { input } from "@inquirer/prompts";
import { watch } from "chokidar";
import type { IsoScribeLogLevel } from "isoscribe";
import { Isoscribe, printAsBullets } from "isoscribe";

import { findKeylineDir, findUtilFiles, load } from "./build/build.1.load.js";
import { compile } from "./build/build.2.compile.js";
import { reportDiagnostics } from "./build/build.3.report.js";
import { writeCompiledFiles } from "./build/build.4.write.js";
import { emitDist } from "./build/build.5.dist.js";
import type { BuildStep, BuildStepEvent } from "./build/reporter.js";
import { BuildReporter, compileDetail, loadDetail } from "./build/reporter.js";
import type { CompiledFile, CompileStats, Diagnostic } from "./build/types.js";
import { writeProject } from "./scaffold.js";

/**
 * `@keylinejs/core/node`: the build, for the `keyline` CLI and Studio's
 * server. Apps import `@keylinejs/core`.
 */
export { TokensFileSchema } from "./schemas/schema.tokens-file.js";
export type { KeylineTokensFile } from "./schemas/schema.tokens-file.js";
export { addUtil, ensureCoreDependency } from "./scaffold.js";
export type { CoreDependency } from "./scaffold.js";
export { findKeylineDir } from "./build/build.1.load.js";
export type { CompiledFile, CompileStats, Diagnostic } from "./build/types.js";
export type { BuildStep, BuildStepEvent } from "./build/reporter.js";

export type LogLevel = IsoScribeLogLevel;

export type BuildResult = {
  /** True when everything was written; false when nothing was. */
  ok: boolean;
  /** Every warning and error, from loading through writing. */
  diagnostics: Diagnostic[];
  /** Local files the build read (tokens.json, util files and what they import). */
  inputs: string[];
  /** What the compile made: set when it got that far. */
  stats?: CompileStats;
  /** The files written, as written (formatted). Empty unless `ok`. */
  written: CompiledFile[];
};

/**
 * Builds one `.keyline/` directory: load → compile → write. Writes nothing
 * unless loading and compiling produce no errors. Logs nothing: the
 * diagnostics are returned (the CLI prints them; Studio shows them), and
 * `onStep` hears each step start and finish (the CLI draws its progress).
 */
export async function buildProject(
  keylineDir: string,
  options: { onStep?: (event: BuildStepEvent) => void } = {}
): Promise<BuildResult> {
  const onStep = options.onStep ?? (() => {});
  const timed = async <T>(
    step: BuildStep,
    run: () => Promise<T>,
    result: (value: T) => { ok: boolean; detail?: string }
  ): Promise<T> => {
    onStep({ step, status: "start" });
    const start = performance.now();
    try {
      const value = await run();
      const { ok, detail } = result(value);
      onStep({ step, status: ok ? "done" : "failed", ms: performance.now() - start, detail });
      return value;
    } catch (error) {
      onStep({ step, status: "failed", ms: performance.now() - start });
      throw error;
    }
  };

  const loaded = await timed(
    "load",
    () => load(keylineDir),
    (value) => ({
      ok: !value.diagnostics.some((d) => d.level === "error"),
      detail: loadDetail(findUtilFiles(keylineDir).length)
    })
  );
  const diagnostics: Diagnostic[] = [...loaded.diagnostics];
  const failed = (stats?: CompileStats): BuildResult => ({
    ok: false,
    diagnostics,
    inputs: loaded.inputs,
    stats,
    written: []
  });
  try {
    if (!loaded.config) return failed();
    const result = await timed(
      "compile",
      () => compile(loaded),
      (value) => ({
        ok: value.ok,
        detail: value.stats ? compileDetail(value.stats) : undefined
      })
    );
    diagnostics.push(...result.diagnostics);
    if (!result.ok || diagnostics.some((d) => d.level === "error")) return failed(result.stats);
    const generated = path.relative(process.cwd(), path.join(keylineDir, "_generated"));
    const written = await timed(
      "write",
      () =>
        writeCompiledFiles({
          keylineDir,
          files: result.files,
          clean: ["_generated"],
          onFormatError: (message) =>
            diagnostics.push({ level: "warning", code: "format-failed", message })
        }),
      (files) => ({ ok: true, detail: `${files.length} files → ${generated}` })
    );
    return { ok: true, diagnostics, inputs: loaded.inputs, stats: result.stats, written };
  } catch (error) {
    diagnostics.push({ level: "error", code: "build-failed", message: (error as Error).message });
    return failed();
  } finally {
    await loaded.dispose();
  }
}

/** Walks up from `startDir` looking for `.keyline/tokens.json`. Returns the path or null. */
export async function findKeylineTokensFile(startDir: string): Promise<string | null> {
  let dir = startDir;
  while (true) {
    const candidate = path.resolve(dir, ".keyline", "tokens.json");
    if (existsSync(candidate)) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/**
 * Scaffolds a new keyline project in `cwd` (defaults to `process.cwd()`):
 *   .keyline/tokens.json  — token values (Studio edits them), with `$schema` for editors
 * The built-in utils need nothing else; add your own with `keyline add util`.
 * Existing files are never overwritten.
 */
export async function bootstrap(options?: { cwd?: string; prefix?: string }) {
  const rootDir = options?.cwd ?? process.cwd();
  const prefix =
    options?.prefix ??
    (await input({
      message:
        "What prefix would you like to use for your CSS tokens? (https://keyline/concepts/token-prefixing)",
      default: path.basename(rootDir)
    }));
  return writeProject(rootDir, prefix);
}

export class Keyline {
  private _log: Isoscribe;
  /** Step-by-step progress, when the log level shows info. */
  private _reporter: BuildReporter | undefined;
  private _autoInit: boolean;
  private _dist: string | undefined;
  /** Local files the last build read; watched by `dev()`. */
  private _inputs: string[] = [];

  constructor(options: {
    logLevel?: IsoScribeLogLevel;
    env?: "development" | "production";
    /** Scaffold a `.keyline/` directory when none is found. */
    autoInit?: boolean;
    /**
     * Also compile the output to JavaScript + types in this directory
     * (relative to the folder that holds `.keyline/`), for publishing.
     */
    dist?: string;
  }) {
    const logLevel =
      (process.env.KEYLINE_LOG_LEVEL as IsoScribeLogLevel) ?? options.logLevel ?? "info";
    process.env.KEYLINE_ENV = options.env ?? process.env.KEYLINE_ENV ?? "development";

    this._autoInit = options.autoInit ?? false;
    this._dist = options.dist;
    this._log = new Isoscribe({
      name: "@keylinejs/core",
      logFormat: "string",
      logLevel
    });
    if (["trace", "debug", "info"].includes(logLevel)) this._reporter = new BuildReporter();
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
   * Builds the `.keyline/` found by walking up from `process.cwd()`:
   *   1. load    — read tokens.json; bundle `.keyline/utils/*.ts` once
   *   2. compile — run every util's toVars, check, emit `_generated/` (make*.ts, root.css, …)
   *   3. report  — log diagnostics; stop on any error
   *   4. write   — format, then replace `_generated/` in one go
   *   5. dist    — with `dist`: compile `_generated/` and `utils/` to JS + types there
   * Nothing is written unless every step succeeds. Returns `true` on success
   * and `false` on failure; the CLI uses the result to exit non-zero.
   */
  async build(): Promise<boolean> {
    let keylineDir = findKeylineDir(process.cwd());
    if (!keylineDir) {
      if (!this._autoInit) {
        this.printError(
          'Could not locate ".keyline/tokens.json". Run `keyline init` to create one.'
        );
        return false;
      }
      this._log.warn("Unable to locate a .keyline/ directory — bootstrapping a new project");
      keylineDir = (await bootstrap()).keylineDir;
    }

    const reporter = this._reporter;
    const start = performance.now();
    reporter?.header(keylineDir);
    const result = await buildProject(keylineDir, { onStep: (event) => reporter?.step(event) });
    this._inputs = result.inputs;
    if (!result.ok) {
      reporter?.break();
      const errorCount = reportDiagnostics(result.diagnostics, this._log);
      this._log.error(`Build failed with ${errorCount} error(s). No files were written.`);
      return false;
    }
    try {
      if (this._dist) {
        const outDir = path.resolve(path.dirname(keylineDir), this._dist);
        reporter?.step({ step: "dist", status: "start" });
        const distStart = performance.now();
        const distDiagnostics = await emitDist({ keylineDir, outDir });
        reporter?.step({
          step: "dist",
          status: distDiagnostics.length ? "failed" : "done",
          ms: performance.now() - distStart,
          detail: `${path.relative(process.cwd(), outDir)}/ · JavaScript + types`
        });
        const distErrors = reportDiagnostics(distDiagnostics, this._log);
        if (distErrors > 0) {
          this._log.error(`Couldn't compile ${this._dist}/ (${distErrors} error(s)).`);
          return false;
        }
      }
      // Warnings print after the steps, before the summary.
      if (result.diagnostics.length) {
        reporter?.break();
        reportDiagnostics(result.diagnostics, this._log);
      }
      const warnings = result.diagnostics.filter((d) => d.level === "warning").length;
      if (reporter) {
        reporter.summary({ written: result.written, ms: performance.now() - start, warnings });
      } else {
        this._log.success(`Built ${path.relative(process.cwd(), keylineDir) || ".keyline"}`);
      }
      return true;
    } catch (error) {
      this.printError(error);
      return false;
    }
  }

  /**
   * Builds, then rebuilds whenever an input changes: `tokens.json`, a file in
   * `.keyline/utils/` (added, changed or deleted) and every local file the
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
    // A new or deleted file in .keyline/utils/ is a new or removed util.
    watcher.on("add", rebuild);
    watcher.on("unlink", rebuild);
  }
}
