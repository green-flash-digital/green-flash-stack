import { css } from "@linaria/core";

import { Manifesto } from "#features/manifesto";
import { SiteHeader } from "#features/site-header";
import { makeLayout, makeSpace } from "#tokens";

const mainCSS = css`
  max-width: ${makeLayout("page-max-width")};
  margin: 0 auto;
  padding-inline: max(4vw, ${makeSpace(16)});
`;

/** The whole site: one page, the front-end manifesto. */
export function App() {
  return (
    <>
      <SiteHeader />
      <main className={mainCSS}>
        <Manifesto />
      </main>
    </>
  );
}
