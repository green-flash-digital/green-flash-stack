import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { colorTokens, paletteColors, valueInMode } from "../color/palette";
import { compileDraft, type TokensDraft } from "../studio.compile";

const fixture = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, "../../../.chamfer/tokens.json"), "utf8")
) as TokensDraft;

describe("valueInMode", () => {
  it("picks a side of light-dark(), nested parentheses included", () => {
    const value = "light-dark(oklch(1 0 0), oklch(0.2 0.01 285))";
    expect(valueInMode(value, "light")).toBe("oklch(1 0 0)");
    expect(valueInMode(value, "dark")).toBe("oklch(0.2 0.01 285)");
    expect(valueInMode("oklch(0.5 0.1 20)", "dark")).toBe("oklch(0.5 0.1 20)");
  });
});

describe("paletteColors", () => {
  it("groups variants under their color, with the theme's and mode's values", async () => {
    const { css } = await compileDraft(fixture);
    const light = paletteColors(fixture, colorTokens(css!, "studio-dev", "default", "light"));
    const primary = light.find((c) => c.name === "primary")!;
    expect(primary.base?.token).toBe("primary");
    expect(primary.variants.map((v) => v.variant)).toEqual([
      "50",
      "100",
      "200",
      "300",
      "400",
      "500",
      "600",
      "700",
      "800",
      "900"
    ]);
    expect(light.find((c) => c.name === "accent")!.variants.map((v) => v.variant)).toEqual([
      "light",
      "dark"
    ]);

    // The fixture's dark mode changes surface; glass changes primary.
    const surface = (theme: string, mode: "light" | "dark") =>
      paletteColors(fixture, colorTokens(css!, "studio-dev", theme, mode)).find(
        (c) => c.name === "surface"
      )!.base!.value;
    expect(surface("default", "light")).not.toBe(surface("default", "dark"));
    const primaryIn = (theme: string) =>
      paletteColors(fixture, colorTokens(css!, "studio-dev", theme, "light")).find(
        (c) => c.name === "primary"
      )!.base!.value;
    expect(primaryIn("glass")).not.toBe(primaryIn("default"));
  });

  it("keeps a color whose name starts with another's as its own color", () => {
    const draft = { prefix: "x", color: { palette: { neutral: {}, "neutral-light": {} } } };
    const tokens = ["neutral", "neutral-50", "neutral-light", "neutral-light-50"].map((token) => ({
      token,
      variant: "",
      cssVar: `--x-color-${token}`,
      value: "#000"
    }));
    const groups = paletteColors(draft as unknown as TokensDraft, tokens);
    expect(groups.map((g) => [g.name, g.base?.token, g.variants.map((v) => v.token)])).toEqual([
      ["neutral", "neutral", ["neutral-50"]],
      ["neutral-light", "neutral-light", ["neutral-light-50"]]
    ]);
  });
});
