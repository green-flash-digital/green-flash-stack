import { makeSemanticColor, makeSpace } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { Link } from "#platform/navigation";

import { usePerson } from "./person.usePerson.ts";
import { PersonAvatar } from "./PersonAvatar.tsx";

const chipCSS = css`
  display: inline-flex;
  align-items: center;
  gap: ${makeSpace(8)};
  text-decoration: none;
  color: ${makeSemanticColor("text")};

  &:hover span:last-child {
    text-decoration: underline;
  }
`;

/** Avatar and name, linking to the person. */
export function PersonChip({ personId }: { personId: string | null }) {
  const { data: person } = usePerson(personId);
  if (!personId) {
    return (
      <span className={chipCSS}>
        <PersonAvatar personId={null} />
        <span>Unassigned</span>
      </span>
    );
  }
  return (
    <Link to="person" params={{ personId }} className={chipCSS}>
      <PersonAvatar personId={personId} />
      <span>{person?.name ?? "…"}</span>
    </Link>
  );
}
