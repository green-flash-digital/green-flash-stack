/**
 * A phrase in running text, set bold in the brand's purple: for the one line a
 * reader should take away from a page.
 */
import type { ReactNode } from "react";

import { makeColor, makeFontWeight } from "@documints/tokens";
import { css } from "@linaria/core";

const highlightStyles = css`
  font-weight: ${makeFontWeight("bold")};
  color: ${makeColor("secondary-700")};
`;

export function Highlight({ children }: { children: ReactNode }) {
  return <strong className={highlightStyles}>{children}</strong>;
}
