import type { ReactNode } from "react";

import { makeLayout, makeSemanticColor, makeSpace, makeText } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

const pageCSS = css`
  width: 100%;
  max-width: ${makeLayout("content-max-width")};
  margin: 0 auto;
  padding: ${makeSpace(24)} ${makeSpace(24)} ${makeSpace(64)};
  display: grid;
  gap: ${makeSpace(24)};
  align-content: start;
`;

const headerCSS = css`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${makeSpace(16)};
`;

const eyebrowCSS = css`
  ${makeText("label")};
  color: ${makeSemanticColor("text-muted")};
  margin-bottom: ${makeSpace(4)};
`;

const titleCSS = css`
  ${makeText("title")};
`;

const descriptionCSS = css`
  color: ${makeSemanticColor("text-muted")};
  margin-top: ${makeSpace(4)};
  max-width: ${makeLayout("prose-max-width")};
`;

const actionsCSS = css`
  display: flex;
  gap: ${makeSpace(8)};
`;

/** One screen's content column. */
export function Page({ children }: { children: ReactNode }) {
  return <div className={pageCSS}>{children}</div>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className={headerCSS}>
      <div>
        {eyebrow && <div className={eyebrowCSS}>{eyebrow}</div>}
        <h1 className={titleCSS}>{title}</h1>
        {description && <p className={descriptionCSS}>{description}</p>}
      </div>
      {actions && <div className={actionsCSS}>{actions}</div>}
    </header>
  );
}
