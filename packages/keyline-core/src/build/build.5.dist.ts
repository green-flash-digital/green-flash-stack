/**
 * Optional build step 5: dist (`keyline build --dist <dir>`).
 *
 * For a tokens package that's published: compiles `_generated/` and
 * `utils/` to JavaScript with type declarations, and copies the CSS, so
 * the package needs no build script of its own. The output mirrors
 * `.keyline/`: `<dir>/_generated/index.js`, `<dir>/_generated/root.css`, …
 * Type errors fail the build: what's published must typecheck. It compiles
 * into a temporary folder first, so a failure keeps the previous output.
 */
import { cp, mkdir, readdir, rename, rm } from "node:fs/promises";
import path from "node:path";

import type { Diagnostic } from "./types.js";

/** `.ts` files in `dir`, recursively. */
async function tsFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true }).catch(() => []);
  return entries
    .filter(
      (entry) => entry.isFile() && entry.name.endsWith(".ts") && !entry.name.endsWith(".d.ts")
    )
    .map((entry) => path.join(entry.parentPath, entry.name));
}

export async function emitDist(options: {
  keylineDir: string;
  /** Absolute path of the output directory. */
  outDir: string;
}): Promise<Diagnostic[]> {
  const { keylineDir, outDir } = options;
  const ts = (await import("typescript")).default;
  const generated = path.join(keylineDir, "_generated");
  const files = [...(await tsFiles(generated)), ...(await tsFiles(path.join(keylineDir, "utils")))];

  const tmpDir = path.join(outDir, `.keyline-dist-${process.pid}`);
  await rm(tmpDir, { recursive: true, force: true });
  try {
    const diagnostics = await compileTo(ts, files, keylineDir, tmpDir);
    if (diagnostics.length > 0) return diagnostics;
    // The CSS: root.css and themes/
    await cp(generated, path.join(tmpDir, "_generated"), {
      recursive: true,
      filter: (source) => !source.endsWith(".ts") && !source.endsWith(".json")
    });
    // Swap in only what this step writes: the directory may hold other things.
    for (const dir of ["_generated", "utils"]) {
      await rm(path.join(outDir, dir), { recursive: true, force: true });
      await mkdir(path.join(tmpDir, dir), { recursive: true });
      await rename(path.join(tmpDir, dir), path.join(outDir, dir));
    }
    return [];
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
}

async function compileTo(
  ts: typeof import("typescript"),
  files: string[],
  keylineDir: string,
  outDir: string
): Promise<Diagnostic[]> {
  const program = ts.createProgram(files, {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    lib: ["lib.es2022.d.ts", "lib.dom.d.ts"],
    types: [],
    strict: true,
    skipLibCheck: true,
    declaration: true,
    noEmitOnError: true,
    rootDir: keylineDir,
    outDir
  });
  const preEmit = ts.getPreEmitDiagnostics(program);
  // With noEmitOnError, emit repeats the pre-emit errors.
  const problems = preEmit.length > 0 ? preEmit : program.emit().diagnostics;
  const diagnostics: Diagnostic[] = problems
    .filter((d) => d.category === ts.DiagnosticCategory.Error)
    .map((d) => {
      let where: string | undefined;
      if (d.file && d.start !== undefined) {
        const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
        where = `${path.relative(keylineDir, d.file.fileName)}:${line + 1}:${character + 1}`;
      }
      return {
        level: "error",
        code: "dist-typecheck",
        message: ts.flattenDiagnosticMessageText(d.messageText, "\n"),
        path: where
      };
    });
  return diagnostics;
}
