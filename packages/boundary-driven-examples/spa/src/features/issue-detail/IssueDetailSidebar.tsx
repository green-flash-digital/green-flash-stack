import { makeSemanticColor, makeSpace, makeText } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  ISSUE_TYPES,
  updateIssue,
  type Issue,
  type IssueChanges
} from "#domain/issue";
import { peopleQuery } from "#domain/person";
import { PersonChip } from "#features/person";
import { useGet, useMutate } from "#platform/data";
import { Card, CardBody } from "#ui/card";
import { ErrorMessage } from "#ui/feedback";
import { Field, Select } from "#ui/field";

const bodyCSS = css`
  display: grid;
  gap: ${makeSpace(16)};
`;

const factsCSS = css`
  display: grid;
  gap: ${makeSpace(8)};
  margin: 0;
  padding-top: ${makeSpace(16)};
  border-top: 1px solid ${makeSemanticColor("border")};
  ${makeText("caption")};

  & dt {
    color: ${makeSemanticColor("text-muted")};
  }
  & dd {
    margin: 0 0 ${makeSpace(4)};
  }
`;

const UNASSIGNED = "unassigned";
const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

/** The editable fields. Each change saves straight away. */
export function IssueDetailSidebar({ issue }: { issue: Issue }) {
  const update = useMutate(updateIssue);
  const { data: people = [] } = useGet(peopleQuery());
  const save = (changes: IssueChanges) => update.mutate({ issueId: issue.id, changes });

  return (
    <Card>
      <CardBody className={bodyCSS}>
        <Field label="Status">
          <Select
            value={issue.status}
            options={ISSUE_STATUSES}
            onValueChange={(status) => save({ status })}
            disabled={update.isPending}
          />
        </Field>
        <Field label="Priority">
          <Select
            value={issue.priority}
            options={ISSUE_PRIORITIES}
            onValueChange={(priority) => save({ priority })}
            disabled={update.isPending}
          />
        </Field>
        <Field label="Type">
          <Select
            value={issue.type}
            options={ISSUE_TYPES}
            onValueChange={(type) => save({ type })}
            disabled={update.isPending}
          />
        </Field>
        <Field label="Assignee">
          <Select
            value={issue.assigneeId ?? UNASSIGNED}
            options={[
              { value: UNASSIGNED, label: "Unassigned" },
              ...people.map((p) => ({ value: p.id, label: p.name }))
            ]}
            onValueChange={(id) => save({ assigneeId: id === UNASSIGNED ? null : id })}
            disabled={update.isPending}
          />
        </Field>
        {update.error && <ErrorMessage title="Couldn't save">{update.error.message}</ErrorMessage>}
        <dl className={factsCSS}>
          <dt>Reporter</dt>
          <dd>
            <PersonChip personId={issue.reporterId} />
          </dd>
          <dt>Created</dt>
          <dd>{date.format(issue.createdAt)}</dd>
          <dt>Updated</dt>
          <dd>{date.format(issue.updatedAt)}</dd>
        </dl>
      </CardBody>
    </Card>
  );
}
