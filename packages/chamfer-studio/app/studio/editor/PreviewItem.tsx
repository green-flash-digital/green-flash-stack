/**
 * Linking a preview back to the editor: each item in a preview is a
 * PreviewItem (click it to select that item in the list) and its name an
 * ItemLink (the same, by keyboard). The selected item is outlined, and the
 * section scrolls it into view (useScrollSelectedIntoView).
 */
import {
  useEffect,
  useRef,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type RefObject
} from "react";
import { Link, useSearchParams } from "react-router";

import { makeColor, makeRem } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { useSelectedItem } from "./ItemList";

/** Clicks on these keep their own meaning instead of selecting the item. */
const INTERACTIVE = "a, button, input, select, textarea, label, summary";

/**
 * How preview items look. Applied once, on the preview root: outlines sit
 * outside the item, so the specimen itself isn't changed.
 */
export const previewItemStyles = css`
  [data-preview-item] {
    cursor: pointer;
    border-radius: ${makeRem(8)};
    outline: 2px solid transparent;
    outline-offset: ${makeRem(4)};
    transition: outline-color 0.15s ease-in-out;
    /* Scrolled into view clear of the sticky toolbar, outline and all. */
    scroll-margin: ${makeRem(80)} 0 ${makeRem(16)};

    &:hover {
      outline-color: ${makeColor("neutral", { opacity: 0.25 })};
    }

    &[data-selected] {
      outline-color: ${makeColor("primary-500")};
    }
  }

  a.item-link {
    color: inherit;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

/** `?item=id`, keeping the rest of the query. */
function useItemHref(id: string) {
  const [params] = useSearchParams();
  const next = new URLSearchParams(params);
  next.set("item", id);
  return `?${next.toString()}`;
}

/** An item's name in a preview: a link that selects it in the editor. */
export function ItemLink({ id, children }: { id: string; children: ReactNode }) {
  const href = useItemHref(id);
  const [selected] = useSelectedItem();
  return (
    <Link
      className="item-link"
      to={href}
      preventScrollReset
      aria-current={selected === id ? "true" : undefined}
    >
      {children}
    </Link>
  );
}

/**
 * A block in a preview that stands for one item (`id` is its tokens.json
 * path, as in the editor's list). Clicking it selects the item; put an
 * ItemLink on its name so keyboards can do the same.
 */
export function PreviewItem({
  id,
  className,
  as: Tag = "div",
  style,
  children
}: {
  id: string;
  className?: string;
  as?: "div" | "span";
  style?: CSSProperties;
  children: ReactNode;
}) {
  const [selected, select] = useSelectedItem();
  function onClick(e: MouseEvent) {
    if ((e.target as Element).closest(INTERACTIVE)) return;
    // Selecting text to copy it isn't a click on the item.
    if (window.getSelection()?.toString()) return;
    if (selected !== id) select(id);
  }
  return (
    // The ItemLink inside is the keyboard path; this only widens the mouse target.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <Tag
      className={className}
      style={style}
      data-preview-item={id}
      data-selected={selected === id ? "" : undefined}
      onClick={onClick}
    >
      {children}
    </Tag>
  );
}

/**
 * Scrolls the selected item's block into view inside `container` whenever
 * the selection changes, and once the preview first renders (a link from
 * elsewhere may arrive with `?item=` already set).
 */
export function useScrollSelectedIntoView(
  container: RefObject<HTMLElement | null>,
  ready: boolean
) {
  const [selected] = useSelectedItem();
  const first = useRef(true);
  useEffect(() => {
    if (!ready || !selected) return;
    const el = container.current?.querySelector(`[data-preview-item="${CSS.escape(selected)}"]`);
    el?.scrollIntoView({ block: "nearest", behavior: first.current ? "auto" : "smooth" });
    first.current = false;
  }, [container, ready, selected]);
}
