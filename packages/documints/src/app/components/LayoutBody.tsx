import type { JSX } from "react";
import { forwardRef } from "react";

import { makeLayout, makeRem, makeResponsive } from "@documints/tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

export type LayoutBodyPropsNative = JSX.IntrinsicElements["main"];
export type LayoutBodyProps = LayoutBodyPropsNative;

/**
 * One column on phones and tablets: the sidebar and the table of contents
 * collapse into toggles stacked above the page (see LayoutBodyNav and
 * LayoutBodyTOC). The sidebar gets its own column from "laptop", the table of
 * contents from "desktop" - below that the content column would be too narrow
 * to read with both beside it.
 */
const layoutBodyStyles = css`
  display: grid;
  grid-area: layout-body;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto auto auto 1fr;
  grid-template-areas:
    "layout-sidebar"
    "layout-breadcrumb"
    "layout-toc"
    "layout-main";
  min-height: ${`calc(100vh - ${makeLayout("header-height")})`};
  max-width: ${makeLayout("max-width")};
  min-width: 0;
  margin: 0 auto;
  width: 100%;

  ${makeResponsive({ from: "laptop" })} {
    grid-template-columns: ${makeRem(300)} minmax(0, 1fr);
    grid-template-rows: auto auto 1fr;
    grid-template-areas:
      "layout-sidebar layout-breadcrumb"
      "layout-sidebar layout-toc"
      "layout-sidebar layout-main";
  }

  ${makeResponsive({ from: "desktop" })} {
    grid-template-columns: ${makeRem(300)} minmax(0, 1fr) ${makeRem(300)};
    grid-template-rows: auto 1fr;
    grid-template-areas:
      "layout-sidebar layout-breadcrumb layout-toc"
      "layout-sidebar layout-main layout-toc";
  }
`;

export const LayoutBody = forwardRef<HTMLElement, LayoutBodyProps>(function LayoutBody(
  { children, className, ...restProps },
  ref
) {
  return (
    <main {...restProps} className={classes(layoutBodyStyles, className)} ref={ref}>
      {children}
    </main>
  );
});
