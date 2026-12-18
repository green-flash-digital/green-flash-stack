import { useState, type FormEvent } from "react";

import { makeSemanticColor, makeSpace } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { addComment } from "#domain/comment";
import { useMutate } from "#platform/data";
import { Button } from "#ui/button";
import { Field, TextArea } from "#ui/field";

const formCSS = css`
  display: grid;
  gap: ${makeSpace(8)};
  margin-top: ${makeSpace(16)};
  padding-top: ${makeSpace(16)};
  border-top: 1px solid ${makeSemanticColor("border")};
`;

const actionsCSS = css`
  display: flex;
  justify-content: flex-end;
`;

export function IssueCommentsComposer({ issueId }: { issueId: string }) {
  const [body, setBody] = useState("");
  const comment = useMutate(addComment);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const text = body.trim();
    if (!text) return;
    comment.mutate({ issueId, body: text }, { onSuccess: () => setBody("") });
  }

  return (
    <form className={formCSS} onSubmit={handleSubmit}>
      <Field label="Add a comment" error={comment.error?.message}>
        <TextArea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a comment…"
          rows={3}
        />
      </Field>
      <div className={actionsCSS}>
        <Button type="submit" variant="primary" disabled={!body.trim() || comment.isPending}>
          {comment.isPending ? "Posting…" : "Comment"}
        </Button>
      </div>
    </form>
  );
}
