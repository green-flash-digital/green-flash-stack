import { gradeContrast } from "../../color/contrast.js";
import {
  type CSSVars,
  type UtilProblem,
  type TokenMap,
  type CreateMake,
  type UtilDefinition
} from "../define.js";
import { contrastProblem } from "./contrast-check.js";
import { withOpacity, type OpacityOptions } from "./shared.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type MakeSemanticColor<T extends TokenMap = TokenMap> = (
  role: T["semantic"],
  options?: OpacityOptions
) => string;

/** `makeSemanticColor("text")`: a role whose color switches with light/dark mode. */
export const createMakeSemanticColor: CreateMake<MakeSemanticColor> =
  (_vars, { cssVar }) =>
  (role, options) =>
    withOpacity(cssVar(role), options?.opacity);

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** `makeSemanticColor("text")`: a role whose color switches with light/dark mode. */
export const semanticColor: UtilDefinition<CSSVars, MakeSemanticColor> = {
  name: "semantic",
  toVars: ({ prefix, semantic }) => {
    const vars: CSSVars = {};
    for (const [role, { light, dark }] of Object.entries(semantic)) {
      vars[role] = `light-dark(var(--${prefix}-color-${light}), var(--${prefix}-color-${dark}))`;
    }
    return vars;
  },
  toUtil: createMakeSemanticColor,
  check: ({ config, all, mode }) => {
    const diagnostics: UtilProblem[] = [];
    const color = all.color ?? {};
    const strictness = contrastProblem(config);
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
      // The same grading Studio's previews use, so they always agree.
      const grade = gradeContrast(
        String(color[entry[mode]] ?? ""),
        String(color[surface[mode]] ?? "")
      );
      if (grade && !grade.aa && strictness) {
        diagnostics.push({
          level: strictness.level,
          code: "semantic-contrast",
          message: `${mode} mode: ${role} (${entry[mode]}) on ${entry.on} (${surface[mode]}) is ${grade.ratio}:1; text needs ${grade.aaTarget}:1 (WCAG AA).${strictness.hint}`,
          path: `semantic.${role}`
        });
      }
    }
    return diagnostics;
  }
};
