import type { FC } from "react";
import { NavLink } from "react-router";

import { makeColor, makeFontWeight, makeRem, makeReset, makeResponsive } from "@documints/tokens";
import { css } from "@linaria/core";
import { match } from "ts-pattern";

import type { DocumintResolvedHeaderLink } from "../../config/config.utils.js";
import { IconComponent } from "./icons/IconComponent.js";
import { LayoutHeaderLinksTypeDropdown } from "./LayoutHeaderLinksTypeDropdown.js";

// Below "tablet" these don't fit beside the logo and search -
// LayoutHeaderMenu lists them instead.
const divStyles = css`
  display: none;
  justify-content: flex-end;
  align-items: center;

  ${makeResponsive({ from: "tablet" })} {
    display: flex;
  }
`;

const ulStyles = css`
  ${makeReset("ul")};
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 1rem;

  & + * {
    padding-left: ${makeRem(16)};
    margin-left: ${makeRem(16)};
    border-left: ${makeRem(1)} solid ${makeColor("neutral-50")};
  }
`;

const anchorSocialStyles = css`
  ${makeReset("anchor")};
  display: grid;
  place-content: center;
  transition: all 0.15s ease-in-out;
  height: ${makeRem(28)};
  width: ${makeRem(28)};

  &:hover {
    color: ${makeColor("primary")};
  }
`;

const internalCss = css`
  ${makeReset("anchor")};
  display: grid;
  place-content: center;
  transition: all 0.15s ease-in-out;
  font-size: ${makeRem(16)};

  &:hover {
    color: ${makeColor("primary")};
    text-decoration: underline;
  }

  &.active {
    color: ${makeColor("primary")};
    font-weight: ${makeFontWeight("bold")};
  }
`;

export const LayoutHeaderLinks: FC<{
  links?: DocumintResolvedHeaderLink[][];
}> = ({ links = [] }) => {
  return (
    <div className={divStyles}>
      {links.map((linkSection, i) => {
        return (
          <ul className={ulStyles} key={`section-${i.toString()}`}>
            {linkSection.map((link, i) => {
              return (
                <li key={"links".concat(i.toString())}>
                  {match(link)
                    .with({ type: "dropdown" }, (dropdownLink) => {
                      return <LayoutHeaderLinksTypeDropdown {...dropdownLink} />;
                    })
                    .with({ type: "social" }, (socialLink) => {
                      return (
                        <a
                          className={anchorSocialStyles}
                          href={socialLink.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={socialLink.label}
                        >
                          <IconComponent icon="github-circle-solid-rounded" />
                        </a>
                      );
                    })
                    .with({ type: "text" }, (socialLink) => {
                      return <a href={socialLink.href}>{socialLink.text}</a>;
                    })
                    .with({ type: "internal" }, (internalLink) => {
                      return (
                        <NavLink to={internalLink.href} className={internalCss}>
                          {internalLink.text}
                        </NavLink>
                      );
                    })
                    .exhaustive()}
                </li>
              );
            })}
          </ul>
        );
      })}
    </div>
  );
};
