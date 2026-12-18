import { makeSemanticColor, makeSpace, makeText } from "@boundary-driven/design-system";
import { css } from "@linaria/core";

import { ErrorMessage, Loading } from "#ui/feedback";

import { usePerson } from "./person.usePerson.ts";
import { PersonAvatar } from "./PersonAvatar.tsx";

const headerCSS = css`
  display: flex;
  align-items: center;
  gap: ${makeSpace(16)};
`;
const nameCSS = css`
  ${makeText("title")};
`;
const metaCSS = css`
  color: ${makeSemanticColor("text-muted")};
`;

const joined = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });

/** The top of a person's page. */
export function PersonHeader({ personId }: { personId: string }) {
  const { data: person, isPending, error } = usePerson(personId);
  if (isPending) return <Loading label="Loading person" />;
  if (error) return <ErrorMessage title="Couldn't load this person">{error.message}</ErrorMessage>;
  if (!person) return <ErrorMessage title="Person not found" />;
  return (
    <header className={headerCSS}>
      <PersonAvatar personId={person.id} size="lg" />
      <div>
        <h1 className={nameCSS}>{person.name}</h1>
        <p className={metaCSS}>
          {[person.title, person.email, `Joined ${joined.format(person.joinedAt)}`]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
    </header>
  );
}
