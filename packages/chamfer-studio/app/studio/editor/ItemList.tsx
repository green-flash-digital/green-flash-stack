/**
 * List + detail: a section's items as a compact list (status dot, name,
 * summary), and the selected one's form under it. The selection is the URL's
 * `?item=`, a tokens.json path (`color.palette.primary`, `font.sans`), so the
 * Overview and previews can link to an item and Back returns to the last one.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";

import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";

import { InfoTip } from "./InfoTip";
import type { ItemStatus } from "./item-status";
import { ProblemScope } from "./Problems";

export {
  diagnosticsAt,
  itemStatus,
  pickSelected,
  skipQueryOnlyRevalidation,
  worse,
  type ItemStatus
} from "./item-status";

export type ListItem = {
  /** The item's tokens.json path, used as `?item=`. */
  id: string;
  name: string;
  summary?: ReactNode;
  status: ItemStatus;
  /** What the status means, for the tooltip and screen readers ("Under AA in dark mode"). */
  statusLabel: string;
  /** A color to show beside the name. */
  swatch?: string;
};

/**
 * The selected item (`?item=`), and a way to change it. Selecting pushes a
 * history entry; renames and removals replace it, so Back never lands on a
 * name that's gone.
 */
export function useSelectedItem(): [
  string | null,
  (id: string | null, options?: { replace?: boolean }) => void
] {
  const [params, setParams] = useSearchParams();
  const select = (id: string | null, { replace = false } = {}) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (id) next.set("item", id);
        else next.delete("item");
        return next;
      },
      { replace, preventScrollReset: true }
    );
  return [params.get("item"), select];
}

/** `?item=` for a link that selects `id`, keeping the rest of the query. */
function itemHref(params: URLSearchParams, id: string) {
  const next = new URLSearchParams(params);
  next.set("item", id);
  return `?${next.toString()}`;
}

const styles = css`
  /* Heading, hint, list, Add: one group, tighter than the gap between sections. */
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${makeSpace(8)};
    margin-bottom: ${makeSpace(4)};

    &:not(:has(+ .hint)) {
      margin-bottom: ${makeSpace(12)};
    }

    h2 {
      margin: 0;
    }
  }

  && > p.hint {
    margin-bottom: ${makeSpace(12)};
  }

  ul {
    list-style: none;
    /* Rows bleed into the gutter, so dots line up with the heading's text. */
    margin: 0 calc(-1 * ${makeSpace(8)});
    padding: 0;
    display: grid;
    gap: ${makeRem(2)};
  }

  li a {
    display: grid;
    grid-template-columns: ${makeRem(8)} auto minmax(0, 1fr);
    align-items: center;
    gap: ${makeSpace(8)};
    padding: ${makeSpace(4)} ${makeRem(7)};
    min-height: ${makeRem(32)};
    border-radius: ${makeRem(6)};
    border: 1px solid transparent;
    color: inherit;
    text-decoration: none;

    &:hover {
      background: ${makeColor("neutral", { opacity: 0.05 })};
    }

    &[aria-current="true"] {
      background: ${makeColor("primary-500", { opacity: 0.1 })};
      border-color: ${makeColor("primary-500", { opacity: 0.4 })};
    }
  }

  .dot {
    width: ${makeRem(8)};
    height: ${makeRem(8)};
    border-radius: 50%;
    background: ${makeColor("neutral", { opacity: 0.25 })};

    &[data-status="ok"] {
      background: ${makeColor("success-600")};
    }

    &[data-status="warning"] {
      background: ${makeColor("warning")};
    }

    &[data-status="error"] {
      background: ${makeColor("danger")};
    }
  }

  .name {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    font-size: ${makeRem(14)};
    line-height: 1.4;
    font-weight: 600;
  }

  .swatch {
    width: ${makeRem(14)};
    height: ${makeRem(14)};
    border-radius: ${makeRem(3)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.3 })};
  }

  .summary {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: right;
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
    line-height: 1.4;
    opacity: 0.7;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .detail:not(:empty) {
    margin-top: ${makeSpace(16)};
  }
`;

export function ItemList({
  title,
  label,
  items,
  selected,
  addLabel,
  onAdd,
  addDisabled,
  hint,
  children
}: {
  title: string;
  hint?: ReactNode;
  /** What one item is called, for the empty state ("color"). */
  label: string;
  items: ListItem[];
  /** The selected item's id, if it's in this list. */
  selected: string | undefined;
  addLabel: string;
  onAdd: () => void;
  addDisabled?: string;
  /** The selected item's form. */
  children?: ReactNode;
}) {
  const [params] = useSearchParams();
  // A long list pushes the form below the fold: bring it into view when the
  // selection changes (not on load, so opening a page doesn't jump).
  const detail = useRef<HTMLDivElement>(null);
  const shown = useRef(selected);
  useEffect(() => {
    if (selected === shown.current) return;
    shown.current = selected;
    if (selected) detail.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected]);
  return (
    <section className={styles}>
      <div className="head">
        <h2>
          {title} {hint && <InfoTip label={title}>{hint}</InfoTip>}
        </h2>
        <ButtonRegular
          dxVariant="outlined"
          dxSize="dense"
          disabled={Boolean(addDisabled)}
          title={addDisabled}
          onClick={onAdd}
        >
          {addLabel}
        </ButtonRegular>
      </div>
      {items.length === 0 ? (
        <p className="hint">No {label}s yet.</p>
      ) : (
        <ul aria-label={title}>
          {items.map((item) => (
            <li key={item.id}>
              <Link
                to={itemHref(params, item.id)}
                preventScrollReset
                aria-current={item.id === selected ? "true" : undefined}
                title={item.statusLabel}
              >
                <span className="dot" data-status={item.status} aria-hidden="true" />
                <span className="name">
                  {item.swatch && (
                    <span
                      className="swatch"
                      style={{ background: item.swatch }}
                      aria-hidden="true"
                    />
                  )}
                  {item.name}
                </span>
                <span className="summary">{item.summary}</span>
                <span className="sr-only">, {item.statusLabel}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="detail" ref={detail}>
        {selected && children ? <ProblemScope at={selected}>{children}</ProblemScope> : children}
      </div>
    </section>
  );
}
