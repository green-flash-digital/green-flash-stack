import type { JSX } from "react";
import { forwardRef } from "react";

import { makeColor, makeLayout, makeRem } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

export type LayoutConfigSectionControlsPropsNative = JSX.IntrinsicElements["article"];
export type LayoutConfigSectionControlsProps = LayoutConfigSectionControlsPropsNative;

const styles = css`
  padding: 0 ${makeLayout("gutters")};
  padding-bottom: ${makeLayout("gutters")};
  border-right: ${makeRem(1)} solid ${makeColor("neutral-light", { opacity: 0.2 })};
  background-color: #fafafa;
`;

export const LayoutConfigSectionControls = forwardRef<
  HTMLElement,
  LayoutConfigSectionControlsProps
>(function LayoutConfigSectionControls({ children, className, ...restProps }, ref) {
  return (
    <article {...restProps} className={classes(styles, className)} ref={ref}>
      {children}
    </article>
  );
});
