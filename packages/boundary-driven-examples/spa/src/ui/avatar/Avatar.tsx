import type { CSSProperties, JSX } from "react";

import { makeFontWeight, makeRem, makeSize } from "@boundary-driven/design-system";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

const avatarCSS = css`
  --avatar-size: ${makeSize("avatar")};
  display: inline-grid;
  place-items: center;
  flex: none;
  width: var(--avatar-size);
  height: var(--avatar-size);
  border-radius: 50%;
  background: oklch(0.55 0.15 var(--avatar-hue));
  color: white;
  font-size: calc(var(--avatar-size) * 0.4);
  font-weight: ${makeFontWeight("semi-bold")};
  line-height: 1;
  user-select: none;

  &[data-size="sm"] {
    --avatar-size: ${makeSize("avatar-sm")};
  }
  &[data-size="lg"] {
    --avatar-size: ${makeRem(56)};
  }
  &[data-empty] {
    background: transparent;
    border: 1px dashed currentColor;
    opacity: 0.5;
  }
`;

/**
 * Initials on a colored circle. It knows nothing about people: callers pass
 * the initials and a hue.
 */
export function Avatar({
  initials,
  hue = 0,
  size = "md",
  label,
  className,
  style,
  ...rest
}: Omit<JSX.IntrinsicElements["span"], "children"> & {
  initials?: string;
  hue?: number;
  size?: "sm" | "md" | "lg";
  /** Accessible name, e.g. the person's name. */
  label: string;
}) {
  return (
    <span
      {...rest}
      role="img"
      aria-label={label}
      data-size={size}
      data-empty={initials ? undefined : ""}
      className={classes(avatarCSS, className)}
      style={{ ...style, "--avatar-hue": hue } as CSSProperties}
    >
      {initials}
    </span>
  );
}
