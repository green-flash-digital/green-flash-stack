import { makeSemanticColor } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import type { Issue } from "#domain/issue";
import { Card, CardBody, CardHeader } from "#ui/card";

const bodyCSS = css`
  white-space: pre-wrap;
`;

const emptyCSS = css`
  color: ${makeSemanticColor("text-muted")};
  font-style: italic;
`;

export function IssueDetailDescription({ issue }: { issue: Issue }) {
  return (
    <Card>
      <CardHeader title="Description" />
      <CardBody>
        {issue.body ? (
          <p className={bodyCSS}>{issue.body}</p>
        ) : (
          <p className={emptyCSS}>No description.</p>
        )}
      </CardBody>
    </Card>
  );
}
