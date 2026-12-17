import type { MetaFunction } from "react-router";
import { Link, href } from "react-router";

import {
  makeSpace,
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem
} from "@keylinejs/studio-tokens";
import { css } from "@linaria/core";

import { KeylineMark } from "~/studio/KeylineMark";

export const meta: MetaFunction = () => {
  return [
    { title: "Keyline Studio" },
    { name: "description", content: "Welcome to the Keyline Studio!" }
  ];
};

const styles = css`
  height: 100%;
  text-align: center;
  display: grid;
  align-items: center;
  place-content: center;
  width: ${makeRem(640)};
  margin: 0 auto;
  padding: ${makeSpace(44)} ${makeSpace(16)};

  .wordmark {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: ${makeSpace(16)};
    text-align: center;
    color: ${makeColor("neutral-dark")};

    svg {
      width: ${makeRem(64)};
      height: ${makeRem(64)};
    }

    span {
      font-family: ${makeFontFamily("display")};
      font-weight: ${makeFontWeight("bold")};
      font-size: ${makeRem(64)};
      letter-spacing: -0.02em;
      color: ${makeColor("neutral-dark")};
    }
  }

  .intro {
    font-size: ${makeRem(18)};
    line-height: 1.6;
    color: ${makeColor("neutral")};
    display: block;
    margin-top: 0;
  }

  .open {
    justify-self: center;
    margin-top: ${makeSpace(16)};
    padding: ${makeSpace(12)} ${makeSpace(24)};
    border-radius: ${makeSpace(8)};
    background: ${makeColor("primary")};
    color: ${makeColor("neutral-dark")};
    font-weight: ${makeFontWeight("bold")};
    text-decoration: none;
  }
`;

export default function Index() {
  return (
    <div className={styles}>
      <div className="wordmark">
        <KeylineMark size={64} />
        <span>keyline</span>
      </div>
      <p className="intro">
        Design tokens shouldn't be a leap of faith. Define your entire design system once — Keyline
        turns it into CSS variables and framework agnostic TypeScript functions that reject anything
        that isn't real.
      </p>
      <Link className="open" to={href("/config")}>
        Edit tokens.json →
      </Link>
    </div>
  );
}
