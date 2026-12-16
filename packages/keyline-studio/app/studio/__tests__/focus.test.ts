import { describe, expect, it } from "vitest";

import {
  focusRingCheck,
  focusRingOf,
  removeFocusRing,
  setFocusRing,
  suggestedRingColor,
  surfacesOf
} from "../focus/focus";
import type { SemanticRole } from "../semantic/semantic";
import type { TokensDraft } from "../studio.compile";

const side = (token: string, value: string) => ({ token, value });
const role = (
  name: string,
  light: [string, string],
  dark: [string, string],
  on?: string
): SemanticRole => ({
  name,
  cssVar: `--p-semantic-${name}`,
  on,
  light: side(...light),
  dark: side(...dark)
});

const roles = [
  role("surface", ["white", "#ffffff"], ["ink", "#111111"]),
  role("text", ["ink", "#111111"], ["white", "#ffffff"], "surface"),
  role("interactive", ["blue", "#1d4ed8"], ["sky", "#7dd3fc"]),
  role("faint", ["mist", "#eeeeee"], ["mist", "#eeeeee"])
];
const palette = {
  light: [
    { token: "mist", value: "#eeeeee" },
    { token: "blue", value: "#1d4ed8" }
  ],
  dark: [
    { token: "mist", value: "#eeeeee" },
    { token: "blue", value: "#1d4ed8" }
  ]
};

describe("focusRingCheck", () => {
  it("passes a role with 3:1 on every surface in both modes", () => {
    expect(
      focusRingCheck({ color: "interactive", width: 2, offset: 2 }, roles, palette).status
    ).toBe("ok");
  });
  it("fails a ring that vanishes on a surface", () => {
    const check = focusRingCheck({ color: "faint", width: 2, offset: 2 }, roles, palette);
    expect(check.status).toBe("error");
    expect(check.label).toContain("surface");
  });
  it("fails an unknown color", () => {
    expect(focusRingCheck({ color: "nope", width: 2, offset: 2 }, roles, palette).status).toBe(
      "error"
    );
  });
  it("warns under 2px", () => {
    expect(
      focusRingCheck({ color: "interactive", width: 1, offset: 2 }, roles, palette).status
    ).toBe("warning");
  });
  it("reads a palette color in each mode (dark blue on a dark surface fails)", () => {
    expect(focusRingCheck({ color: "blue", width: 2, offset: 2 }, roles, palette).label).toContain(
      "dark mode"
    );
  });
});

describe("focus ring config", () => {
  it("finds surfaces and suggests a non-surface role", () => {
    expect(surfacesOf(roles).map((r) => r.name)).toEqual(["surface"]);
    expect(suggestedRingColor(roles, [])).toBe("interactive");
    expect(suggestedRingColor([roles[0], roles[1]], [])).toBe("");
  });
  it("merges a theme's override and removes everywhere", () => {
    const draft = {
      focusRing: { color: "interactive", width: 2, offset: 2 },
      themes: { bold: { focusRing: { width: 3 } } }
    } as unknown as TokensDraft;
    expect(focusRingOf(draft, "bold")).toEqual({ color: "interactive", width: 3, offset: 2 });
    setFocusRing(draft, { offset: 4 });
    expect(focusRingOf(draft, "default")?.offset).toBe(4);
    removeFocusRing(draft);
    expect(focusRingOf(draft, "bold")).toBeUndefined();
  });
});
