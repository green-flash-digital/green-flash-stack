import type { JSX, ReactNode } from "react";

import { makeRadius, makeSemanticColor, makeSpace, makeText } from "@boundary-driven/design-system";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

const cardCSS = css`
  background: ${makeSemanticColor("surface")};
  border: 1px solid ${makeSemanticColor("border")};
  border-radius: ${makeRadius("lg")};
  overflow: hidden;
`;

const headerCSS = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${makeSpace(12)};
  padding: ${makeSpace(12)} ${makeSpace(16)};
  border-bottom: 1px solid ${makeSemanticColor("border")};
`;

const titleCSS = css`
  ${makeText("heading")};
`;

const bodyCSS = css`
  padding: ${makeSpace(16)};
`;

export function Card({ className, ...rest }: JSX.IntrinsicElements["section"]) {
  return <section {...rest} className={classes(cardCSS, className)} />;
}

export function CardHeader({ title, actions }: { title: ReactNode; actions?: ReactNode }) {
  return (
    <header className={headerCSS}>
      <h2 className={titleCSS}>{title}</h2>
      {actions}
    </header>
  );
}

export function CardBody({ className, ...rest }: JSX.IntrinsicElements["div"]) {
  return <div {...rest} className={classes(bodyCSS, className)} />;
}
