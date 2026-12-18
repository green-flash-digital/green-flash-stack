import { useState, type FormEvent } from "react";

import {
  makeLayer,
  makeRadius,
  makeSemanticColor,
  makeSpace,
  makeText
} from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import {
  createIssue,
  ISSUE_PRIORITIES,
  ISSUE_TYPES,
  type IssuePriority,
  type IssueType
} from "#domain/issue";
import { peopleQuery } from "#domain/person";
import { projectsQuery } from "#domain/project";
import { useGet, useMutate } from "#platform/data";
import { useModalContext } from "#platform/modal";
import { useNavigate } from "#platform/navigation";
import { Button } from "#ui/button";
import { ErrorMessage } from "#ui/feedback";
import { Field, Select, TextArea, TextInput } from "#ui/field";

import type { IssueCreateModalState } from "./issue-create.modal.ts";

const dialogCSS = css`
  width: min(560px, calc(100vw - 32px));
  padding: 0;
  border: 1px solid ${makeSemanticColor("border")};
  border-radius: ${makeRadius("lg")};
  background: ${makeSemanticColor("surface")};
  color: ${makeSemanticColor("text")};
  z-index: ${makeLayer("modal")};

  &::backdrop {
    background: rgb(0 0 0 / 0.4);
  }
`;

const formCSS = css`
  display: grid;
  gap: ${makeSpace(16)};
  padding: ${makeSpace(24)};
`;

const titleCSS = css`
  ${makeText("title")};
`;

const rowCSS = css`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${makeSpace(12)};
`;

const actionsCSS = css`
  display: flex;
  justify-content: flex-end;
  gap: ${makeSpace(8)};
`;

const UNASSIGNED = "unassigned";

/** Loaded lazily by issueCreateModal. Default export, as the controller expects. */
export default function IssueCreateDialog() {
  const { state, onMount, closeModal } = useModalContext<IssueCreateModalState>();
  const navigate = useNavigate();
  const create = useMutate(createIssue);
  const { data: projects = [] } = useGet(projectsQuery());
  const { data: people = [] } = useGet(peopleQuery());

  const [projectId, setProjectId] = useState(state.projectId ?? "");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<IssueType>("task");
  const [priority, setPriority] = useState<IssuePriority>("none");
  const [assigneeId, setAssigneeId] = useState(UNASSIGNED);

  const selectedProject = projectId || projects[0]?.id || "";

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !selectedProject) return;
    create.mutate(
      {
        projectId: selectedProject,
        title: title.trim(),
        body: body.trim() || null,
        type,
        priority,
        assigneeId: assigneeId === UNASSIGNED ? null : assigneeId
      },
      {
        onSuccess: async (issue) => {
          await closeModal();
          navigate({ to: "issue", params: { issueId: issue.id } });
        }
      }
    );
  }

  return (
    <dialog ref={onMount} className={dialogCSS} aria-labelledby="issue-create-title">
      <form className={formCSS} onSubmit={handleSubmit}>
        <h2 id="issue-create-title" className={titleCSS}>
          New issue
        </h2>
        <Field label="Project">
          <Select
            value={selectedProject}
            options={projects.map((p) => ({ value: p.id, label: `${p.key} · ${p.name}` }))}
            onValueChange={setProjectId}
          />
        </Field>
        <Field label="Title" error={create.error?.fieldErrors?.title?.[0]}>
          <TextInput
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs doing?"
            required
            autoFocus
          />
        </Field>
        <Field label="Description" hint="Optional">
          <TextArea value={body} onChange={(e) => setBody(e.target.value)} rows={4} />
        </Field>
        <div className={rowCSS}>
          <Field label="Type">
            <Select value={type} options={ISSUE_TYPES} onValueChange={setType} />
          </Field>
          <Field label="Priority">
            <Select value={priority} options={ISSUE_PRIORITIES} onValueChange={setPriority} />
          </Field>
        </div>
        <Field label="Assignee">
          <Select
            value={assigneeId}
            options={[
              { value: UNASSIGNED, label: "Unassigned" },
              ...people.map((p) => ({ value: p.id, label: p.name }))
            ]}
            onValueChange={setAssigneeId}
          />
        </Field>
        {create.error && !create.error.fieldErrors && (
          <ErrorMessage title="Couldn't create the issue">{create.error.message}</ErrorMessage>
        )}
        <div className={actionsCSS}>
          <Button variant="ghost" onClick={() => void closeModal()}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={!title.trim() || create.isPending}>
            {create.isPending ? "Creating…" : "Create issue"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
