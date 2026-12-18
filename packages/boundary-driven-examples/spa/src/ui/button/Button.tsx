import type { JSX } from "react";

import {
  makeFontWeight,
  makeRadius,
  makeRem,
  makeReset,
  makeSemanticColor,
  makeSize,
  makeSpace,
  makeText,
  makeTransition
} from "@boundary-driven/design-system";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

const buttonCSS = css`
  ${makeReset("button")};
  ${makeText("label")};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${makeSpace(8)};
  height: ${makeSize("control")};
  padding: 0 ${makeSpace(16)};
  border-radius: ${makeRadius("md")};
  border: 1px solid transparent;
  font-weight: ${makeFontWeight("medium")};
  white-space: nowrap;
  cursor: pointer;
  transition: ${makeTransition(["background-color", "border-color", "color"], "fast", "standard")};

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &[data-variant="primary"] {
    background: ${makeSemanticColor("interactive")};
    color: ${makeSemanticColor("on-interactive")};

    &:hover:not(:disabled) {
      background: ${makeSemanticColor("interactive-hover")};
    }
  }

  &[data-variant="secondary"] {
    background: ${makeSemanticColor("surface")};
    border-color: ${makeSemanticColor("border")};
    color: ${makeSemanticColor("text")};

    &:hover:not(:disabled) {
      background: ${makeSemanticColor("surface-sunken")};
    }
  }

  &[data-variant="ghost"] {
    background: transparent;
    color: ${makeSemanticColor("text-muted")};

    &:hover:not(:disabled) {
      background: ${makeSemanticColor("surface-sunken")};
      color: ${makeSemanticColor("text")};
    }
  }

  &[data-size="sm"] {
    height: ${makeSize("control-sm")};
    padding: 0 ${makeSpace(12)};
    font-size: ${makeRem(12)};
  }
`;

export type ButtonProps = JSX.IntrinsicElements["button"] & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
};

export function Button({
  variant = "secondary",
  size = "md",
  type = "button",
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      data-variant={variant}
      data-size={size}
      className={classes(buttonCSS, className)}
    />
  );
}
