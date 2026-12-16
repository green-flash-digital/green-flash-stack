import { produce } from "immer";
import { describe, expect, it } from "vitest";

import {
  addLayer,
  layerCheck,
  layersOf,
  moveLayer,
  removeLayer,
  renameLayer,
  zIndexOf
} from "../layers/layers";
import type { TokensDraft } from "../studio.compile";

const draft = { prefix: "x", layer: ["dropdown", "modal", "tooltip"] } as TokensDraft;

describe("layer edits", () => {
  it("adds, renames, moves and removes, keeping the order", () => {
    const next = produce(draft, (d) => {
      addLayer(d, "toast");
      renameLayer(d, "dropdown", "menu");
      moveLayer(d, "toast", -1);
      moveLayer(d, "menu", -1); // already lowest: stays
      removeLayer(d, "modal");
    });
    expect(layersOf(next)).toEqual(["menu", "toast", "tooltip"]);
  });
});

describe("zIndexOf", () => {
  it("puts each layer 100 above the last", () => {
    expect(zIndexOf(layersOf(draft), "dropdown")).toBe(100);
    expect(zIndexOf(layersOf(draft), "tooltip")).toBe(300);
  });
});

describe("layerCheck", () => {
  it("warns when a tooltip is under a modal", () => {
    expect(layerCheck("tooltip", ["tooltip", "modal"]).status).toBe("warning");
    expect(layerCheck("tooltip", ["modal", "tooltip"]).status).toBe("ok");
  });

  it("warns when a modal is under its backdrop", () => {
    expect(layerCheck("modal", ["modal", "overlay"]).label).toMatch(/backdrop/);
  });

  it("checks only pairs that are both listed", () => {
    expect(layerCheck("tooltip", ["tooltip", "dropdown"]).status).toBe("ok");
  });
});
