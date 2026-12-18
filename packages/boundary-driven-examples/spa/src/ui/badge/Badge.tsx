import type { JSX } from "react";

import { makeLightDark, makeRadius, makeSpace, makeText } from "@boundary-driven/design-system";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

const badgeCSS = css`
  ${makeText("caption")};
  display: inline-flex;
  align-items: center;
  gap: ${makeSpace(4)};
  padding: 1px ${makeSpace(8)};
  border-radius: ${makeRadius("full")};
  font-weight: 500;
  white-space: nowrap;

  &[data-tone="neutral"] {
    background: ${makeLightDark("neutral-50", "neutral-700")};
    color: ${makeLightDark("neutral-700", "neutral-100")};
  }
  &[data-tone="primary"] {
    background: ${makeLightDark("primary-50", "primary-900")};
    color: ${makeLightDark("primary-700", "primary-100")};
  }
  &[data-tone="accent"] {
    background: ${makeLightDark("accent-50", "accent-900")};
    color: ${makeLightDark("accent-700", "accent-100")};
  }
  &[data-tone="success"] {
    background: ${makeLightDark("success-50", "success-900")};
    color: ${makeLightDark("success-700", "success-100")};
  }
  &[data-tone="warning"] {
    background: ${makeLightDark("warning-50", "warning-900")};
    color: ${makeLightDark("warning-800", "warning-100")};
  }
  &[data-tone="danger"] {
    background: ${makeLightDark("danger-50", "danger-900")};
    color: ${makeLightDark("danger-700", "danger-100")};
  }
`;

export type BadgeTone = "neutral" | "primary" | "accent" | "success" | "warning" | "danger";

export function Badge({
  tone = "neutral",
  className,
  ...rest
}: JSX.IntrinsicElements["span"] & { tone?: BadgeTone }) {
  return <span {...rest} data-tone={tone} className={classes(badgeCSS, className)} />;
}
