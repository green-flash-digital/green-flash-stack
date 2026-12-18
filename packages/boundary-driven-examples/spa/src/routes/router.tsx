import { createBrowserRouter } from "react-router";

import { PATHS } from "./destinations.ts";
import { ErrorRoute, NotFoundRoute } from "./error.route.tsx";
import { HomeRoute, homeLoader } from "./home.route.tsx";
import { IssueRoute, issueLoader } from "./issue.route.tsx";
import { PersonRoute, personLoader } from "./person.route.tsx";
import { ProjectRoute, projectLoader } from "./project.route.tsx";
import { ProjectsRoute, projectsLoader } from "./projects.route.tsx";
import { RootRoute } from "./root.route.tsx";

export const router = createBrowserRouter([
  {
    Component: RootRoute,
    ErrorBoundary: ErrorRoute,
    children: [
      { path: PATHS.home, Component: HomeRoute, loader: homeLoader },
      { path: PATHS.projects, Component: ProjectsRoute, loader: projectsLoader },
      { path: PATHS.project, Component: ProjectRoute, loader: projectLoader },
      { path: PATHS.issue, Component: IssueRoute, loader: issueLoader },
      { path: PATHS.person, Component: PersonRoute, loader: personLoader },
      { path: "*", Component: NotFoundRoute }
    ]
  }
]);
