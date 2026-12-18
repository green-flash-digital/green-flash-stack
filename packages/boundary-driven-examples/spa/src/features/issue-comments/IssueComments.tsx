import { makeReset, makeSemanticColor, makeSpace, makeText } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { commentsQuery } from "#domain/comment";
import { PersonChip } from "#features/person";
import { useGet } from "#platform/data";
import { Card, CardBody, CardHeader } from "#ui/card";
import { EmptyState, ErrorMessage, Loading } from "#ui/feedback";

import { IssueCommentsComposer } from "./IssueCommentsComposer.tsx";

const listCSS = css`
  ${makeReset("ul")};
  display: grid;
  gap: ${makeSpace(16)};
`;

const commentCSS = css`
  display: grid;
  gap: ${makeSpace(4)};
`;

const metaCSS = css`
  display: flex;
  align-items: center;
  gap: ${makeSpace(8)};
  ${makeText("caption")};
  color: ${makeSemanticColor("text-muted")};
`;

const bodyCSS = css`
  padding-left: ${makeSpace(28)};
  white-space: pre-wrap;
`;

const when = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

/** An issue's discussion, oldest first, with a composer at the bottom. */
export function IssueComments({ issueId }: { issueId: string }) {
  const comments = useGet(commentsQuery(issueId));

  return (
    <Card>
      <CardHeader title={`Comments${comments.data ? ` (${comments.data.length})` : ""}`} />
      <CardBody>
        {comments.isPending ? (
          <Loading label="Loading comments" />
        ) : comments.error ? (
          <ErrorMessage title="Couldn't load comments">{comments.error.message}</ErrorMessage>
        ) : comments.data.length === 0 ? (
          <EmptyState title="No comments yet" description="Start the conversation below." />
        ) : (
          <ul className={listCSS}>
            {comments.data.map((comment) => (
              <li key={comment.id} className={commentCSS}>
                <div className={metaCSS}>
                  <PersonChip personId={comment.authorId} />
                  <time dateTime={comment.createdAt.toISOString()}>
                    {when.format(comment.createdAt)}
                  </time>
                </div>
                <p className={bodyCSS}>{comment.body}</p>
              </li>
            ))}
          </ul>
        )}
        <IssueCommentsComposer issueId={issueId} />
      </CardBody>
    </Card>
  );
}
