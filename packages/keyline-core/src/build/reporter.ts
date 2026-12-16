/**
 * The CLI's build output: one line per step, ghost text while it runs and a
 * check mark when it's done, then what the build produced.
 *
 *   keyline  .keyline
 *
 *   ✓ Load      tokens.json · 2 util files                     9ms
 *   ✓ Compile   23 utils (2 yours) · 418 tokens · 3 themes    41ms
 *   ✓ Write     27 files → .keyline/_generated                58ms
 *
 *   root.css      11.2 kB · 2.9 kB gzip
 *   themes/       3 files · 14.0 kB
 *
 *   Built in 108ms
 *
 * In a terminal the running step shows as dim text that the finished line
 * replaces. Elsewhere (CI, a pipe) only finished lines print, and
 * `styleText` drops the colors, as it does under NO_COLOR.
 */
import path from "node:path";
import { styleText } from "node:util";
import { gzipSync } from "node:zlib";

import type { CompiledFile, CompileStats } from "./types.js";

export type BuildStep = "load" | "compile" | "write" | "dist";

/** What `buildProject` reports as it goes. */
export type BuildStepEvent =
  | { step: BuildStep; status: "start" }
  | { step: BuildStep; status: "done" | "failed"; ms: number; detail?: string };

const STEPS: Record<BuildStep, { title: string; doing: string }> = {
  load: { title: "Load", doing: "Reading tokens.json and bundling your utils" },
  compile: { title: "Compile", doing: "Running every util and checking every theme" },
  write: { title: "Write", doing: "Formatting and writing _generated/" },
  dist: { title: "Dist", doing: "Compiling JavaScript and type declarations" }
};

const TITLE_WIDTH = 9;
const DETAIL_WIDTH = 46;

type Out = Pick<NodeJS.WriteStream, "write"> & { isTTY?: boolean };

export class BuildReporter {
  private _out: Out;
  private _live: boolean;
  /** A ghost line is on screen and the next write replaces it. */
  private _pending = false;

  constructor(out: Out = process.stdout) {
    this._out = out;
    this._live = Boolean(out.isTTY);
  }

  private _style(format: Parameters<typeof styleText>[0], text: string) {
    return styleText(format, text, { stream: this._out as NodeJS.WriteStream });
  }

  private _clear() {
    if (this._pending) this._out.write("\r\x1b[2K");
    this._pending = false;
  }

  header(keylineDir: string) {
    const where = path.relative(process.cwd(), keylineDir) || ".keyline";
    this._out.write(`\n${this._style("bold", "keyline")}  ${this._style("dim", where)}\n\n`);
  }

  step(event: BuildStepEvent) {
    const { title, doing } = STEPS[event.step];
    const name = title.padEnd(TITLE_WIDTH);
    if (event.status === "start") {
      if (!this._live) return;
      this._clear();
      this._out.write(`  ${this._style("dim", `◌ ${name} ${doing}…`)}`);
      this._pending = true;
      return;
    }
    this._clear();
    const mark = event.status === "done" ? this._style("green", "✓") : this._style("red", "✗");
    const detail = (event.detail ?? "").padEnd(DETAIL_WIDTH);
    const ms = this._style("dim", formatMs(event.ms).padStart(7));
    this._out.write(`  ${mark} ${this._style("bold", name)} ${detail}${ms}\n`);
  }

  /** Sizes of the CSS the build wrote, and how long it all took. */
  summary(args: { written: CompiledFile[]; ms: number; warnings: number }) {
    this._clear();
    const css = args.written.filter((file) => file.path.endsWith(".css"));
    const root = css.find((file) => file.path === "_generated/root.css");
    const themes = css.filter((file) => file.path.startsWith("_generated/themes/"));
    const rows: [string, string][] = [];
    if (root) {
      const bytes = Buffer.byteLength(root.contents);
      const gzip = gzipSync(root.contents).byteLength;
      rows.push(["root.css", `${formatBytes(bytes)} · ${formatBytes(gzip)} gzip`]);
    }
    if (themes.length) {
      const bytes = themes.reduce((sum, file) => sum + Buffer.byteLength(file.contents), 0);
      rows.push(["themes/", `${themes.length} files · ${formatBytes(bytes)}`]);
    }
    if (rows.length) this._out.write("\n");
    for (const [label, value] of rows) {
      this._out.write(`  ${this._style("dim", label.padEnd(12))}  ${value}\n`);
    }
    const warnings = args.warnings
      ? this._style("yellow", ` · ${args.warnings} warning${args.warnings === 1 ? "" : "s"}`)
      : "";
    this._out.write(`\n  ${this._style("green", "Built")} in ${formatMs(args.ms)}${warnings}\n\n`);
  }

  /** Ends the step list, with a blank line, before something else prints (diagnostics). */
  break() {
    this._clear();
    this._out.write("\n");
  }
}

/** "Load" detail: what the build read. */
export function loadDetail(utilFiles: number) {
  return utilFiles
    ? `tokens.json · ${utilFiles} util file${utilFiles === 1 ? "" : "s"}`
    : "tokens.json";
}

/** "Compile" detail: what it made. */
export function compileDetail(stats: CompileStats) {
  const yours = stats.customUtils ? ` (${stats.customUtils} yours)` : "";
  const themes = stats.themes.length;
  return `${stats.utils} utils${yours} · ${stats.tokens} tokens · ${themes} theme${themes === 1 ? "" : "s"}`;
}

export function formatMs(ms: number) {
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(2)}s`;
}

export function formatBytes(bytes: number) {
  return bytes < 1000 ? `${bytes} B` : `${(bytes / 1000).toFixed(1)} kB`;
}
