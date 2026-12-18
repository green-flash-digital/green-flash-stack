import { makeSemanticColor, makeSpace, makeText } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { currentPersonQuery } from "#domain/person";
import { PersonAvatar } from "#features/person";
import { SearchBox } from "#features/search";
import { useGet } from "#platform/data";
import { Link } from "#platform/navigation";

const headerCSS = css`
  display: flex;
  align-items: center;
  gap: ${makeSpace(16)};
  height: 100%;
  padding: 0 ${makeSpace(16)};
  background: ${makeSemanticColor("surface")};
  border-bottom: 1px solid ${makeSemanticColor("border")};
`;

const logoCSS = css`
  ${makeText("heading")};
  display: flex;
  align-items: center;
  gap: ${makeSpace(8)};
  color: ${makeSemanticColor("text")};
  text-decoration: none;

  &::before {
    content: "";
    width: 18px;
    height: 18px;
    border-radius: 5px;
    background: ${makeSemanticColor("interactive")};
    box-shadow: 5px 5px 0 -1px ${makeSemanticColor("highlight")};
  }
`;

const spacerCSS = css`
  flex: 1;
  display: flex;
  justify-content: center;
`;

export function AppShellHeader() {
  const { data: me } = useGet(currentPersonQuery());
  return (
    <header className={headerCSS}>
      <Link to="home" className={logoCSS}>
        Tracker
      </Link>
      <div className={spacerCSS}>
        <SearchBox />
      </div>
      {me && (
        <Link to="person" params={{ personId: me.id }} aria-label="Your profile">
          <PersonAvatar personId={me.id} size="md" />
        </Link>
      )}
    </header>
  );
}
