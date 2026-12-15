/**
 * Build stage 4: write.
 *
 * Formats the compiled files with oxfmt, then writes them into the
 * `.chamfer/` directory. Only runs after the report stage found no errors.
 */
import { rm } from "node:fs/promises";
import path from "node:path";

import { writeFileRecursive } from "@green-flash/ts-utils/node";
import { format } from "oxfmt";

import type { CompiledFile } from "./types.js";

/**
 * Formats a generated file. Uses fixed options rather than the consuming
 * project's config, so generated output looks the same in every project.
 * Formatting is cosmetic: if oxfmt reports errors, the file is returned
 * unformatted and `onFormatError` is called.
 */
async function formatFile(
  filePath: string,
  contents: string,
  onFormatError: (message: string) => void
): Promise<string> {
  if (!/\.(ts|css)$/.test(filePath)) return contents;
  const result = await format(filePath, contents, { trailingComma: "none" });
  if (result.errors.length > 0) {
    onFormatError(`Could not format ${path.basename(filePath)}: ${result.errors[0].message}`);
    return contents;
  }
  return result.code;
}

/**
 * Formats every file first, then writes them all, so a formatting failure
 * can't leave the directory half-written.
 */
export async function writeCompiledFiles(args: {
  /** Absolute path of the `.chamfer/` directory the file paths are relative to. */
  chamferDir: string;
  files: CompiledFile[];
  onFormatError: (message: string) => void;
  /** Directories (relative to chamferDir) to empty first, so stale files don't linger. */
  clean?: string[];
}): Promise<void> {
  const formatted = await Promise.all(
    args.files.map(async (file) => {
      const filePath = path.resolve(args.chamferDir, file.path);
      return { filePath, contents: await formatFile(filePath, file.contents, args.onFormatError) };
    })
  );
  for (const dir of args.clean ?? []) {
    await rm(path.resolve(args.chamferDir, dir), { recursive: true, force: true });
  }
  await Promise.all(formatted.map((file) => writeFileRecursive(file.filePath, file.contents)));
}
