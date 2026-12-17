import type { FC, ReactNode } from "react";

import { css } from "@linaria/core";

/**
 * The layout-body cell for a page documints doesn't lay out itself (the
 * `home: true` page). A plain block, so the page's own root lays out in
 * normal flow: as a direct grid item, a root with `margin: 0 auto` and a
 * max-width (the usual centered page) stops stretching to the column and
 * shrink-wraps to its content instead - a long code line then widens the
 * whole page past the viewport.
 */
const layoutPageStyles = css`
  grid-area: layout-body;
  min-width: 0;
`;

export const LayoutPage: FC<{ children: ReactNode }> = ({ children }) => {
  return <div className={layoutPageStyles}>{children}</div>;
};
