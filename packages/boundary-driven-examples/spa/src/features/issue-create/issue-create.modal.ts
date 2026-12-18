import { ModalController, modalRegistry } from "#platform/modal";

export type IssueCreateModalState = {
  /** Preselects the project, e.g. when opened from a project page. */
  projectId: string | null;
};

/** Lazy: the form's code loads the first time someone opens it. */
export const issueCreateModal = new ModalController<IssueCreateModalState>({
  load: () => import("./IssueCreateDialog.tsx"),
  closeOnBackdropClick: true
});

modalRegistry.register(issueCreateModal);
