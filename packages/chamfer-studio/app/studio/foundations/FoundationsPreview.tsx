/**
 * The foundations preview:
 *
 * - Text size (WCAG 1.4.4 Resize Text, AA): text styles and sizes are written
 *   in rem (px ÷ the root font size), so they follow the browser's text-size
 *   setting. Shown at the default (16px), large (20px) and very large (24px).
 *   A root font size other than 16 only works if the app sets
 *   `html { font-size: <n>% }`; a px value there would ignore the setting.
 * - The grid: every value the build checks, on or off it, and how many would
 *   be off on other grids.
 * - The prefix: the variables the build writes with it.
 */
import { cssVarName } from "@chamfer-css/core/runtime";
import {
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem,
  makeSpace
} from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { previewPageStyles } from "../contrast/ContrastUi";
import { InfoTip } from "../editor/InfoTip";
import { ItemLink } from "../editor/PreviewItem";
import { baseOf, onGrid, sizeTokens, spaceSteps } from "../space/space";
import { useStudio } from "../studio.context";
import { typographyOf } from "../typography/typography";

const styles = css`
  background: white;
  color: ${makeColor("neutral-dark")};

  h2 {
    margin: ${makeSpace(32)} 0 ${makeSpace(12)};
    font-size: ${makeRem(13)};
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.6;
  }

  .mono,
  code {
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }

  .warn {
    margin: 0 0 ${makeSpace(12)};
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border-radius: ${makeRem(6)};
    background: ${makeColor("warning", { opacity: 0.15 })};
    font-size: ${makeRem(13)};
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: ${makeRem(13)};
  }

  th,
  td {
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border-bottom: 1px solid ${makeColor("neutral", { opacity: 0.15 })};
    text-align: left;
  }

  th {
    font-weight: ${makeFontWeight("semi-bold")};
    font-size: ${makeRem(12)};
    opacity: 0.7;
  }

  td.num,
  th.num {
    text-align: right;
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }

  tr.current td {
    background: ${makeColor("primary", { opacity: 0.08 })};
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeSpace(8)};
  }

  .chip {
    display: inline-flex;
    gap: ${makeSpace(4)};
    padding: ${makeSpace(4)} ${makeSpace(8)};
    border-radius: ${makeRem(4)};
    font-size: ${makeRem(12)};
    background: ${makeColor("success-100")};
    color: ${makeColor("success-900")};
  }

  .chip.off {
    background: ${makeColor("danger", { opacity: 0.15 })};
    color: ${makeColor("danger")};
  }

  .group {
    margin: ${makeSpace(16)} 0 ${makeSpace(8)};
    font-size: ${makeRem(13)};
    font-weight: ${makeFontWeight("semi-bold")};
  }
`;

/** Browser text-size settings, in px: Chrome's and Firefox's default, large and very large. */
const TEXT_SETTINGS = [
  { label: "Default", px: 16 },
  { label: "Large", px: 20 },
  { label: "Very large", px: 24 }
];
const OTHER_GRIDS = [2, 4, 8, 16];

const round = (n: number) => Math.round(n * 10) / 10;

