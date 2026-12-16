import { describe, expect, it } from "vitest";

import { currentProblems, isUnder, problemLocation } from "../editor/item-status";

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
