import type { Wire } from "#domain/api-client";

export type Project = {
  id: string;
  /** Short uppercase prefix for issue keys, e.g. "WEB". */
  key: string;
  name: string;
  description: string | null;
  leadId: string | null;
  openIssueCount: number;
  createdAt: Date;
};

export function toProject(raw: Wire["Project"]): Project {
  return {
    id: raw.project_id,
    key: raw.project_key,
    name: raw.project_name,
    description: raw.description,
    leadId: raw.lead_person_id,
    openIssueCount: raw.open_issue_count,
    createdAt: new Date(raw.created_at)
  };
}
