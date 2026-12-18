import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { css } from "@linaria/core";

import {
  makeFontFamily,
  makeFocusRing,
  makeLayer,
  makeRadius,
  makeResponsive,
  makeSemanticColor,
  makeSpace,
  makeText
} from "#tokens";

export type PopoverProps = {
  /** The element the card opens under. Focus returns to it on close. */
  anchor: HTMLElement | null;
  /** Shown in the card's header and used as its accessible name. */
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

const WIDTH = 360;
const GAP = 8;
const EDGE = 16;

const cardCSS = css`
  position: absolute;
  z-index: ${makeLayer("popover")};
  width: min(${WIDTH}px, calc(100vw - ${EDGE * 2}px));
  padding: ${makeSpace(12)} ${makeSpace(16)} ${makeSpace(16)};
  border-radius: ${makeRadius("lg")};
  border: 1px solid color-mix(in oklab, ${makeSemanticColor("layer-domain")} 35%, transparent);
  background: ${makeSemanticColor("surface")};
  box-shadow:
    0 24px 60px -12px light-dark(rgb(16 20 32 / 0.18), rgb(0 0 0 / 0.7)),
    0 0 0 1px light-dark(rgb(16 20 32 / 0.06), rgb(0 0 0 / 0.6));
  max-height: min(70vh, 560px);
  overflow-y: auto;
  overscroll-behavior: contain;
  outline: none;

  @media (prefers-reduced-motion: no-preference) {
    animation: popover-in 140ms ease-out;
  }
  @keyframes popover-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }

  ${makeResponsive({ to: "tablet" })} {
    position: fixed;
    inset: auto ${makeSpace(12)} ${makeSpace(12)} !important;
    width: auto;
  }
`;

const headCSS = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${makeSpace(8)};
  margin-bottom: ${makeSpace(4)};

  h2 {
    ${makeText("label")};
    font-family: ${makeFontFamily("mono")};
    color: ${makeSemanticColor("layer-domain")};
  }

  button {
    all: unset;
    cursor: pointer;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: ${makeRadius("md")};
    color: ${makeSemanticColor("text-muted")};
    font-size: 18px;
    line-height: 1;
  }
  button:hover {
    background: color-mix(in oklab, ${makeSemanticColor("text")} 8%, transparent);
  }
  button:focus-visible {
    ${makeFocusRing()};
  }
`;

/** Below the anchor, kept on screen horizontally. Document coordinates. */
function placeUnder(anchor: HTMLElement, card: HTMLElement) {
  const rect = anchor.getBoundingClientRect();
  const width = card.offsetWidth;
  const left = Math.max(EDGE, Math.min(rect.left, window.innerWidth - width - EDGE));
  card.style.left = `${left + window.scrollX}px`;
  card.style.top = `${rect.bottom + GAP + window.scrollY}px`;
}

/**
 * A small card anchored to an element: a title, a close button, and any
 * content. Escape or a click outside closes it, and focus goes back to the
 * anchor. On narrow screens it becomes a sheet along the bottom edge.
 */
export function Popover({ anchor, title, onClose, children }: PopoverProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!anchor || !card) return;
    const place = () => placeUnder(anchor, card);
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [anchor]);

  useEffect(() => {
    cardRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (cardRef.current?.contains(target) || anchor?.contains(target)) return;
      onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      anchor?.focus({ preventScroll: true });
    };
  }, [anchor, onClose]);

  return createPortal(
    <div
      ref={cardRef}
      className={cardCSS}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <div className={headCSS}>
        <h2 id={titleId}>{title}</h2>
        <button type="button" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>
      {children}
    </div>,
    document.body
  );
}
