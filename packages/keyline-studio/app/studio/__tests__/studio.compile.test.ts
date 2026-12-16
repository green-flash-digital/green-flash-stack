import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { varsForTheme } from "../css-vars";
import { compileDraft, themesOf, type TokensDraft } from "../studio.compile";

// A copy of Studio's dev fixture (not the live one, which Studio edits): a default dark override and a "glass" theme.
const fixture = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, "fixtures/tokens.json"), "utf8")
) as TokensDraft;

describe("compileDraft", () => {
  it("builds every theme into one stylesheet", async () => {
    const build = await compileDraft(fixture);
    expect(build.ok).toBe(true);
    expect(build.css).toContain(':root,\n[data-theme="default"] {');
    expect(build.css).toContain('[data-theme="glass"] {');
    expect(build.css).toContain("--studio-dev-color-surface: light-dark(");
  });

  it("doesn't report custom values as unused (Studio has no util files)", async () => {
    const build = await compileDraft({ ...fixture, custom: { radius: { md: 8 } } });
    expect(build.diagnostics.map((d) => d.code)).not.toContain("custom-unused");
  });

  it("reports schema errors with their path, and no CSS", async () => {
    const build = await compileDraft({ ...fixture, size: { button: "big" as never } });
    expect(build.ok).toBe(false);
    expect(build.css).toBeUndefined();
    expect(build.diagnostics[0]).toMatchObject({ level: "error", path: "size.button" });
  });

  it("reports build errors from the checks", async () => {
    const build = await compileDraft({ ...fixture, size: { button: 41 } });
    expect(build.ok).toBe(false);
    expect(build.diagnostics.some((d) => d.path === "size.button" && d.level === "error")).toBe(
      true
    );
  });
});

describe("varsForTheme", () => {
  it("gives the default's values, with a theme's overrides on top", async () => {
    const { css } = await compileDraft(fixture);
    const value = (theme: string, name: string) =>
      varsForTheme(css!, theme).find((v) => v.name === name)?.value;

    expect(value("default", "--studio-dev-radius-md")).toBeUndefined(); // custom isn't built here
    expect(value("default", "--studio-dev-color-brand")).not.toBe(
      value("glass", "--studio-dev-color-brand")
    );
    // Inherited where glass doesn't change it
    expect(value("glass", "--studio-dev-color-accent")).toBe(
      value("default", "--studio-dev-color-accent")
    );
    expect(varsForTheme(css!, "glass")).toHaveLength(varsForTheme(css!, "default").length);
  });
});

describe("themesOf", () => {
  it("lists default first", () => {
    expect(themesOf(fixture)).toEqual(["default", "glass"]);
    expect(themesOf({ prefix: "x" })).toEqual(["default"]);
  });
});
