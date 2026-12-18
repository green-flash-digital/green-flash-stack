import { currentPersonQuery, personFirstName } from "#domain/person";
import { IssueCreateButton } from "#features/issue-create";
import { IssueList } from "#features/issue-list";
import { useGet } from "#platform/data";
import { PageHeader } from "#ui/page";

/**
 * The signed-in person's assigned issues. It's IssueList with one filter
 * filled in: a feature composing another feature's component, not its hooks.
 */
export function MyIssues() {
  const { data: me } = useGet(currentPersonQuery());

  return (
    <>
      <PageHeader
        eyebrow={me ? `Hi, ${personFirstName(me)}` : undefined}
        title="My issues"
        description="Issues assigned to you across every project."
        actions={<IssueCreateButton />}
      />
      <IssueList
        filters={{ assigneeId: me?.id }}
        shouldLoad={Boolean(me)}
        emptyTitle="Nothing assigned to you"
      />
    </>
  );
}
