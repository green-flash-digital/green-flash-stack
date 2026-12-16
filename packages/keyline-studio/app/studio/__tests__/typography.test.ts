import { describe, expect, it } from "vitest";

import { compileDraft, type TokensDraft } from "../studio.compile";
import {
  googleFontsHref,
  gradeText,
  removeFont,
  renameFont,
  renameText,
  textVars,
  typographyOf
} from "../typography/typography";

const draft = (): TokensDraft => ({
  prefix: "t",
  font: {
    sans: { name: "Source Sans 3", weights: ["regular", "bold"] },
    mono: { name: "JetBrains Mono", fallback: "monospace", weights: ["regular"] }
  },
  text: {
    body: { font: "sans", weight: "regular", size: 16, lineHeight: 1.5 },
    code: { font: "mono", weight: "regular", size: 13, lineHeight: 1.4, letterSpacing: "-0.01em" },
    hero: { font: "sans", weight: "bold", size: 48, lineHeight: 1.05, letterSpacing: "-0.02em" }
  },
  themes: { glass: { font: { sans: { name: "Inter" } }, text: { body: { size: 17 } } } }
});

describe("typographyOf", () => {
  it("merges a theme's font and text overrides over the defaults", async () => {
    const d = draft();
    const glass = typographyOf(d, "glass");
    expect(glass.font.sans).toEqual({ name: "Inter", weights: ["regular", "bold"] });
    expect(glass.text.body).toMatchObject({ font: "sans", size: 17, lineHeight: 1.5 });
    const { css } = await compileDraft(d);
    expect(css).toContain(`${textVars("t", "hero").font}:`);
    expect(css).toContain(`${textVars("t", "hero").letterSpacing}: -0.02em`);
  });
});

describe("gradeText", () => {
  it("checks size, line height (1.5 for body text) and tracking", () => {
    const { text } = typographyOf(draft(), "default");
    expect(gradeText(text.body)).toEqual({
      large: false,
      size: "ok",
      lineHeight: { pass: true, target: 1.5 },
      tightTracking: false
    });
    expect(gradeText(text.code)).toMatchObject({
      size: "small",
      lineHeight: { pass: false, target: 1.5 },
      tightTracking: true
    });
    expect(gradeText(text.hero)).toMatchObject({
      large: true,
      lineHeight: { pass: true, target: 1 },
      tightTracking: false
    });
  });
});

describe("typography edits", () => {
  it("renames a font with its theme overrides and every style that uses it", () => {
    const d = draft();
    renameFont(d, "sans", "body-font");
    expect(Object.keys(d.font!)).toEqual(["body-font", "mono"]);
    expect(d.text!.body.font).toBe("body-font");
    expect(d.text!.hero.font).toBe("body-font");
    expect(Object.keys((d.themes!.glass as { font: object }).font)).toEqual(["body-font"]);
    renameFont(d, "mono", "body-font");
    expect(Object.keys(d.font!)).toEqual(["body-font", "mono"]);
  });

  it("renames text styles in themes too, and removes fonts", () => {
    const d = draft();
    renameText(d, "body", "copy");
    expect(Object.keys(d.text!)).toEqual(["copy", "code", "hero"]);
    expect(Object.keys((d.themes!.glass as { text: object }).text)).toEqual(["copy"]);
    removeFont(d, "mono");
    expect(Object.keys(d.font!)).toEqual(["sans"]);
  });
});

describe("googleFontsHref", () => {
  it("asks for just the loaded weights, in order, with spaces as +", () => {
    expect(googleFontsHref("Source Sans 3", ["bold", "regular", "semi-bold"])).toBe(
      "https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&display=swap"
    );
  });
});
