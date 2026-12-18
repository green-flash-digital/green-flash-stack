import { currentPersonQuery, peopleQuery } from "#domain/person";
import { MyIssues } from "#features/my-issues";
import { prefetch } from "#platform/data";
import { Page } from "#ui/page";

import { data } from "./data.ts";

/** Start what the screen will ask for, in parallel, before it renders. */
export function homeLoader() {
  void prefetch(data, currentPersonQuery());
  void prefetch(data, peopleQuery());
  return null;
}

export function HomeRoute() {
  return (
    <Page>
      <MyIssues />
    </Page>
  );
}
