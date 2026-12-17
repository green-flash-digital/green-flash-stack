import type { JSX } from "react";
import { forwardRef } from "react";

import { makeColor, makeFontFamily, makeLayout, makeRem } from "@documints/tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

export const bodyStyles = css`
  font-family: ${makeFontFamily("sans")};
  margin: 0;

  display: grid;
  min-height: 100vh;
  margin: 0 auto;
  grid-template-rows: ${makeLayout("header-height")} auto;
  /* minmax(0, ...) rather than 1fr (= minmax(auto, 1fr)): otherwise the
  track grows to the content's min-content width - a long code line or the
  docs body's fixed sidebar columns - and widens the header with it */
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    "layout-header"
    "layout-body";

  pre {
    padding: ${makeRem(20)};
    overflow-x: auto;
    border-radius: ${makeRem(8)};
    font-size: ${makeRem(12)};

    .line {
      line-height: 1.5;
    }
  }

  .code-block {
    position: relative;
  }

  .copy-code-button {
    position: absolute;
    top: ${makeRem(8)};
    right: ${makeRem(8)};
    padding: ${makeRem(4)} ${makeRem(8)};
    font-size: ${makeRem(12)};
    border-radius: ${makeRem(4)};
    border: ${makeRem(1)} solid ${makeColor("neutral-50", { opacity: 0.3 })};
    background: ${makeColor("background")};
    color: ${makeColor("neutral")};
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.15s ease-in-out;

    &:hover {
      color: ${makeColor("primary")};
      border-color: ${makeColor("primary")};
    }
  }

  .code-block:hover .copy-code-button,
  .copy-code-button:focus-visible {
    opacity: 1;
  }

  background: ${makeColor("neutral-50", { opacity: 0.12 })};
`;

export type LayoutPropsNative = JSX.IntrinsicElements["div"];
export type LayoutProps = LayoutPropsNative;

export const Layout = forwardRef<HTMLDivElement, LayoutProps>(function Layout(
  { children, className, ...restProps },
  ref
) {
  return (
    <div {...restProps} className={classes(bodyStyles, className)} ref={ref}>
      {children}
    </div>
  );
});
