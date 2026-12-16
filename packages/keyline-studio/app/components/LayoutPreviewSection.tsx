import type { ReactNode } from "react";

import { css } from "@linaria/core";
import { makeLayout, makeRem } from "@keylinejs/studio-tokens";

const styles = css`
  padding: ${makeLayout("gutters")};

  h4 {
    font-size: ${makeRem(14)};
    margin-top: 0;
  }
`;

export function LayoutPreviewSection({ children, title }: { children: ReactNode; title: string }) {
  return (
    <div className={styles}>
      <h4>{title}</h4>
      {children}
    </div>
  );
}
