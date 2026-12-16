/**
 * The live build: the edited tokens.json → core's pure `compile()` → CSS
 * and diagnostics, in the browser. Exactly what `chamfer build` makes, minus
 * your own utils (they're code, bundled only by the real build on save;
 * Studio doesn't edit `custom` either).
 */
import { compile, TokensFileSchema } from "@chamfer-css/core/studio";
import type { ChamferTokensFileInput, Diagnostic } from "@chamfer-css/core/studio";

export type TokensDraft = ChamferTokensFileInput;

export type LiveBuild = {
  /** root.css, every theme; undefined while the draft has errors. */
  css: string | undefined;
  diagnostics: Diagnostic[];
  ok: boolean;
};

/** Diagnostics that only make sense with the util files the browser doesn't load. */
const NEEDS_UTIL_FILES = new Set(["custom-unused"]);

export async function compileDraft(draft: TokensDraft): Promise<LiveBuild> {
  const parsed = TokensFileSchema.safeParse(draft);
  if (!parsed.success) {
    return {
      css: undefined,
      ok: false,
      diagnostics: parsed.error.issues.map((issue) => ({
        level: "error",
        code: "tokens-invalid",
        message: issue.message,
        path: issue.path.join(".")
      }))
    };
  }
  const { $schema: _schema, ...config } = parsed.data;
  const result = await compile({ config, evaluateUtils: async () => [] });
  return {
    css: result.files.find((file) => file.path === "_generated/root.css")?.contents,
    ok: result.ok,
    diagnostics: result.diagnostics.filter((d) => !NEEDS_UTIL_FILES.has(d.code))
  };
}

/** The themes in a draft, "default" first. */
export function themesOf(draft: TokensDraft): string[] {
  return ["default", ...Object.keys(draft.themes ?? {})];
}