export function FoundationsPreview() {
  const { css: rootCss, draft, theme } = useStudio();
  if (!rootCss) return <p>Building…</p>;

  const prefix = draft.prefix ?? "";
  const { grid, fontSize } = baseOf(draft, theme);
  const { text } = typographyOf(draft, theme);
  const sizes = sizeTokens(rootCss, prefix, theme);
  const steps = spaceSteps(rootCss, prefix, theme);
  // Grid steps follow the grid; only exact values can fall off it.
  const exactSpace = draft.space !== undefined && "values" in draft.space;
  const checked = [
    ...(exactSpace ? steps.map((s) => ({ id: "space", name: `space ${s.name}`, px: s.px })) : []),
    ...sizes.map((s) => ({ id: `size.${s.name}`, name: s.name, px: s.px }))
  ];
  const offGrid = checked.filter((v) => !onGrid(v.px, grid));
  const grids = [...new Set([...OTHER_GRIDS, grid])].sort((a, b) => a - b);

  const rows = [
    ...Object.entries(text).map(([name, t]) => ({ id: `text.${name}`, name, px: t.size })),
    ...sizes.map((s) => ({ id: `size.${s.name}`, name: s.name, px: s.px }))
  ];
  const examples = [
    ["makeColor", "color"],
    ["makeSpace", "space"],
    ["makeSize", "size"],
    ["makeText", "text"]
  ]
    .map(([util, key]) => {
      const start = cssVarName(prefix, key, "");
      const found = rootCss.match(new RegExp(`(${start.replace(/[-]/g, "\\-")}[a-z0-9-]+)\\s*:`));
      return found ? { util, variable: found[1] } : undefined;
    })
    .filter((e) => e !== undefined);

  return (
    <div className={classes(previewPageStyles, styles)}>
      <p className="summary" style={{ marginTop: makeSpace(24) }}>
        1rem is {fontSize}px{fontSize === 16 ? ", the browser default" : ""}. {checked.length}{" "}
        values are checked against the {grid}px grid; {offGrid.length} are off it.
      </p>

      <h2>
        Text size{" "}
        <InfoTip label="Text size">
          Text styles and sizes are written in rem, so they follow the browser&apos;s text-size
          setting (WCAG 1.4.4 Resize Text). Each column is what someone with that setting sees.
        </InfoTip>
      </h2>
      {fontSize !== 16 && (
        <p className="warn">
          1rem is {fontSize}px here, but browsers default to 16px. Set{" "}
          <code>html {`{ font-size: ${round((fontSize / 16) * 100)}% }`}</code> in your app, or
          every rem value comes out {round(16 / fontSize)}× as big as you set it. Use a percentage,
          never px, or the browser&apos;s text-size setting stops working.
        </p>
      )}
      <table>
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col" className="num">
              Set
            </th>
            {TEXT_SETTINGS.map((s) => (
              <th key={s.px} scope="col" className="num">
                {s.label} ({s.px}px)
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <ItemLink id={row.id}>{row.name}</ItemLink>
              </td>
              <td className="num">
                {row.px}px = {Math.round((row.px / fontSize) * 1000) / 1000}rem
              </td>
              {TEXT_SETTINGS.map((s) => (
                // With html at fontSize/16 × 100%, 1rem is the setting × fontSize/16.
                <td key={s.px} className="num">
                  {round((row.px / fontSize) * s.px * (fontSize / 16))}px
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <h2>
        Grid{" "}
        <InfoTip label="Grid">
          Every value the build checks against the grid: sizes, and space when it&apos;s exact
          values (grid steps are multiples of the grid already).
        </InfoTip>
      </h2>
      {checked.length === 0 ? (
        <p>Nothing is checked against the grid yet: add a size, or use exact space values.</p>
      ) : (
        <div className="chips">
          {checked.map((v) => (
            <span key={v.id + v.name} className={classes("chip", { off: !onGrid(v.px, grid) })}>
              <ItemLink id={v.id}>{v.name}</ItemLink>
              <span className="mono">{v.px}px</span>
            </span>
          ))}
        </div>
      )}
      {checked.length > 0 && (
        <>
          <p className="group">On other grids</p>
          <table>
            <thead>
              <tr>
                <th scope="col">Grid</th>
                <th scope="col" className="num">
                  Off the grid
                </th>
              </tr>
            </thead>
            <tbody>
              {grids.map((g) => (
                <tr key={g} className={classes({ current: g === grid })}>
                  <td>
                    {g}px{g === grid ? " (yours)" : ""}
                  </td>
                  <td className="num">
                    {checked.filter((v) => !onGrid(v.px, g)).length} of {checked.length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h2>
        Prefix{" "}
        <InfoTip label="Prefix">Variables the build writes, each starting with the prefix.</InfoTip>
      </h2>
      <table>
        <tbody>
          {examples.map((e) => (
            <tr key={e.util}>
              <td>
                <code>{e.util}</code>
              </td>
              <td>
                <code>{e.variable}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
