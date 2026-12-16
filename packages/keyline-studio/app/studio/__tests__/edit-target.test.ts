import { describe, expect, it } from "vitest";

import {
  canChangeStructure,
  effectiveValue,
  fieldState,
  isReadOnly,
  resetField,
  setField,
  writeLayer,
  type EditTarget
} from "../editor/edit-target";

const glass: EditTarget = { theme: "glass", mode: "light" };
const glassDark: EditTarget = { theme: "glass", mode: "dark" };
const defaultDark: EditTarget = { theme: "default", mode: "dark" };
const base: EditTarget = { theme: "default", mode: "light" };

const draft = () => ({
  prefix: "p",
  color: { palette: { primary: { hue: 172, variants: 10 }, danger: { hex: "#dc2626" } } },
  radius: { md: 8 },
  dark: { color: { palette: { danger: { hex: "#f87171" } } } },
  themes: { glass: { color: { palette: { primary: { hex: "#1d4ed8" } } }, radius: { md: 16 } } }
});

describe("where edits go", () => {
  it("follows the plan's table", () => {
    expect(writeLayer(base, "color.palette.primary.hue")).toEqual([]);
    expect(writeLayer(defaultDark, "color.palette.primary.hue")).toEqual(["dark"]);
    expect(writeLayer(defaultDark, "radius.md")).toEqual([]);
    expect(writeLayer(glass, "radius.md")).toEqual(["themes", "glass"]);
    expect(writeLayer(glassDark, "color.palette.primary.hex")).toEqual(["themes", "glass", "dark"]);
    expect(writeLayer(glassDark, "radius.md")).toEqual(["themes", "glass"]);
  });
  it("keeps what themes can't change read-only, and structure in the default", () => {
    expect(isReadOnly(glass, "prefix")).toBe(true);
    expect(isReadOnly(glass, "layer")).toBe(true);
    expect(isReadOnly(defaultDark, "prefix")).toBe(false);
    expect(canChangeStructure(glass, "radius")).toBe(false);
    expect(canChangeStructure(defaultDark, "color.palette")).toBe(false);
    expect(canChangeStructure(defaultDark, "radius")).toBe(true);
  });
});

describe("values, merged like the build", () => {
  it("lets hex replace hue and keeps the rest", () => {
    const d = draft();
    expect(effectiveValue(d, glass, "color.palette.primary")).toEqual({
      hex: "#1d4ed8",
      variants: 10
    });
    expect(effectiveValue(d, glass, "color.palette.primary.hue")).toBeUndefined();
  });
  it("layers dark under the theme", () => {
    const d = draft();
    expect(effectiveValue(d, defaultDark, "color.palette.danger.hex")).toBe("#f87171");
    expect(effectiveValue(d, glassDark, "color.palette.danger.hex")).toBe("#f87171");
    expect(effectiveValue(d, glass, "color.palette.danger.hex")).toBe("#dc2626");
  });
  it("says what's overridden and where the rest comes from", () => {
    const d = draft();
    expect(fieldState(d, glass, "radius.md")).toMatchObject({
      value: 16,
      overridden: true,
      inherited: 8,
      from: "default"
    });
    expect(fieldState(d, glassDark, "color.palette.danger.hex")).toMatchObject({
      overridden: false,
      from: "default · dark"
    });
    expect(fieldState(d, base, "radius.md")).toMatchObject({ base: true, overridden: false });
  });
});

describe("set and reset", () => {
  it("writes overrides at the field's own key", () => {
    const d = draft();
    setField(d, glass, "radius.lg", 24);
    expect(d.themes.glass).toMatchObject({ radius: { md: 16, lg: 24 } });
  });
  it("drops an override set back to the inherited value, and its empty objects", () => {
    const d = draft();
    setField(d, glass, "radius.md", 8);
    expect(d.themes.glass).not.toHaveProperty("radius");
    expect(d.themes).toHaveProperty("glass");
  });
  it("swaps hue and hex within a layer", () => {
    const d = draft();
    setField(d, glass, "color.palette.primary.hue", 210);
    expect(d.themes.glass.color.palette.primary).toEqual({ hue: 210 });
    // Back to the default's hue: the override goes, and hex isn't left behind
    setField(d, glass, "color.palette.primary.hue", 172);
    expect(d.themes.glass).not.toHaveProperty("color");
  });
  it("resets, removing an emptied dark layer", () => {
    const d = draft();
    resetField(d, defaultDark, "color.palette.danger.hex");
    expect(d).not.toHaveProperty("dark");
  });
  it("edits the top level for the default", () => {
    const d = draft();
    setField(d, base, "radius.md", 12);
    expect(d.radius.md).toBe(12);
  });
  it("won't write what a theme can't change", () => {
    const d = draft();
    setField(d, glass, "prefix", "x");
    expect(d.prefix).toBe("p");
    expect(d.themes.glass).not.toHaveProperty("prefix");
  });
});
