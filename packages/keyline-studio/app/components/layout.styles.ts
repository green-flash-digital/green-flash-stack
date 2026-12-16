import { css } from "@linaria/core";
import { makeRem } from "@keylinejs/studio-tokens";

export const layoutSidebarStyles = css`
  border-right: 1px solid #ededed;
`;

export const layoutSidebarSectionStyles = css`
  padding: 0 ${makeRem(8)};
`;
