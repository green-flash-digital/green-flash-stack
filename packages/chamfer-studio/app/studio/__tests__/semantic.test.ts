import { describe, expect, it } from "vitest";

import { semanticRoles } from "../semantic/semantic";
import { freeRoleName, removeRole, renameRole } from "../semantic/semantic-edit";
import { compileDraft, type TokensDraft } from "../studio.compile";

const draft = (): TokensDraft => ({
  prefix: "t",
  color: {
    palette: {
      white: { hex: "#ffffff" },
      black: { hex: "#000000" },
      gray: { hex: "#777777" }
    }
  },
  semantic: {
    surface: { light: "white", dark: "black" },
    text: { light: "black", dark: "white", on: "surface" },
    muted: { light: "gray", dark: "gray", on: "surface" }
  },
  dark: { color: { palette: { gray: { hex: "#999999" } } } },
  themes: {
    inverse: {
      semantic: {
        surface: { light: "black", dark: "white" },
        text: { light: "white", dark: "black" }
      }
    }
  }
});

describe("semanticRoles", () => {
  it("resolves each role's token and value per mode, with theme and dark overrides", async () => {
    const d = draft();
    const { css } = await compileDraft(d);
    const roles = semanticRoles(css!, d, "default");
    expect(roles.map((r) => [r.name, r.on, r.light.token, r.dark.token])).toEqual([
      ["surface", undefined, "white", "black"],
      ["text", "surface", "black", "white"],
      ["muted", "surface", "gray", "gray"]
    ]);
    const muted = roles.find((r) => r.name === "muted")!;
    expect(muted.light.value).not.toBe(muted.dark.value);

    const inverse = semanticRoles(css!, d, "inverse");
    expect(inverse.find((r) => r.name === "surface")!.light.token).toBe("black");
    expect(inverse.find((r) => r.name === "text")!.on).toBe("surface");
  });
});

describe("semantic edits", () => {
  it("renames a role with its theme overrides and every on that names it", () => {
    const d = draft();
    renameRole(d, "surface", "page");
    expect(Object.keys(d.semantic!)).toEqual(["page", "text", "muted"]);
    expect(d.semantic!.text.on).toBe("page");
    expect(d.semantic!.muted.on).toBe("page");
    expect(Object.keys((d.themes!.inverse as { semantic: object }).semantic)).toEqual([
      "page",
      "text"
    ]);
  });

  it("refuses a taken name, removes with overrides, finds free names", () => {
    const d = draft();
    renameRole(d, "text", "muted");
    expect(d).toEqual(draft());
    removeRole(d, "surface");
    expect(Object.keys(d.semantic!)).toEqual(["text", "muted"]);
    expect(Object.keys((d.themes!.inverse as { semantic: object }).semantic)).toEqual(["text"]);
    expect(freeRoleName(d)).toBe("role");
  });
});
