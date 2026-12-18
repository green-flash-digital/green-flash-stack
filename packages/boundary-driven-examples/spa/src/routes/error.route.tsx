import { isRouteErrorResponse, useRouteError } from "react-router";

import { EmptyState, ErrorMessage } from "#ui/feedback";
import { Page } from "#ui/page";

export function NotFoundRoute() {
  return (
    <Page>
      <EmptyState title="Page not found" description="There's nothing at this address." />
    </Page>
  );
}

/** Last resort for errors nothing else caught. */
export function ErrorRoute() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : String(error);
  return (
    <Page>
      <ErrorMessage title="Something went wrong">{message}</ErrorMessage>
    </Page>
  );
}
