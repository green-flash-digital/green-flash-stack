import { describe, expect, it } from "vitest";

import {
  baseOf,
  freeSizeName,
  gradeTarget,
  removeSize,
  renameSize,
  sizeTokens,
  spaceSteps
} from "../space/space";
import { compileDraft, type TokensDraft } from "../studio.compile";

const draft = (): TokensDraft => ({
  prefix: "t",
  base: { grid: 4, gridCheck: "warn" },
  space: { values: [4, 8, 12, 20] },
  size: { icon: 16, button: 40, tap: 48 },
  themes: { roomy: { base: { grid: 8 }, size: { button: 48 } } }
});

describe("spaceSteps / sizeTokens", () => {
  it("reads px values back from the CSS, theme overrides applied", async () => {
    const d = draft();
    const { css } = await compileDraft(d);
    expect(spaceSteps(css!, "t", "default").map((s) => s.px)).toEqual([4, 8, 12, 20]);
    const sizes = sizeTokens(css!, "t", "default");
    expect(sizes.map((s) => [s.name, s.px])).toEqual([
      ["icon", 16],
      ["button", 40],
      ["tap", 48]
    ]);
    expect(sizes[1]).toMatchObject({ pxVar: "--t-size-button-px", remVar: "--t-size-button-rem" });
    expect(sizeTokens(css!, "t", "roomy").find((s) => s.name === "button")!.px).toBe(48);
    expect(baseOf(d, "roomy")).toEqual({ grid: 8, fontSize: 16 });
  });
});

describe("gradeTarget", () => {
  it("grades 24px (AA) and 44px (AAA), and finds the spacing an undersized target needs", () => {
    expect(gradeTarget(44, [4, 8])).toEqual({ aa: true, aaa: true });
    expect(gradeTarget(24, [4, 8])).toEqual({ aa: true, aaa: false });
    expect(gradeTarget(16, [4, 8, 12])).toEqual({
      aa: false,
      aaa: false,
      spacing: { needed: 8, step: 8 }
    });
    expect(gradeTarget(8, [4, 8, 12]).spacing).toEqual({ needed: 16, step: undefined });
  });
});

describe("size edits", () => {
  it("renames with theme overrides in place, removes, finds free names", () => {
    const d = draft();
    renameSize(d, "button", "control");
    expect(Object.keys(d.size!)).toEqual(["icon", "control", "tap"]);
    expect((d.themes!.roomy as { size: object }).size).toEqual({ control: 48 });
    renameSize(d, "icon", "tap");
    expect(Object.keys(d.size!)).toEqual(["icon", "control", "tap"]);
    removeSize(d, "control");
    expect((d.themes!.roomy as { size: object }).size).toEqual({});
    expect(freeSizeName(d)).toBe("size");
  });
});
