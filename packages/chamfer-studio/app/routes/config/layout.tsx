import { Outlet, useLoaderData } from "react-router";

import { makeColor, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { LayoutNavItem } from "~/components/LayoutNavItem";
import { TokensPathContext } from "~/context";
import { SECTIONS } from "~/studio/sections";
import { StudioProvider } from "~/studio/studio.context";
import { StudioTopBar } from "~/studio/StudioTopBar";
import { readTokens, saveTokens } from "~/studio/tokens.server";

import type { Route } from "./+types/layout";

export const meta: Route.MetaFunction = () => [{ title: "Chamfer Studio" }];

export async function loader({ context }: Route.LoaderArgs) {
  const tokensPath = context.get(TokensPathContext);
  return { tokensPath, read: await readTokens(tokensPath) };
}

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

  nav {
    grid-area: nav;
    padding: ${makeSpace(12)} ${makeSpace(8)};
    border-right: 1px solid ${makeColor("neutral", { opacity: 0.12 })};
    width: ${makeRem(200)};
  }
`;

const errorStyles = css`
  padding: ${makeSpace(32)};

  pre {
    white-space: pre-wrap;
    color: ${makeColor("danger")};
  }
`;

export default function ConfigLayout() {
  const { tokensPath, read } = useLoaderData<typeof loader>();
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
      <div className={shellStyles}>
        <nav>
          {SECTIONS.map((section) => (
            <LayoutNavItem
              key={section.id}
              to={`/config/${section.id}`}
              label={section.title}
              DXIcon={section.Icon}
            />
          ))}
        </nav>
        <StudioTopBar />
        <Outlet />
      </div>
    </StudioProvider>
  );
}
