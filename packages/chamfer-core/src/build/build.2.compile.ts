/**
 * Build step 2: compile.
 *
 * tokens.json → resolved tokens → theme → files. Pure apart from running the
 * theme (handed in by load), so Studio can call `resolveTokens` →
 * `createTheme` → `toCss` in the browser for live previews.
 */
import type { ChamferConfig } from "../schemas/schema.js";
import {
  BUILT_IN_NAMESPACES,
  toCss,
  type BuiltInNamespace,
  type Scale,
  type Tokens
} from "../theme/theme.js";
import { createColorVariants } from "../utils/util.color-variants.js";
import { computeWcagContrast, wcagLevel } from "../utils/util.wcag-contrast.js";
import type { EvaluateTheme } from "./build.1.load.js";
import type { CompiledFile, CompileResult, Diagnostic } from "./types.js";

/** tokens.json → token namespaces with final CSS values. Pure. */
export function resolveTokens(config: ChamferConfig): Tokens {
  const prefix = config.runtime.prefix;
  const { baseFontSize, baselineGrid, space, size: sizes } = config.sizeAndSpace;
  const rem = (px: number) => `${px / baseFontSize}rem`;

  const base: Scale = { "font-size": `${baseFontSize}px`, "baseline-grid": `${baselineGrid}px` };

  const color = resolveColors(config);

  const semantic: Scale = {};
  for (const [role, { light, dark }] of Object.entries(config.semantic)) {
    semantic[role] = `light-dark(var(--${prefix}-color-${light}), var(--${prefix}-color-${dark}))`;
  }

  const spaceTokens: Scale = {};
  const steps =
    space.mode === "manual"
      ? space.variants
      : Array.from({ length: space.variants ?? 0 }, (_, i) => baselineGrid * (i + 1));
  for (const px of steps) {
    spaceTokens[`${px}-px`] = `${px}px`;
    spaceTokens[`${px}-rem`] = rem(px);
  }

  const size: Scale = {};
  for (const [name, px] of Object.entries(sizes.variants)) {
    size[`${name}-px`] = `${px}px`;
    size[`${name}-rem`] = rem(px);
  }

  const breakpoint: Scale = {};
  for (const [name, px] of Object.entries(config.response.breakpoints)) {
    breakpoint[name] = `${px}px`;
  }

  // Font family keys are already kebab-case (the schema normalizes them).
  const fontFamily: Scale = {};
  const fontWeight: Scale = {};
  for (const [family, def] of Object.entries(config.font.families)) {
    fontFamily[family] = `"${def.family}", ${def.fallback}`;
    for (const style of def.styles) {
      const [weightName, weight] = style.split("-");
      fontWeight[`${family}-${weightName}`] = parseInt(weight, 10);
    }
  }

  const fontVariant: Scale = {};
  for (const [name, variant] of Object.entries(config.font.variants)) {
    const weight = `${variant.familyToken}-${variant.weight.split("-")[0]}`;
    fontVariant[name] =
      `var(--${prefix}-font-weight-${weight}) ${rem(variant.size)}/${variant.lineHeight} ` +
      `var(--${prefix}-font-family-${variant.familyToken})`;
    fontVariant[`${name}-letter-spacing`] = `${variant.letterSpacing}em`;
  }

  const custom: Scale = {};
  for (const [name, entry] of Object.entries(config.custom)) {
    custom[name] = entry.type === "rem" ? rem(entry.value) : String(entry.value);
  }

  // Named scales: values Studio edits, utils in theme.ts.
  const scales = Object.fromEntries(
    Object.entries(config.scales).filter(([ns]) => !isBuiltInNamespace(ns))
  );

  const builtIn: Record<BuiltInNamespace, Scale> = {
    base,
    color,
    semantic,
    space: spaceTokens,
    size,
    breakpoint,
    fontFamily,
    fontWeight,
    fontVariant,
    custom
  };
  return { ...builtIn, ...scales };
}

/** The flat color manifest: `primary`, `primary-50` … `primary-900`. */
function resolveColors(config: ChamferConfig): Scale {
  const color: Scale = {};
  for (const [name, variants] of Object.entries(createColorVariants(config.color))) {
    for (const [variant, value] of Object.entries(variants)) {
      color[variant === "base" ? name : `${name}-${variant}`] = value;
    }
  }
  return color;
}

function isBuiltInNamespace(ns: string): boolean {
  return (BUILT_IN_NAMESPACES as readonly string[]).includes(ns);
}

/** A scale can't reuse a built-in namespace. (The schema checks the shape.) Pure. */
export function checkScales(config: ChamferConfig): Diagnostic[] {
  return Object.keys(config.scales)
    .filter(isBuiltInNamespace)
    .map((ns) => ({
      level: "error" as const,
      code: "scales-reserved",
      message: `"${ns}" is a built-in namespace; edit it in its own section of tokens.json.`,
      path: `scales.${ns}`
    }));
}

/**
 * Semantic roles must name real colors. Also warns when a role's light and
 * dark colors are too close in contrast (same check as the legacy build). Pure.
 */
export function checkSemantic(
  config: ChamferConfig,
  color: Scale = resolveColors(config)
): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  for (const [role, entry] of Object.entries(config.semantic)) {
    for (const mode of ["light", "dark"] as const) {
      if (!(entry[mode] in color)) {
        diagnostics.push({
          level: "error",
          code: "semantic-unknown-color",
          message: `"${entry[mode]}" isn't a color token.`,
          path: `semantic.${role}.${mode}`
        });
      }
    }
    const ratio = computeWcagContrast(
      String(color[entry.light] ?? ""),
      String(color[entry.dark] ?? "")
    );
    if (ratio === null) continue;
    const level = wcagLevel(ratio);
    if (level === "Fail" || level === "AA Large") {
      diagnostics.push({
        level: "warning",
        code: "semantic-contrast",
        message: `light(${entry.light}) vs dark(${entry.dark}) contrast ${ratio}:1 — ${level}`,
        path: `semantic.${role}`
      });
    }
  }
  return diagnostics;
}

export async function compile(input: {
  config?: ChamferConfig;
  evaluateTheme?: EvaluateTheme;
  jsonSchema?: string;
}): Promise<CompileResult> {
  const diagnostics: Diagnostic[] = [];
  const done = (files: CompiledFile[]): CompileResult => {
    const ok = !diagnostics.some((d) => d.level === "error");
    return { files: ok ? files : [], diagnostics, ok };
  };
  // Load already reported why.
  if (!input.config || !input.evaluateTheme) return { files: [], diagnostics, ok: false };

  const resolved = { prefix: input.config.runtime.prefix, tokens: resolveTokens(input.config) };
  diagnostics.push(...checkScales(input.config));
  diagnostics.push(...checkSemantic(input.config, resolved.tokens.color));

  let css: string;
  try {
    css = toCss(await input.evaluateTheme(resolved));
  } catch (error) {
    diagnostics.push({
      level: "error",
      code: "theme-failed",
      message: `theme.ts: ${(error as Error).message}`
    });
    return done([]);
  }

  return done([
    {
      path: "_generated/tokens.ts",
      contents: `// auto-generated by chamfer-css from tokens.json — do not edit\nexport default ${JSON.stringify(resolved, null, 2)} as const;\n`
    },
    { path: "_generated/root.css", contents: css },
    ...(input.jsonSchema
      ? [{ path: "_generated/tokens.schema.json", contents: input.jsonSchema }]
      : []),
    { path: ".gitignore", contents: "_generated/\n.theme-*.mjs\n" }
  ]);
}
