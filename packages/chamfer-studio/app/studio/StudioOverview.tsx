/**
 * /config/overview. For now a map of the sections; it gathers every check in
 * one place later (Phase 5, step 3b, step 6).
 */
import { Link } from "react-router";

import { makeColor, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { SECTIONS } from "./sections";
import { StudioDiagnostics } from "./StudioDiagnostics";

const styles = css`
  grid-area: body;
  overflow: auto;
  padding: ${makeSpace(24)};

  h1 {
    margin: 0 0 ${makeSpace(4)};
    font-size: ${makeRem(20)};
  }

  .description {
    margin: 0 0 ${makeSpace(24)};
    font-size: ${makeRem(13)};
    opacity: 0.7;
  }

  ul {
    list-style: none;
    margin: 0 0 ${makeSpace(24)};
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(${makeRem(240)}, 1fr));
    gap: ${makeSpace(12)};
  }

  a {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: ${makeSpace(4)} ${makeSpace(12)};
    height: 100%;
    align-content: start;
    padding: ${makeSpace(16)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.15 })};
    border-radius: ${makeRem(8)};
    color: inherit;
    text-decoration: none;

    &:hover {
      border-color: ${makeColor("primary-500", { opacity: 0.6 })};
    }

    svg {
      grid-row: span 2;
    }

    strong {
      font-size: ${makeRem(14)};
    }

    span {
      font-size: ${makeRem(13)};
      opacity: 0.7;
    }
  }
`;

export function StudioOverview() {
  return (
    <div className={styles}>
      <h1>Overview</h1>
      <p className="description">
        Every check across the system will collect here. For now, the sections and what each one
        covers.
      </p>
      <ul>
        {SECTIONS.filter((section) => section.id !== "overview").map(
          ({ id, title, description, Icon }) => (
            <li key={id}>
              <Link to={`/config/${id}`}>
                <Icon dxSize={20} />
                <strong>{title}</strong>
                <span>{description}</span>
              </Link>
            </li>
          )
        )}
      </ul>
      <StudioDiagnostics />
    </div>
  );
}
