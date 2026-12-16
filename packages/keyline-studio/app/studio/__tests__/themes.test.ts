import { describe, expect, it } from "vitest";

import {
  addTheme,
  deleteTheme,
  overrideCount,
  renameTheme,
  themeNameError
} from "../editor/themes";

const draft = () =>
  ({
    prefix: "p",
    themes: {
      glass: { radius: { md: 16 }, dark: { color: { palette: { primary: { hue: 210 } } } } },
      paper: {}
    }
  }) as Record<string, unknown>;

describe("theme names", () => {
  it("refuses empty, default, badly formed and taken names", () => {
    const d = draft();
    expect(themeNameError(d, "")).toMatch(/name/);
    expect(themeNameError(d, "default")).toMatch(/top-level/);
    expect(themeNameError(d, "High Contrast")).toMatch(/lowercase/);
    expect(themeNameError(d, "glass")).toMatch(/already/);
    expect(themeNameError(d, "high-contrast")).toBeUndefined();
  });
  it("lets a theme keep its own name when renaming", () => {
    expect(themeNameError(draft(), "glass", "glass")).toBeUndefined();
  });
});

describe("managing themes", () => {
  it("adds an empty theme at the end", () => {
    const d = draft();
    addTheme(d, "dim");
    expect(Object.keys(d.themes as object)).toEqual(["glass", "paper", "dim"]);
    expect((d.themes as Record<string, unknown>).dim).toEqual({});
  });
  it("adds the first theme to a file without any", () => {
    const d: Record<string, unknown> = { prefix: "p" };
    addTheme(d, "dim");
    expect(d.themes).toEqual({ dim: {} });
  });
  it("renames in place, keeping order and values", () => {
    const d = draft();
    renameTheme(d, "glass", "frost");
    expect(Object.keys(d.themes as object)).toEqual(["frost", "paper"]);
    expect((d.themes as Record<string, { radius?: unknown }>).frost.radius).toEqual({ md: 16 });
  });
  it("refuses a taken name", () => {
    expect(() => renameTheme(draft(), "glass", "paper")).toThrow(/already/);
  });
  it("deletes a theme, and `themes` with the last one", () => {
    const d = draft();
    deleteTheme(d, "glass");
    expect(Object.keys(d.themes as object)).toEqual(["paper"]);
    deleteTheme(d, "paper");
    expect("themes" in d).toBe(false);
  });
  it("counts what a theme sets", () => {
    expect(overrideCount(draft(), "glass")).toBe(2);
    expect(overrideCount(draft(), "paper")).toBe(0);
  });
});
