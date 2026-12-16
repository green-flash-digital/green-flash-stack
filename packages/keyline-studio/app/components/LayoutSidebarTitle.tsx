import type { ReactNode } from "react";

import { css } from "@linaria/core";
import { makeColor, makeRem } from "@keylinejs/studio-tokens";

const styles = css`
  padding: ${makeRem(8)} ${makeRem(12)};
  font-size: ${makeRem(14)};
  color: ${makeColor("neutral")};
  margin: 0;
  margin-bottom: ${makeRem(4)};
`;

export function LayoutSidebarTitle({ children }: { children: ReactNode }) {
  return <h2 className={styles}>{children}</h2>;
}
