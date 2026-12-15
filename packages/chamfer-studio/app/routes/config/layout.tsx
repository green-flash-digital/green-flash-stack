import { Outlet, useLoaderData } from "react-router";

import { makeColor, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { TokensPathContext } from "~/context";
import { StudioProvider } from "~/studio/studio.context";
import { StudioNav, navCollapsedFromCookie } from "~/studio/StudioNav";
import { StudioTopBar } from "~/studio/StudioTopBar";
import { readTokens, saveTokens } from "~/studio/tokens.server";
import { StudioFonts } from "~/studio/typography/StudioFonts";

import type { Route } from "./+types/layout";

export const meta: Route.MetaFunction = () => [{ title: "Chamfer Studio" }];

export async function loader({ request, context }: Route.LoaderArgs) {
  const tokensPath = context.get(TokensPathContext);
  return {
    tokensPath,
    read: await readTokens(tokensPath),
    navCollapsed: navCollapsedFromCookie(request.headers.get("Cookie"))
  };
}

export { skipQueryOnlyRevalidation as shouldRevalidate } from "~/studio/editor/ItemList";

export async function action({ request, context }: Route.ActionArgs) {
  return saveTokens(context.get(TokensPathContext), await request.json());
}

const shellStyles = css`
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto 1fr;
  grid-template-areas:
    "nav top"
    "nav banner"
    "nav body";
  height: 100%;
`;

const errorStyles = css`
  padding: ${makeSpace(32)};

  pre {
    white-space: pre-wrap;
    color: ${makeColor("danger")};
  }
`;

export default function ConfigLayout() {
  const { tokensPath, read, navCollapsed } = useLoaderData<typeof loader>();
  if (!read.ok) {
    return (
      <div className={errorStyles}>
        <h1>Studio can't open tokens.json</h1>
        <pre>{read.error}</pre>
        <p>Fix the file and Studio reloads it.</p>
      </div>
    );
  }
  return (
    <StudioProvider tokens={read.tokens} tokensPath={tokensPath}>
      <StudioFonts />
      <div className={shellStyles}>
        <StudioNav initialCollapsed={navCollapsed} />
        <StudioTopBar />
        <Outlet />
      </div>
    </StudioProvider>
  );
}
