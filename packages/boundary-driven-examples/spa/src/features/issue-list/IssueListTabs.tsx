import {
  makeFontWeight,
  makeSemanticColor,
  makeSpace,
  makeText
} from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { isIssueOpen, type Issue } from "#domain/issue";

export type IssueListTab = "open" | "done" | "all";

const TABS: { value: IssueListTab; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "done", label: "Closed" },
  { value: "all", label: "All" }
];

export const selectIssuesForTab = (tab: IssueListTab) => (issues: Issue[]) =>
  tab === "all"
    ? issues
    : issues.filter((issue) => (tab === "open" ? isIssueOpen(issue) : !isIssueOpen(issue)));

const tabsCSS = css`
  display: flex;
  gap: ${makeSpace(4)};
  padding: ${makeSpace(8)} ${makeSpace(12)};
  border-bottom: 1px solid ${makeSemanticColor("border")};
  background: ${makeSemanticColor("surface-sunken")};
`;

const tabCSS = css`
  ${makeText("label")};
  display: inline-flex;
  gap: ${makeSpace(8)};
  padding: ${makeSpace(4)} ${makeSpace(12)};
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: ${makeSemanticColor("text-muted")};
  cursor: pointer;

  &[aria-selected="true"] {
    background: ${makeSemanticColor("surface")};
    color: ${makeSemanticColor("text")};
    box-shadow: 0 0 0 1px ${makeSemanticColor("border")};
  }

  & span {
    font-weight: ${makeFontWeight("regular")};
    color: ${makeSemanticColor("text-muted")};
  }
`;

export function IssueListTabs({
  value,
  onChange,
  issues
}: {
  value: IssueListTab;
  onChange: (tab: IssueListTab) => void;
  issues: Issue[] | undefined;
}) {
  return (
    <div className={tabsCSS} role="tablist" aria-label="Filter issues">
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          className={tabCSS}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
          {issues && <span>{selectIssuesForTab(tab.value)(issues).length}</span>}
        </button>
      ))}
    </div>
  );
}
