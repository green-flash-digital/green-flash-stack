import type { MetaFunction } from "react-router";
import { Link, href } from "react-router";

import {
  makeSpace,
  makeColor,
  makeFontFamily,
  makeFontWeight,
  makeRem
} from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

export const meta: MetaFunction = () => {
  return [
    { title: "Chamfer CSS Studio" },
    { name: "description", content: "Welcome to the Chamfer CSS Studio!" }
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
    position: relative;
    text-align: center;

    img {
      height: ${makeRem(100)};
      width: auto;
    }

    span {
      position: relative;
      font-family: ${makeFontFamily("geist")};
      font-weight: ${makeFontWeight("geist-bold")};
      font-size: ${makeRem(64)};
      letter-spacing: -0.02em;
      color: ${makeColor("neutral-dark")};
      left: -${makeRem(16)};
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
    font-weight: ${makeFontWeight("mulish-bold")};
    text-decoration: none;
  }
`;

export default function Index() {
  return (
    <div className={styles}>
      <div className="wordmark">
        <img src="/images/chamfer-logo.png" alt="Chamfer logo" />
        <span>chamfer</span>
      </div>
      <p className="intro">
        Design tokens shouldn't be a leap of faith. Define your entire design system once — Chamfer
        turns it into CSS variables and framework agnostic TypeScript functions that reject anything
        that isn't real.
      </p>
      <Link className="open" to={href("/config")}>
        Edit tokens.json →
      </Link>
    </div>
  );
}
