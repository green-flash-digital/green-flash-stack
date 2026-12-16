/** A util with `toData`: `makeGutter(2)` → `8px` on a 4px grid */
import { defineUtil } from "@chamfer-css/core";

export default defineUtil({
  name: "gutter",
  toVars: () => ({}),
  toData: ({ base }) => ({ grid: base.grid }),
  toUtil:
    (_vars, { data }) =>
    (steps: number) => {
      // @ts-expect-error: data is typed by what toData returned
      void data.fontSize;
      return `${steps * data.grid}px`;
    }
});
