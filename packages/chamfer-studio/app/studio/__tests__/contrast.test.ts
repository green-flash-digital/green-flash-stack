import {
  bestTextColor,
  contrastRatio,
  gradeContrast,
  isLargeText,
  toHex
} from "@chamfer-css/core/studio";
import { describe, expect, it } from "vitest";

// WCAG 2.2 reference values: #767676 on white is the classic 4.54:1 AA gray.
describe("contrast (core)", () => {
  it("computes WCAG ratios for hex and oklch", () => {
    expect(contrastRatio("#000", "#fff")).toBe(21);
    expect(contrastRatio("#767676", "#ffffff")).toBe(4.54);
    expect(contrastRatio("oklch(1 0 0)", "#000")).toBe(21);
    expect(contrastRatio("oklch(100% 0 0)", "#000")).toBe(21);
    expect(contrastRatio("nope", "#fff")).toBeNull();
  });

  it("knows large text: 24px, or 18.67px bold", () => {
    expect(isLargeText(24)).toBe(true);
    expect(isLargeText(19)).toBe(false);
    expect(isLargeText(19, 700)).toBe(true);
    expect(isLargeText(18, 700)).toBe(false);
  });

  it("grades AA, AAA and non-text contrast", () => {
    expect(gradeContrast("#767676", "#fff", { px: 16 })).toMatchObject({
      aa: true,
      aaa: false,
      nonText: true,
      aaTarget: 4.5
    });
    expect(gradeContrast("#949494", "#fff", { px: 24 })).toMatchObject({
      ratio: 3.03,
      large: true,
      aa: true,
      aaTarget: 3
    });
  });

  it("picks the better of black and white text by contrast", () => {
    expect(bestTextColor("#777777")?.color).toBe("black");
    expect(bestTextColor("#1e3a8a")?.color).toBe("white");
    expect(toHex("oklch(1 0 0)")).toBe("#ffffff");
  });
});
