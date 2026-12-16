import type { JSX } from "react";
import { forwardRef } from "react";

import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";
import { makeSpace, makeRem } from "@keylinejs/studio-tokens";

export type InputSectionPropsNative = JSX.IntrinsicElements["div"];
export type InputSectionPropsCustom = {
  /**
   * An optional size for the spacing between input sections
   * @default normal
   */
  dxSize?: "dense" | "normal";
};
export type InputSectionProps = InputSectionPropsNative & InputSectionPropsCustom;

const styles = css`
  &.normal {
    & + & {
      margin-top: ${makeSpace(32)};
    }
  }
  &.dense {
    & + & {
      margin-top: ${makeSpace(24)};
    }
  }
`;

export const InputSection = forwardRef<HTMLDivElement, InputSectionProps>(function InputSection(
  { children, className, dxSize = "normal", ...restProps },
  ref
) {
  return (
    <div {...restProps} className={classes(styles, className, dxSize)} ref={ref}>
      {children}
    </div>
  );
});
