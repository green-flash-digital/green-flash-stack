import type { Diagnostic } from "../../build/types.js";
import { computeWcagContrast, wcagLevel } from "../../utils/util.wcag-contrast.js";
import type { Extension, None, Scale, Tokens } from "../theme.js";
import { defineBuiltIn } from "./define.js";
import { withOpacity, type OpacityOptions } from "./shared.js";

/** `makeSemanticColor("text")`: a role whose color switches with light/dark mode. */
export const semanticColor = defineBuiltIn({
  namespace: "semantic",
  tokens: ({ config }) => {
    const prefix = config.runtime.prefix;
    const semantic: Scale = {};
    for (const [role, { light, dark }] of Object.entries(config.semantic)) {
      semantic[role] =
        `light-dark(var(--${prefix}-color-${light}), var(--${prefix}-color-${dark}))`;
    }
    return semantic;
  },
  /**
   * Roles must name real colors (and real roles, for `on`). A role drawn `on`
   * another (text on a surface) must keep 4.5:1 contrast (WCAG AA) with it
   * in light mode and in dark mode.
   */
  check: ({ config, tokens }) => {
    const diagnostics: Diagnostic[] = [];
    const color = tokens.color ?? {};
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
      if (entry.on === undefined) continue;
      const surface = config.semantic[entry.on];
      if (!surface) {
        diagnostics.push({
          level: "error",
          code: "semantic-unknown-role",
          message: `"${entry.on}" isn't a semantic role.`,
          path: `semantic.${role}.on`
        });
        continue;
      }
      for (const mode of ["light", "dark"] as const) {
        const ratio = computeWcagContrast(
          String(color[entry[mode]] ?? ""),
          String(color[surface[mode]] ?? "")
        );
        if (ratio === null) continue;
        const level = wcagLevel(ratio);
        if (level === "Fail" || level === "AA Large") {
          diagnostics.push({
            level: "warning",
            code: "semantic-contrast",
            message: `${mode} mode: ${role} (${entry[mode]}) on ${entry.on} (${surface[mode]}) is ${ratio}:1; text needs 4.5:1 (WCAG AA).`,
            path: `semantic.${role}`
          });
        }
      }
    }
    return diagnostics;
  },
  util: <T extends Tokens & { semantic: Scale }>(): Extension<
    T,
    None,
    { makeSemanticColor: (role: keyof T["semantic"] & string, options?: OpacityOptions) => string }
  > => ({
    utils: ({ vars }) => ({
      makeSemanticColor: (role, options) => withOpacity(vars.semantic(role), options?.opacity)
    })
  })
});
