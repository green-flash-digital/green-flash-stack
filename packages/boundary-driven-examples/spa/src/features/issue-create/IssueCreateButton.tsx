import { Button, type ButtonProps } from "#ui/button";

import { issueCreateModal } from "./issue-create.modal.ts";

/** Opens the new-issue form. Render it anywhere. */
export function IssueCreateButton({
  projectId = null,
  children = "New issue",
  ...rest
}: Omit<ButtonProps, "onClick"> & { projectId?: string | null }) {
  return (
    <Button variant="primary" {...rest} onClick={() => issueCreateModal.launch({ projectId })}>
      {children}
    </Button>
  );
}
