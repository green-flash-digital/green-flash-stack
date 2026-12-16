/**
 * The radius preview: each radius on the things it rounds, at real size and
 * with the build's own variables (so themes show): a button at each of your
 * sizes, an input, a card, and the button with a focus ring, which follows
 * the corner in current browsers.
 */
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
import { ItemLink, PreviewItem } from "../editor/PreviewItem";
import { sizeTokens } from "../space/space";
import { useStudio } from "../studio.context";
import { radiusTokens } from "./radius";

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

  .row {
    display: grid;
    grid-template-columns: ${makeRem(120)} 1fr;
    gap: ${makeSpace(16)};
    align-items: center;
    padding: ${makeSpace(16)} 0;
    border-bottom: 1px solid ${makeColor("neutral", { opacity: 0.12 })};
  }

  .name {
    display: grid;
    gap: ${makeRem(2)};
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};

    strong {
      font-size: ${makeRem(13)};
    }
  }

  .samples {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${makeSpace(16)};
  }

  .button {
    display: inline-flex;
    align-items: center;
    padding: 0 ${makeSpace(16)};
    background: ${makeColor("primary")};
    color: white;
    font-size: ${makeRem(14)};
    font-weight: ${makeFontWeight("semi-bold")};
  }

  .focus {
    outline: 2px solid ${makeColor("primary-700")};
    outline-offset: 2px;
  }

  .input {
    display: inline-flex;
    align-items: center;
    width: ${makeRem(160)};
    height: ${makeRem(36)};
    padding: 0 ${makeSpace(12)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.5 })};
    font-size: ${makeRem(14)};
    color: ${makeColor("neutral", { opacity: 0.8 })};
  }

  .card {
    width: ${makeRem(160)};
    height: ${makeRem(96)};
    padding: ${makeSpace(12)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.25 })};
    background: ${makeColor("neutral", { opacity: 0.04 })};
    font-size: ${makeRem(12)};
  }
`;

export function RadiusPreview() {
  const { css: rootCss, draft, theme } = useStudio();
  if (!rootCss) return <p>Building…</p>;
  const prefix = draft.prefix ?? "";
  const radii = radiusTokens(rootCss, prefix, theme);
  const sizes = sizeTokens(rootCss, prefix, theme);
  const heights = sizes.length > 0 ? sizes : [{ name: "40px", px: 40, pxVar: "", remVar: "" }];

  if (radii.length === 0) return <p>Add a radius to see it here.</p>;

  return (
    <div className={classes(previewPageStyles, styles)}>
      <p className="summary" style={{ marginTop: makeSpace(24) }}>
        {radii.length} radii, on {sizes.length > 0 ? "a button at each of your sizes" : "a button"},
        an input and a card.
      </p>
      <h2>
        Radii{" "}
        <InfoTip label="Radii">
          Each radius at real size, from the build&apos;s variables, so a theme&apos;s radii show
          when you pick it. The last button has a focus ring: outlines follow the corner, so a
          rounded control keeps a rounded ring.
        </InfoTip>
      </h2>
      {radii.map((r) => {
        const radius = `var(${r.cssVar})`;
        return (
          <PreviewItem key={r.name} id={`radius.${r.name}`} className="row">
            <span className="name">
              <strong>
                <ItemLink id={`radius.${r.name}`}>{r.name}</ItemLink>
              </strong>
              <span>{parseFloat(r.value) >= 9999 ? "pill" : r.value}</span>
            </span>
            <div className="samples">
              {heights.map((h) => (
                <span
                  key={h.name}
                  className="button"
                  style={{ height: h.px, borderRadius: radius }}
                  title={`${h.name}: ${h.px}px tall`}
                >
                  {h.px}px
                </span>
              ))}
              <span className="input" style={{ borderRadius: radius }}>
                Input
              </span>
              <span className="card" style={{ borderRadius: radius }}>
                Card
              </span>
              <span
                className="button focus"
                style={{ height: heights[0].px, borderRadius: radius }}
                title="With a focus ring"
              >
                Focused
              </span>
            </div>
          </PreviewItem>
        );
      })}
    </div>
  );
}
