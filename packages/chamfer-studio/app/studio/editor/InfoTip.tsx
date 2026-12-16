/**
 * An (i) button beside a heading that opens what the heading means: the
 * explanations and legends that used to sit under every heading, out of the
 * way until someone wants them.
 */
import { useId, type CSSProperties, type ReactNode } from "react";

import { makeColor, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { InformationCircleIcon } from "~/icons/IconInformationCircle";

const styles = css`
  display: inline-flex;
  vertical-align: middle;

  button {
    display: inline-flex;
    /* align-items: center; */
    align-items: start;
    padding: ${makeRem(2)};
    margin: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: inherit;
    opacity: 0.55;
    cursor: pointer;
  }

  button:hover,
  button:focus-visible {
    opacity: 1;
  }

  [popover] {
    position-area: bottom span-right;
    position-try-fallbacks: flip-block, flip-inline;
    margin: ${makeSpace(4)};
    width: max-content;
    max-width: min(${makeRem(320)}, 90vw);
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(6)};
    background: white;
    color: ${makeColor("neutral-dark")};
    box-shadow: 0 ${makeRem(4)} ${makeRem(16)} ${makeColor("neutral", { opacity: 0.2 })};
    font-size: ${makeRem(13)};
    font-weight: normal;
    letter-spacing: normal;
    text-transform: none;
    line-height: 1.5;
  }
`;

export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const anchor = `--info-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <span className={styles}>
      <button
        type="button"
        popoverTarget={id}
        aria-label={`About ${label}`}
        style={{ anchorName: anchor } as CSSProperties}
      >
        <InformationCircleIcon dxSize={14} color="currentColor" />
      </button>
      <span id={id} popover="auto" role="note" style={{ positionAnchor: anchor } as CSSProperties}>
        {children}
      </span>
    </span>
  );
}
