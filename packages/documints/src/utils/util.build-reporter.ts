/**
 * `documints build`'s output: one line per step, ghost text while it runs and
 * a check mark when it's done, then what the build produced. Modeled on the
 * keyline CLI's reporter.
 *
 *   documints build
 *
 *   Building @keylinejs/docs
 *
 *   ✓ Routes    42 pages                                         24ms
 *   ✓ Client    51 files · 1.2 MB · 264.7 kB gzip               4.75s
 *   ✓ Server    server.js · 1.1 MB                              1.02s
 *   ✓ Render    42 pages · 404.html                             179ms
 *   ✓ Extras    sitemap.xml · robots.txt · 2 llms files           3ms
 *   ✓ Search    43 pages indexed                                 94ms
 *
 *   Output   .documints/static · 223 files · 8.0 MB
 *
 *   Built in 6.16s
 *
 * In a terminal the running step shows as dim text that the finished line
 * replaces (the Render step counts pages as it goes). Elsewhere (CI, a pipe)
 * only finished lines print, and `styleText` drops the colors, as it does
 * under NO_COLOR.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { styleText } from "node:util";
import { gzipSync } from "node:zlib";

export type BuildStep = "routes" | "client" | "server" | "cards" | "render" | "extras" | "search";

const STEPS: Record<BuildStep, { title: string; doing: string }> = {
  routes: { title: "Routes", doing: "Reading your docs and their frontmatter" },
  client: { title: "Client", doing: "Bundling the client with Vite" },
  server: { title: "Server", doing: "Bundling the server renderer" },
  cards: { title: "Cards", doing: "Drawing each page's social card" },
  render: { title: "Render", doing: "Prerendering every page" },
  extras: { title: "Extras", doing: "Writing the sitemap, robots.txt and llms.txt" },
  search: { title: "Search", doing: "Indexing every page for search" }
};

const TITLE_WIDTH = 9;
const DETAIL_WIDTH = 46;

type Out = Pick<NodeJS.WriteStream, "write"> & { isTTY?: boolean };

export class BuildReporter {
  private _out: Out;
  private _live: boolean;
  /** A ghost line is on screen and the next write replaces it. */
  private _pending = false;
  private _step: BuildStep | null = null;
  private _start = 0;

  /**
   * `live` draws the running step as a ghost line (default: when `out` is a
   * terminal). Turn it off when other output, such as debug logs, could land
   * in the middle of that line.
   */
  constructor(out: Out = process.stdout, options: { live?: boolean } = {}) {
    this._out = out;
    this._live = options.live ?? Boolean(out.isTTY);
  }

  private _style(format: Parameters<typeof styleText>[0], text: string) {
    return styleText(format, text, { stream: this._out as NodeJS.WriteStream });
  }

  private _clear() {
    if (this._pending) this._out.write("\r\x1b[2K");
    this._pending = false;
  }

  private _ghost(text: string) {
    if (!this._live || !this._step) return;
    this._clear();
    const name = STEPS[this._step].title.padEnd(TITLE_WIDTH);
    this._out.write(`  ${this._style("dim", `◌ ${name} ${text}`)}`);
    this._pending = true;
  }

  /** The command that's running, then what it's doing to which project, e.g. "Building @keylinejs/docs". */
  header(name: string, args: { command?: string; verb?: string } = {}) {
    const command = args.command ?? "documints build";
    const verb = args.verb ?? "Building";
    this._out.write(
      `\n${this._style("bold", command)}\n\n${this._style("dim", verb)} ${this._style("bold", name)}\n\n`
    );
  }

  /** The dev server's "ready" line: where it's running and how long it took to start. */
  ready(url: string, ms: number) {
    this._clear();
    this._out.write(
      `  ${this._style("green", "➜")} ${this._style("bold", "Local".padEnd(8))} ${this._style("cyan", url)}  ${this._style("dim", `ready in ${formatMs(ms)}`)}\n\n`
    );
  }

  start(step: BuildStep) {
    this._step = step;
    this._start = performance.now();
    this._ghost(`${STEPS[step].doing}…`);
  }

  /** Updates the running step's ghost line, e.g. "Prerendering 12/42 pages…". */
  progress(text: string) {
    this._ghost(text);
  }

  done(detail = "") {
    this._finish("done", detail);
  }

  failed() {
    this._finish("failed", "");
  }

  private _finish(status: "done" | "failed", detail: string) {
    if (!this._step) return;
    this._clear();
    const name = STEPS[this._step].title.padEnd(TITLE_WIDTH);
    const mark = status === "done" ? this._style("green", "✓") : this._style("red", "✗");
    const ms = this._style("dim", formatMs(performance.now() - this._start).padStart(7));
    this._out.write(`  ${mark} ${this._style("bold", name)} ${detail.padEnd(DETAIL_WIDTH)}${ms}\n`);
    this._step = null;
  }

  /** Where the site went, how big it is, and how long it all took. */
  summary(args: { output: string; files: number; bytes: number; ms: number; warnings: number }) {
    this._clear();
    this._out.write(
      `\n  ${this._style("dim", "Output".padEnd(8))} ${args.output} · ${args.files} files · ${formatBytes(args.bytes)}\n`
    );
    const warnings = args.warnings
      ? this._style("yellow", ` · ${args.warnings} warning${args.warnings === 1 ? "" : "s"}`)
      : "";
    this._out.write(`\n  ${this._style("green", "Built")} in ${formatMs(args.ms)}${warnings}\n\n`);
  }

  /** Ends the step list with a blank line before something else prints (warnings, errors). */
  break() {
    this._clear();
    this._out.write("\n");
  }
}

/** A reporter that prints nothing, for log levels quieter than `info`. */
export class SilentBuildReporter extends BuildReporter {
  constructor() {
    super({ write: () => true, isTTY: false });
  }
}

/** How many files a folder holds and their size, with gzip for JS and CSS. */
export async function measureDir(
  dir: string,
  keep: (file: string) => boolean = () => true
): Promise<{ files: number; bytes: number; gzip: number }> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  const totals = { files: 0, bytes: 0, gzip: 0 };
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const file = path.join(entry.parentPath, entry.name);
    if (!keep(file)) continue;
    const contents = await readFile(file);
    totals.files++;
    totals.bytes += contents.byteLength;
    if (/\.(js|css)$/.test(file)) totals.gzip += gzipSync(contents).byteLength;
  }
  return totals;
}

export function formatMs(ms: number) {
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(2)}s`;
}

export function formatBytes(bytes: number) {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(1)} kB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
