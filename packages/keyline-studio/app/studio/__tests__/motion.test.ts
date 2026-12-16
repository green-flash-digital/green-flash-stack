import { describe, expect, it } from "vitest";

import {
  bezierOf,
  curvePoints,
  durationCheck,
  durationTokens,
  easingCheck,
  freeMotionName,
  removeMotion,
  renameMotion,
  setMotion
} from "../motion/motion";
import type { TokensDraft } from "../studio.compile";

const d = (name: string, ms: number) => ({ name, ms, cssVar: "" });

describe("durationCheck", () => {
  const scale = [d("fast", 120), d("base", 200), d("slow", 320)];
  it("passes an ordered scale", () => {
    expect(durationCheck("base", 200, scale).status).toBe("ok");
  });
  it("warns when a slower name is quicker", () => {
    const check = durationCheck("slow", 100, [...scale.slice(0, 2), d("slow", 100)]);
    expect(check.status).toBe("warning");
    expect(check.label).toContain("base");
  });
  it("warns past 700ms", () => {
    expect(durationCheck("slowest", 900, [d("slowest", 900)]).status).toBe("warning");
  });
  it("leaves unknown names out of the order check", () => {
    expect(durationCheck("page", 50, [...scale, d("page", 50)]).status).toBe("ok");
  });
});

describe("easings", () => {
  it("reads keywords and cubic-bezier", () => {
    expect(bezierOf("ease-out")).toEqual([0, 0, 0.58, 1]);
    expect(bezierOf("cubic-bezier(0.2, 0, 0, 1)")).toEqual([0.2, 0, 0, 1]);
    expect(bezierOf("steps(4)")).toBeUndefined();
  });
  it("draws from 0,0 to 1,1", () => {
    const points = curvePoints([0.2, 0, 0, 1]);
    expect(points[0]).toEqual([0, 0]);
    expect(points.at(-1)).toEqual([1, 1]);
  });
  it("names the feel", () => {
    expect(easingCheck("cubic-bezier(0, 0, 0, 1)").label).toContain("arriving");
    expect(easingCheck("cubic-bezier(0.3, 0, 1, 1)").label).toContain("leaving");
    expect(easingCheck("cubic-bezier(0.3, 1.5, 0.5, 1)").label).toContain("Overshoots");
    expect(easingCheck("linear").label).toContain("Linear");
  });
});

describe("edits", () => {
  it("renames with theme overrides, in place", () => {
    const draft = {
      motion: { duration: { fast: 120, base: 200 } },
      themes: { calm: { motion: { duration: { base: 300 } } } }
    } as unknown as TokensDraft;
    renameMotion(draft, "duration", "base", "normal");
    const raw = draft as unknown as {
      motion: { duration: Record<string, number> };
      themes: { calm: { motion: { duration: Record<string, number> } } };
    };
    expect(Object.keys(raw.motion.duration)).toEqual(["fast", "normal"]);
    expect(raw.themes.calm.motion.duration).toEqual({ normal: 300 });
    removeMotion(draft, "duration", "normal");
    expect(raw.themes.calm.motion.duration).toEqual({});
  });
  it("creates motion on first add", () => {
    const draft = {} as TokensDraft;
    setMotion(draft, "easing", "enter", "ease-out");
    expect((draft as { motion?: unknown }).motion).toEqual({ easing: { enter: "ease-out" } });
  });
  it("picks free names", () => {
    expect(freeMotionName(["fast"], ["fast", "base"], "duration")).toBe("base");
    expect(freeMotionName(["fast"], ["fast"], "duration")).toBe("duration-2");
  });
});

describe("durationTokens", () => {
  it("reads the theme's values, not the reduced-motion block", () => {
    const css = `:root {\n  --p-duration-base: 200ms;\n}\n\n[data-theme="calm"] {\n  --p-duration-base: 300ms;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  :root,\n  [data-theme] {\n    --p-duration-base: 0.01ms;\n  }\n}\n`;
    expect(durationTokens(css, "p", "default")[0].ms).toBe(200);
    expect(durationTokens(css, "p", "calm")[0].ms).toBe(300);
  });
});

describe("easing feel for the CSS keywords", () => {
  it("reads them as their names say", () => {
    expect(easingCheck("ease-in").label).toContain("Eases in:");
    expect(easingCheck("ease-out").label).toContain("Eases out");
    expect(easingCheck("ease-in-out").label).toContain("in and out");
  });
});
