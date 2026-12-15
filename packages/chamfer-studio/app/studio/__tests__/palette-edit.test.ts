import { describe, expect, it } from "vitest";

import { freeColorName, removeColor, renameColor } from "../color/palette-edit";
import type { TokensDraft } from "../studio.compile";

const draft = (): TokensDraft => ({
  prefix: "t",
  color: {
    palette: {
      primary: { hex: "#0f766e", variants: 10 },
      neutral: { hex: "#999999", variants: 10 },
      "neutral-light": { hex: "#eeeeee" },
      accent: { hex: "#7c3aed" }
    }
  },
  semantic: {
    text: { light: "neutral-900", dark: "neutral-light", on: "surface" },
    surface: { light: "neutral", dark: "primary-900" }
  },
  dark: { color: { palette: { neutral: { hex: "#222222" } } } },
  themes: {
    glass: {
      color: { palette: { neutral: { hex: "#aaaaaa" } } },
      semantic: { surface: { light: "neutral-50" } },
      dark: { color: { palette: { neutral: { hex: "#111111" } } } }
    }
  }
});

describe("renameColor", () => {
  it("renames the color, its overrides and the semantic tokens that use it, in place", () => {
    const d = draft();
    renameColor(d, "neutral", "gray");
    expect(Object.keys(d.color!.palette!)).toEqual(["primary", "gray", "neutral-light", "accent"]);
    expect(d.semantic).toEqual({
      text: { light: "gray-900", dark: "neutral-light", on: "surface" },
      surface: { light: "gray", dark: "primary-900" }
    });
    expect(d.dark!.color!.palette).toEqual({ gray: { hex: "#222222" } });
    type Theme = {
      color: { palette: object };
      semantic: { surface: { light: string } };
      dark: { color: { palette: object } };
    };
    const glass = d.themes!.glass as unknown as Theme;
    expect(Object.keys(glass.color.palette)).toEqual(["gray"]);
    expect(glass.semantic.surface.light).toBe("gray-50");
    expect(Object.keys(glass.dark.color.palette)).toEqual(["gray"]);
  });

  it("refuses a taken name", () => {
    const d = draft();
    renameColor(d, "neutral", "primary");
    expect(d).toEqual(draft());
  });
});

describe("removeColor", () => {
  it("removes it and its overrides, leaving semantic roles to the diagnostics", () => {
    const d = draft();
    removeColor(d, "neutral");
    expect(Object.keys(d.color!.palette!)).toEqual(["primary", "neutral-light", "accent"]);
    expect(d.dark!.color!.palette).toEqual({});
    expect((d.themes!.glass as unknown as { color: { palette: object } }).color.palette).toEqual(
      {}
    );
    expect(d.semantic!.surface.light).toBe("neutral");
  });
});

describe("freeColorName", () => {
  it("finds the next unused name", () => {
    const d = draft();
    expect(freeColorName(d)).toBe("color");
    d.color!.palette!.color = { hex: "#000000" };
    expect(freeColorName(d)).toBe("color-2");
  });
});
