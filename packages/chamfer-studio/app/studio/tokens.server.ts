/**
 * Reading and saving tokens.json on the server. Saving writes the draft as
 * edited (no defaults filled in), then runs the real build, util files and
 * all, so the app's `_generated/` and types update.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { buildProject, TokensFileSchema } from "@chamfer-css/core/node";

import type { TokensDraft } from "~/studio/studio.compile";
import type { SaveResult } from "~/studio/studio.context";

export type ReadResult = { ok: true; tokens: TokensDraft } | { ok: false; error: string };

export async function readTokens(tokensPath: string): Promise<ReadResult> {
  let raw: string;
  try {
    raw = await readFile(tokensPath, "utf8");
  } catch (error) {
    return { ok: false, error: `Couldn't read ${tokensPath}: ${(error as Error).message}` };
  }
  try {
    // Unvalidated on purpose: Studio shows the schema's errors live, so an
    // invalid file can still be opened and fixed.
    return { ok: true, tokens: JSON.parse(raw) as TokensDraft };
  } catch (error) {
    return { ok: false, error: `${tokensPath} isn't valid JSON: ${(error as Error).message}` };
  }
}

export async function saveTokens(tokensPath: string, draft: unknown): Promise<SaveResult> {
  const parsed = TokensFileSchema.safeParse(draft);
  if (!parsed.success) {
    return {
      ok: false,
      error: "tokens.json has errors; fix them before saving.",
      diagnostics: parsed.error.issues.map((issue) => ({
        level: "error",
        code: "tokens-invalid",
        message: issue.message,
        path: issue.path.join(".")
      }))
    };
  }
  // $schema first, for editors.
  const { $schema, ...rest } = draft as TokensDraft;
  const contents = JSON.stringify($schema ? { $schema, ...rest } : rest, null, 2) + "\n";
  await writeFile(tokensPath, contents, "utf8");

  const { ok, diagnostics } = await buildProject(path.dirname(tokensPath));
  return { ok, diagnostics };
}
