import { describe, expect, it } from "vitest";

import {
  currentProblems,
  isUnder,
  problemLocation,
  problemScope,
  problemsForTheme
} from "../editor/item-status";

describe("problemLocation", () => {
  it("links an item's problem to its item", () => {
    expect(problemLocation("semantic.text.on")).toEqual({
      href: "/config/color/roles?item=semantic.text",
      item: "semantic.text"
    });
    expect(problemLocation("color.palette.primary.hue")?.href).toBe(
      "/config/color/palette?item=color.palette.primary"
    );
    expect(problemLocation("text.body.weight")?.item).toBe("text.body");
    expect(problemLocation("size.button")?.item).toBe("size.button");
  });

  it("drops theme and dark-mode prefixes", () => {
    expect(problemLocation("themes.glass.dark.semantic.link")?.item).toBe("semantic.link");
    expect(problemLocation("dark.semantic.link")?.item).toBe("semantic.link");
  });

  it("links sections without items to the section", () => {
    expect(problemLocation("space.values.2")).toEqual({ href: "/config/space", item: undefined });
    expect(problemLocation("base.grid")?.href).toBe("/config/foundations");
    expect(problemLocation("prefix")?.href).toBe("/config/foundations");
    expect(problemLocation("container.widths.md")?.item).toBe("container.widths.md");
    expect(problemLocation("container.names")?.href).toBe("/config/containers");
    expect(problemLocation("radius.md")?.item).toBe("radius.md");
    expect(problemLocation("motion.easing.enter")?.item).toBe("motion.easing.enter");
    expect(problemLocation("themes.bold.focusRing.color")?.href).toBe("/config/focus");
    expect(problemLocation("themes.calm.motion.duration.base")?.href).toBe(
      "/config/motion?item=motion.duration.base"
    );
    expect(problemLocation("layer")?.href).toBe("/config/layers");
    expect(problemLocation("breakpoint.tablet")?.href).toBe(
      "/config/breakpoints?item=breakpoint.tablet"
    );
    expect(problemLocation("custom.radius")).toBeUndefined();
    expect(problemLocation(undefined)).toBeUndefined();
  });
});

describe("isUnder", () => {
  it("matches the path itself and paths inside it, not siblings", () => {
    expect(isUnder("semantic.text", "semantic.text")).toBe(true);
    expect(isUnder("semantic.text.on", "semantic.text")).toBe(true);
    expect(isUnder("semantic.text-muted", "semantic.text")).toBe(false);
    expect(isUnder(undefined, "semantic.text")).toBe(false);
  });
});

describe("currentProblems", () => {
  const d = (message: string) => ({ level: "error" as const, code: "x", path: "a", message });
  it("adds the last save's problems until the next edit, without duplicates", () => {
    expect(currentProblems([d("one")], [d("one"), d("two")], false)).toHaveLength(2);
    expect(currentProblems([d("one")], [d("two")], true)).toHaveLength(1);
  });
});

describe("problemsForTheme", () => {
  const at = (path?: string) => ({ level: "error" as const, code: "x", message: "m", path });
  it("keeps the default's and the theme's own problems, as item paths", () => {
    const found = problemsForTheme(
      [
        at("semantic.text"),
        at("dark.semantic.link"),
        at("themes.glass.semantic.text.on"),
        at("themes.glass.dark.size.button"),
        at("themes.other.semantic.text"),
        at()
      ],
      "glass"
    ).map((d) => d.path);
    expect(found).toEqual([
      "semantic.text",
      "semantic.link",
      "semantic.text.on",
      "size.button",
      undefined
    ]);
  });
});

describe("problemScope", () => {
  it("reads the theme and dark mode from a path", () => {
    expect(problemScope("themes.glass.focusRing.color")).toEqual({ theme: "glass" });
    expect(problemScope("themes.glass.dark.color.palette.surface")).toEqual({
      theme: "glass",
      mode: "dark"
    });
    expect(problemScope("dark.color.palette.surface")).toEqual({ theme: "default", mode: "dark" });
    expect(problemScope("semantic.text")).toEqual({ theme: "default" });
    expect(problemScope(undefined)).toEqual({ theme: "default" });
  });
});
