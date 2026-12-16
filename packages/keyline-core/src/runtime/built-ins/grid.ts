import type { Config, UtilProblem } from "../define.js";

/** Size and space values must sit on the grid (base.gridCheck says how strictly). */
export function checkGrid(config: Config, entries: [path: string, px: number][]): UtilProblem[] {
  const { grid, gridCheck } = config.base;
  if (gridCheck === "off") return [];
  return entries
    .filter(([, px]) => px % grid !== 0)
    .map(([path, px]) => {
      const below = Math.floor(px / grid) * grid;
      const nearest = below > 0 ? `${below}px or ${below + grid}px` : `${grid}px`;
      return {
        level: gridCheck === "error" ? ("error" as const) : ("warning" as const),
        code: "off-grid",
        message:
          gridCheck === "error"
            ? `${px}px isn't a multiple of the ${grid}px grid; use ${nearest}, or set base.gridCheck to "warn" or "off".`
            : `${px}px isn't a multiple of the ${grid}px grid; ${nearest} would be.`,
        path
      };
    });
}
