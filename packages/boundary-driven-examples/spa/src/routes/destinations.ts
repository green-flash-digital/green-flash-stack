import { generatePath } from "react-router";

import type { Destination, DestinationName } from "#platform/navigation";

/**
 * The app's destinations. Features link to these by name; only this file
 * knows their URLs, so changing a URL never touches a feature.
 */
declare module "#platform/navigation" {
  interface Destinations {
    home: Record<never, never>;
    projects: Record<never, never>;
    project: { projectId: string };
    issue: { issueId: string };
    person: { personId: string };
  }
}

export const PATHS = {
  home: "/",
  projects: "/projects",
  project: "/projects/:projectId",
  issue: "/issues/:issueId",
  person: "/people/:personId"
} as const satisfies Record<DestinationName, string>;

export function hrefFor(destination: Destination): string {
  return generatePath(PATHS[destination.to], destination.params ?? {});
}
