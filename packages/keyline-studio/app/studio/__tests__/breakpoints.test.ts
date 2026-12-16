import { describe, expect, it } from "vitest";

import {
  breakpointCheck,
  mediaQuery,
  rangeAt,
  ranges,
  responsiveCall
} from "../breakpoints/breakpoints";

const bps = [
  { name: "tablet", px: 768 },
  { name: "mobile", px: 480 },
  { name: "laptop", px: 1024 }
];

describe("ranges", () => {
  it("covers everything below the first breakpoint, then each to the next", () => {
    expect(ranges(bps).map((r) => [r.from?.name, r.min, r.max])).toEqual([
      [undefined, 0, 479],
      ["mobile", 480, 767],
      ["tablet", 768, 1023],
      ["laptop", 1024, undefined]
    ]);
  });

  it("puts a 1280px screen at 400% zoom (320px) below the first breakpoint", () => {
    expect(rangeAt(ranges(bps), 320)?.from).toBeUndefined();
    expect(rangeAt(ranges(bps), 640)?.from?.name).toBe("mobile");
  });
});

describe("responsiveCall and mediaQuery", () => {
  it("match what makeResponsive writes", () => {
    const [below, mobile, , laptop] = ranges(bps);
    expect(responsiveCall(below)).toBe('makeResponsive({ to: "mobile" })');
    expect(mediaQuery(below)).toBe("@media (max-width: 479px)");
    expect(responsiveCall(mobile)).toBe('makeResponsive({ from: "mobile", to: "tablet" })');
    expect(mediaQuery(mobile)).toBe("@media (min-width: 480px) and (max-width: 767px)");
    expect(mediaQuery(laptop)).toBe("@media (min-width: 1024px)");
  });
});

describe("breakpointCheck", () => {
  it("warns when two breakpoints share a width", () => {
    expect(breakpointCheck("a", 480, [...bps, { name: "a", px: 480 }]).status).toBe("warning");
    expect(breakpointCheck("mobile", 480, bps).status).toBe("ok");
  });
});
