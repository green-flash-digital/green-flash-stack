import { gradeContrast } from "../../color/contrast.js";
import { createMakeSemanticColor } from "../create.js";
import { defineUtil, type CSSVars, type UtilProblem } from "../define.js";

/** `makeSemanticColor("text")`: a role whose color switches with light/dark mode. */
export const semanticColor = defineUtil({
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
      if (grade && !grade.aa) {
        diagnostics.push({
          level: "warning",
          code: "semantic-contrast",
          message: `${mode} mode: ${role} (${entry[mode]}) on ${entry.on} (${surface[mode]}) is ${grade.ratio}:1; text needs ${grade.aaTarget}:1 (WCAG AA).`,
          path: `semantic.${role}`
        });
      }
    }
    return diagnostics;
  }
});
