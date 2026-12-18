import { z } from "@hono/zod-openapi";

import { ISSUE_PRIORITIES, ISSUE_STATUSES, ISSUE_TYPES } from "../../enums.ts";
import { listEnvelope } from "../../platform/index.ts";

export const IssueStatusSchema = z.enum(ISSUE_STATUSES).openapi("IssueStatus");
export const IssueTypeSchema = z.enum(ISSUE_TYPES).openapi("IssueType");
export const IssuePrioritySchema = z.enum(ISSUE_PRIORITIES).openapi("IssuePriority");

export const IssueSchema = z
  .object({
    issue_id: z.string().openapi({ example: "iss_web_100" }),
    issue_number: z.number().int().openapi({ example: 100 }),
    project_id: z.string(),
    title: z.string(),
    body_markdown: z.string().nullable(),
    status: IssueStatusSchema,
    issue_type: IssueTypeSchema,
    priority: IssuePrioritySchema,
    assignee_person_id: z.string().nullable(),
    reporter_person_id: z.string(),
    created_at: z.iso.datetime(),
    updated_at: z.iso.datetime()
  })
  .openapi("Issue");

export const IssueListSchema = listEnvelope(IssueSchema, "IssueList");

export const IssueFiltersSchema = z.object({
  project_id: z.string().optional(),
  assignee_person_id: z.string().optional(),
  status: IssueStatusSchema.optional(),
  priority: IssuePrioritySchema.optional()
});

export const CreateIssueBodySchema = z
  .object({
    title: z.string().min(1).max(200),
    body_markdown: z.string().nullable().optional(),
    issue_type: IssueTypeSchema.default("TASK"),
    priority: IssuePrioritySchema.default("NONE"),
    assignee_person_id: z.string().nullable().optional()
  })
  .openapi("CreateIssueBody");

export const UpdateIssueBodySchema = z
  .object({
    title: z.string().min(1).max(200),
    body_markdown: z.string().nullable(),
    status: IssueStatusSchema,
    issue_type: IssueTypeSchema,
    priority: IssuePrioritySchema,
    assignee_person_id: z.string().nullable()
  })
  .partial()
  .openapi("UpdateIssueBody");

export type IssueFilters = z.infer<typeof IssueFiltersSchema>;
export type CreateIssueBody = z.infer<typeof CreateIssueBodySchema>;
export type UpdateIssueBody = z.infer<typeof UpdateIssueBodySchema>;
