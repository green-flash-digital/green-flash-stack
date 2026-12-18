import type { ReactNode } from "react";

import {
  makeLightDark,
  makeRadius,
  makeSemanticColor,
  makeSpace,
  makeText
} from "@boundary-driven/design-system";
import { css } from "@linaria/core";

const spinnerCSS = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${makeSpace(8)};
  padding: ${makeSpace(24)};
  color: ${makeSemanticColor("text-muted")};
  ${makeText("caption")};

  &::before {
    content: "";
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2px solid currentColor;
    border-right-color: transparent;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(1turn);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation-duration: 2s;
    }
  }
`;

/** Something is loading. The label is announced, so make it specific. */
export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div className={spinnerCSS} role="status">
      {label}…
    </div>
  );
}

const emptyCSS = css`
  display: grid;
  justify-items: center;
  gap: ${makeSpace(8)};
  padding: ${makeSpace(48)} ${makeSpace(24)};
  text-align: center;
  color: ${makeSemanticColor("text-muted")};

  & h3 {
    ${makeText("heading")};
    color: ${makeSemanticColor("text")};
  }
`;

export function EmptyState({
  title,
  description,
  action
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={emptyCSS}>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

const errorCSS = css`
  display: grid;
  gap: ${makeSpace(4)};
  padding: ${makeSpace(12)} ${makeSpace(16)};
  border-radius: ${makeRadius("md")};
  background: ${makeLightDark("danger-50", "danger-900")};
  color: ${makeLightDark("danger-800", "danger-100")};
  ${makeText("body")};

  & strong {
    font-weight: 600;
  }
`;

/** Something failed. Say what, and what the person can do about it. */
export function ErrorMessage({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className={errorCSS} role="alert">
      <strong>{title}</strong>
      {children}
    </div>
  );
}
