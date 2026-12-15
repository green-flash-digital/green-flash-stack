/** A util with no CSS variables and no values: `makeTruncate(2)` */
import { defineUtil } from "@chamfer-css/core/runtime";

export default defineUtil({
  name: "truncate",
  toVars: () => ({}),
  toUtil:
    () =>
    (lines = 1) =>
      lines === 1
        ? "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
        : `display: -webkit-box; -webkit-line-clamp: ${lines}; -webkit-box-orient: vertical; overflow: hidden;`
});
