/**
 * The layers preview: the stack, highest in front; each layer's z-index and
 * makeLayer call; and what z-index can't do:
 *
 * - The browser's top layer (`<dialog>` opened with showModal(), popovers)
 *   sits above every z-index, whatever the order here.
 * - WCAG 2.4.11 Focus Not Obscured (AA): a sticky or fixed layer must not
 *   hide the element that has keyboard focus. `scroll-padding` on the
 *   scrolling element keeps focused elements clear of a sticky header.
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
import { useStudio } from "../studio.context";
import { layerCheck, layersOf, zIndexOf } from "./layers";

const OFFSET = 48;
const CARD_HEIGHT = 64;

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

  code,
  .mono {
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }

  /* The stack: each layer a card, offset so the order shows. */
  .stack {
    position: relative;
  }

  .layer {
    position: absolute;
    display: grid;
    align-content: start;
    gap: ${makeRem(2)};
    width: ${makeRem(220)};
    height: ${makeRem(CARD_HEIGHT)};
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.3 })};
    border-radius: ${makeRem(8)};
    background: white;
    box-shadow: 0 ${makeRem(2)} ${makeRem(8)} ${makeColor("neutral", { opacity: 0.15 })};
    font-size: ${makeRem(13)};

    strong {
      font-weight: ${makeFontWeight("semi-bold")};
    }

    &.warn {
      border-color: ${makeColor("warning")};
      border-width: 2px;
    }
  }

  .top-layer {
    border-style: dashed;
    background: ${makeColor("neutral", { opacity: 0.04 })};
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
    vertical-align: top;
  }

  th {
    font-weight: ${makeFontWeight("semi-bold")};
    font-size: ${makeRem(12)};
    opacity: 0.7;
  }

  .note {
    display: block;
    margin-top: ${makeSpace(4)};
    font-size: ${makeRem(12)};
    color: ${makeColor("neutral-dark")};
  }

  ul.warnings {
    margin-top: ${makeSpace(16)};
    color: ${makeColor("neutral-dark")};
  }

  ul.notes {
    margin: 0;
    padding-left: ${makeSpace(16)};
    font-size: ${makeRem(13)};
    line-height: 1.5;

    li + li {
      margin-top: ${makeSpace(8)};
    }
  }
`;

const STICKY = /sticky|header|footer|fixed|nav/;

export function LayersPreview() {
  const { draft } = useStudio();
  const layers = layersOf(draft);
  if (layers.length === 0) return <p>Add a layer to see the stack here.</p>;

  const warnings = layers.filter((n) => layerCheck(n, layers).status !== "ok");
  const sticky = layers.filter((n) => STICKY.test(n));
  const stackHeight = CARD_HEIGHT + OFFSET * layers.length + 8;

  return (
    <div className={classes(previewPageStyles, styles)}>
      <p className="summary" style={{ marginTop: makeSpace(24) }}>
        {layers.length} layers, z-index {zIndexOf(layers, layers[0])} to{" "}
        {zIndexOf(layers, layers[layers.length - 1])}.{" "}
        {warnings.length === 0
          ? "Nothing that needs to show is under something that hides it."
          : `${warnings.length} ${warnings.length === 1 ? "layer is" : "layers are"} under something that would hide ${warnings.length === 1 ? "it" : "them"}.`}
      </p>

      <h2>
        Stack{" "}
        <InfoTip label="Stack">
          Each layer as a card, lowest at the back. A dashed card is the browser&apos;s top layer (a
          dialog opened with showModal(), a popover): it sits above every z-index.
        </InfoTip>
      </h2>
      <div className="stack" style={{ height: makeRem(stackHeight) }}>
        {layers.map((name, i) => {
          const check = layerCheck(name, layers);
          return (
            <PreviewItem
              key={name}
              id={`layer.${name}`}
              className={classes("layer", { warn: check.status !== "ok" })}
              style={{
                left: makeRem(i * OFFSET * 2),
                top: makeRem(i * OFFSET),
                zIndex: i + 1
              }}
            >
              <strong>
                <ItemLink id={`layer.${name}`}>{name}</ItemLink>
              </strong>
              <span className="mono">z-index {zIndexOf(layers, name)}</span>
            </PreviewItem>
          );
        })}
        <div
          className="layer top-layer"
          style={{
            left: makeRem(layers.length * OFFSET * 2),
            top: makeRem(layers.length * OFFSET),
            zIndex: layers.length + 1
          }}
        >
          <strong>top layer</strong>
          <span className="mono">dialog, popover</span>
        </div>
      </div>

      {warnings.length > 0 && (
        <ul className="notes warnings">
          {warnings.map((name) => (
            <li key={name}>
              <ItemLink id={`layer.${name}`}>{name}</ItemLink>: {layerCheck(name, layers).label}
            </li>
          ))}
        </ul>
      )}

      <h2>
        In code <InfoTip label="In code">The makeLayer call for each layer, highest first.</InfoTip>
      </h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Layer</th>
            <th scope="col">z-index</th>
            <th scope="col">makeLayer</th>
          </tr>
        </thead>
        <tbody>
          {[...layers].reverse().map((name) => (
            <tr key={name}>
              <td>
                <ItemLink id={`layer.${name}`}>{name}</ItemLink>
              </td>
              <td className="mono">{zIndexOf(layers, name)}</td>
              <td>
                <code>{`z-index: \${makeLayer("${name}")}`}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>
        Keep in mind{" "}
        <InfoTip label="Keep in mind">What an order of z-indexes can&apos;t do for you.</InfoTip>
      </h2>
      <ul className="notes">
        <li>
          <strong>Focus can&apos;t be hidden (WCAG 2.4.11, AA).</strong>{" "}
          {sticky.length > 0
            ? `Your ${sticky.join(" and ")} ${sticky.length === 1 ? "layer stays" : "layers stay"}`
            : "A sticky header or footer stays"}{" "}
          on screen as the page scrolls, so it can cover the element someone tabs to. Set{" "}
          <code>scroll-padding-top</code> (and <code>-bottom</code>) on the scrolling element to its
          height.
        </li>
        <li>
          <strong>The top layer beats every z-index.</strong> A <code>&lt;dialog&gt;</code> opened
          with <code>showModal()</code> and popovers sit above all of these, and focus moves into
          the dialog for you; a modal built from a z-index alone has to trap focus itself.
        </li>
        <li>
          <strong>z-index only compares siblings.</strong> A layer inside an element that makes a
          new stacking context (transform, opacity, filter, its own z-index) can&apos;t rise above
          that element&apos;s neighbors, whatever its number.
        </li>
      </ul>
    </div>
  );
}
