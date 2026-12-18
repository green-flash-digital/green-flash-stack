/**
 * Deterministic sample data. `yarn db:seed` turns it into SQL and loads it,
 * wiping what was there, so every demo starts from the same state.
 */
import type { comments, issues, people, projects } from "../src/db/schema.ts";

type Person = typeof people.$inferInsert;
type Project = typeof projects.$inferInsert;
type Issue = typeof issues.$inferInsert;
type Comment = typeof comments.$inferInsert;

const EPOCH = Date.UTC(2026, 9, 1); // 1 Oct 2026
const DAY = 86_400_000;
const at = (days: number, hours = 0) =>
  new Date(EPOCH + days * DAY + hours * 3_600_000).toISOString();

export const seedPeople: Person[] = (
  [
    ["per_ada", "Ada Kim", "Staff engineer", 262],
    ["per_marcus", "Marcus Reyes", "Frontend engineer", 152],
    ["per_priya", "Priya Natarajan", "Product designer", 318],
    ["per_jonas", "Jonas Lindqvist", "Backend engineer", 32],
    ["per_tomi", "Tomi Adeyemi", "Engineering manager", 200],
    ["per_lea", "Léa Fontaine", "QA engineer", 78]
  ] as const
).map(([id, name, title, hue], i) => ({
  person_id: id,
  display_name: name,
  email_address: `${id.slice(4)}@example.com`,
  job_title: title,
  avatar_hue: hue,
  created_at: at(-200 + i * 7)
}));

/** Every seeded person can sign in with their email and this password. */
export const SEED_PASSWORD = "password1234";

/** One Better Auth user per person, sharing the person's id. */
export const seedUsers = seedPeople.map((person) => ({
  id: person.person_id,
  name: person.display_name,
  email: person.email_address,
  email_verified: 1,
  created_at: Date.parse(person.created_at),
  updated_at: Date.parse(person.created_at)
}));

export const seedProjects: Project[] = [
  {
    project_id: "prj_web",
    project_key: "WEB",
    project_name: "Web platform",
    description: "The customer-facing web app and its shared front-end infrastructure.",
    lead_person_id: "per_ada",
    created_at: at(-180)
  },
  {
    project_id: "prj_mob",
    project_key: "MOB",
    project_name: "Mobile",
    description: "iOS and Android clients.",
    lead_person_id: "per_tomi",
    created_at: at(-150)
  },
  {
    project_id: "prj_api",
    project_key: "API",
    project_name: "Public API",
    description: null,
    lead_person_id: "per_jonas",
    created_at: at(-120)
  }
];

const titles: Record<string, string[]> = {
  prj_web: [
    "Barrel imports bypassed in route files",
    "Move the api feature into platform/",
    "Lint for import cycles between features",
    "Normalize room responses in the domain layer",
    "Issue list flickers when filters change",
    "Add keyboard shortcuts to the command menu",
    "Person card shows stale job title after edit",
    "Dark mode contrast on muted labels",
    "Prefetch project issues on hover",
    "Replace next/dynamic with React.lazy",
    "Empty state for projects with no issues",
    "Comment composer loses draft on navigation",
    "Search results ignore diacritics",
    "Route params leak into feature components"
  ],
  prj_mob: [
    "Push notification opens the wrong issue",
    "Offline queue for comment drafts",
    "Pull to refresh on the issue list",
    "Avatar images blurry on high-density screens",
    "Crash when an assignee is removed",
    "Share sheet for issue links",
    "Haptics on status change"
  ],
  prj_api: [
    "Rate limit headers on search",
    "Paginate comment lists",
    "Return 404 instead of 500 for unknown issues",
    "Document error_type values",
    "Webhooks for issue status changes",
    "Sort issues by updated_at"
  ]
};

const STATUSES = [
  "BACKLOG",
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
  "TODO",
  "IN_PROGRESS",
  "CANCELED"
] as const;
const TYPES = ["TASK", "BUG", "FEATURE", "TASK", "BUG"] as const;
const PRIORITIES = ["MEDIUM", "HIGH", "LOW", "URGENT", "NONE", "MEDIUM"] as const;

export const seedIssues: Issue[] = [];
for (const project of seedProjects) {
  titles[project.project_id]!.forEach((title, i) => {
    const n = seedIssues.length;
    const number = 100 + i * 3 + (n % 3);
    const created = -90 + n * 3;
    seedIssues.push({
      issue_id: `iss_${project.project_key.toLowerCase()}_${number}`,
      issue_number: number,
      project_id: project.project_id,
      title,
      body_markdown:
        n % 4 === 3
          ? null
          : `${title}.\n\nSteps and context go here. This is sample content for the showcase app.`,
      status: STATUSES[n % STATUSES.length]!,
      issue_type: TYPES[n % TYPES.length]!,
      priority: PRIORITIES[n % PRIORITIES.length]!,
      assignee_person_id: n % 5 === 4 ? null : seedPeople[n % seedPeople.length]!.person_id,
      reporter_person_id: seedPeople[(n + 2) % seedPeople.length]!.person_id,
      created_at: at(created),
      updated_at: at(created + (n % 7) + 1, n % 9)
    });
  });
}

export const seedComments: Comment[] = [];
seedIssues.forEach((issue, n) => {
  for (let c = 0; c < n % 4; c++) {
    seedComments.push({
      comment_id: `cmt_${issue.issue_id.slice(4)}_${c}`,
      issue_id: issue.issue_id,
      author_person_id: seedPeople[(n + c + 1) % seedPeople.length]!.person_id,
      body_markdown: [
        "I can reproduce this on main.",
        "Picking this up today.",
        "Opened a PR, ready for review."
      ][c]!,
      created_at: at(-80 + n * 3 + c, 2 + c)
    });
  }
});
