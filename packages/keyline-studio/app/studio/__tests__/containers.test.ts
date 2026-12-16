import { produce } from "immer";
import { describe, expect, it } from "vitest";

import {
  addName,
  containersOf,
  removeName,
  removeWidth,
  renameName,
  renameWidth,
  setWidth,
  widthCheck
} from "../containers/containers";
import type { TokensDraft } from "../studio.compile";

const draft = {
  prefix: "x",
  container: { names: ["card", "sidebar"], widths: { sm: 320, md: 480 } }
} as TokensDraft;

describe("container edits", () => {
  it("adds, renames and removes names in place", () => {
    const next = produce(draft, (d) => {
      addName(d, "main");
      addName(d, "card");
      renameName(d, "card", "tile");
      renameName(d, "sidebar", "main");
      removeName(d, "main");
    });
    expect(containersOf(next).names).toEqual(["tile", "sidebar"]);
  });

  it("renames widths keeping their place, and sets and removes them", () => {
    const next = produce(draft, (d) => {
      renameWidth(d, "sm", "small");
      renameWidth(d, "md", "small");
      setWidth(d, "lg", 640);
      removeWidth(d, "md");
    });
    expect(Object.entries(containersOf(next).widths)).toEqual([
      ["small", 320],
      ["lg", 640]
    ]);
  });

  it("writes the section out on the first edit", () => {
    const next = produce({ prefix: "x" } as TokensDraft, (d) => addName(d, "card"));
    expect(containersOf(next)).toEqual({ names: ["card"], widths: {} });
  });
});

describe("widthCheck", () => {
  it("warns when two widths are the same", () => {
    const all = [
      { name: "sm", px: 320 },
      { name: "also", px: 320 }
    ];
    expect(widthCheck("sm", 320, all).status).toBe("warning");
    expect(widthCheck("sm", 320, all.slice(0, 1)).status).toBe("ok");
  });
});
