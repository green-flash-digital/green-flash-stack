import type { Diagnostic } from "@chamfer-css/core/studio";
import { describe, expect, it } from "vitest";

import { diagnosticsAt, itemStatus, pickSelected, worse } from "../editor/item-status";

const warn = (path: string, message = "warned"): Diagnostic => ({
  level: "warning",
  code: "x",
  message,
  path
});

describe("diagnosticsAt", () => {
  it("matches the path and paths under it, not siblings that share a prefix", () => {
    const found = diagnosticsAt(
      [warn("semantic.text"), warn("semantic.text.on"), warn("semantic.text-muted.on")],
      "semantic.text"
    );
    expect(found.map((d) => d.path)).toEqual(["semantic.text", "semantic.text.on"]);
  });
});

describe("itemStatus", () => {
  it("keeps the item's own check when the build has nothing worse", () => {
    expect(itemStatus({ status: "ok", label: "AAA" }, [], "size.button")).toEqual({
      status: "ok",
      statusLabel: "AAA"
    });
  });

  it("takes the build's message when it's worse", () => {
    const status = itemStatus(
      { status: "ok", label: "AAA" },
      [warn("semantic.link.on", "link on surface is 3.4:1")],
      "semantic.link"
    );
    expect(status).toEqual({ status: "warning", statusLabel: "link on surface is 3.4:1" });
  });

  it("keeps its own error over a build warning", () => {
    expect(
      itemStatus({ status: "error", label: "Off the grid" }, [warn("size.button")], "size.button")
        .statusLabel
    ).toBe("Off the grid");
  });
});

describe("worse / pickSelected", () => {
  it("ranks unchecked < ok < warning < error", () => {
    expect(worse("ok", "unchecked")).toBe("ok");
    expect(worse("warning", "error")).toBe("error");
  });

  it("falls back to the first item when ?item= is missing or stale", () => {
    expect(pickSelected("font.mono", ["font.sans", "font.mono"])).toBe("font.mono");
    expect(pickSelected("font.gone", ["font.sans"])).toBe("font.sans");
    expect(pickSelected(null, [])).toBeUndefined();
  });
});
