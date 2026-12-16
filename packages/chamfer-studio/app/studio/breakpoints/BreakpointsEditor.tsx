/**
 * The breakpoints editor: viewport widths by name, for makeResponsive. Until
 * tokens.json lists its own, the build's defaults are shown, and the first
 * edit writes them all out so nothing silently disappears.
 */
import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";

import {
  EditingNote,
  editorStyles,
  FieldOverride,
  NameInput,
  NumberInput
} from "../editor/EditorUi";
import {
  ItemList,
  itemStatus,
  pickSelected,
  useSelectedItem,
  type ListItem
} from "../editor/ItemList";
import { FieldProblems } from "../editor/Problems";
import { useSection } from "../editor/useEditTarget";
import { freePxName, removePx, renamePx } from "../space/space";
import type { TokensDraft } from "../studio.compile";
import { useStudio } from "../studio.context";
import {
  breakpointCheck,
  breakpointTokens,
  mediaQuery,
  ranges,
  responsiveCall
} from "./breakpoints";

const styles = css`
  .px {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    white-space: nowrap;
  }

  .code {
    display: grid;
    gap: ${makeSpace(4)};
    margin: 0;
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }

  .code span:last-child {
    opacity: 0.7;
  }

  .defaults {
    margin: 0 0 ${makeSpace(12)};
    font-size: ${makeRem(12)};
    color: ${makeColor("neutral-dark")};
    opacity: 0.8;
  }
`;

const PATH = "breakpoint";

/** The draft's breakpoints, written out from what the build shows if tokens.json has none. */
function ensureBreakpoints(d: TokensDraft, shown: Record<string, number>) {
  d.breakpoint ??= { ...shown };
}

function BreakpointCard({
  name,
  px,
  all,
  why,
  onWidth,
  onRename,
  onRemove
}: {
  name: string;
  px: number;
  all: Record<string, number>;
  /** Set when it can't be renamed or removed here (under a theme). */
  why: string | undefined;
  onWidth: (px: number) => void;
  onRename: (to: string) => void;
  onRemove: () => void;
}) {
  const names = Object.keys(all);
  const range = ranges(Object.entries(all).map(([n, v]) => ({ name: n, px: v }))).find(
    (r) => r.from?.name === name
  );
  return (
    <div className="card">
      <div className="card-head">
        <NameInput
          name={name}
          taken={names.filter((n) => n !== name)}
          label="Breakpoint name"
          disabled={why}
          onRename={onRename}
        />
        {!why && (
          <ButtonRegular
            dxVariant="text"
            dxSize="dense"
            onClick={onRemove}
            aria-label={`Remove ${name}`}
          >
            Remove
          </ButtonRegular>
        )}
      </div>
      <div className="field">
        <span className="field-label">
          Width
          <FieldOverride path={`${PATH}.${name}`} />
        </span>
        <div className="px">
          <NumberInput value={px} integer label={`${name} width in px`} onChange={onWidth} />
          <span>px and wider</span>
        </div>
        <FieldProblems at={`${PATH}.${name}`} />
      </div>
      {range && (
        <p className="code">
          <span>{responsiveCall(range)}</span>
          <span>{mediaQuery(range)}</span>
        </p>
      )}
    </div>
  );
}

export function BreakpointsEditor() {
  const { draft, update, css: rootCss, theme } = useStudio();
  const { edit: target, why, problems, setHere } = useSection(PATH);
  const shown = Object.fromEntries(
    breakpointTokens(rootCss, draft.prefix ?? "", theme).map((b) => [b.name, b.px])
  );
  const fromFile = draft.breakpoint !== undefined;
  // Under a theme, its own widths over what the build shows for it (the
  // default's, or the build's defaults when tokens.json has none).
  const breakpoints: Record<string, number> = why
    ? { ...shown, ...target.get<Record<string, number>>(PATH) }
    : (draft.breakpoint ?? shown);
  const names = Object.keys(breakpoints);
  const list = names.map((name) => ({ name, px: breakpoints[name] }));
  const [selectedId, select] = useSelectedItem();

  const items: ListItem[] = names.map((name) => ({
    id: `${PATH}.${name}`,
    name,
    summary: `${breakpoints[name]}px${setHere(`${PATH}.${name}`)}`,
    ...itemStatus(breakpointCheck(name, breakpoints[name], list), problems, `${PATH}.${name}`)
  }));
  const selected = pickSelected(
    selectedId,
    items.map((i) => i.id)
  );
  const name = selected?.slice(PATH.length + 1);
  const edit = (recipe: (d: TokensDraft) => void) =>
    update((d) => {
      ensureBreakpoints(d, shown);
      recipe(d);
    });

  return (
    <div className={classes(editorStyles, styles)}>
      <EditingNote />
      <ItemList
        title="Breakpoints"
        label="breakpoint"
        hint={
          <>
            Viewport widths, for <code>makeResponsive</code>. Each is where a layout starts; the
            preview shows which one people get when they zoom in.
          </>
        }
        items={items}
        selected={selected}
        addLabel="Add breakpoint"
        addDisabled={why}
        onAdd={() => {
          const widest = Math.max(0, ...Object.values(breakpoints));
          const added = freePxName({ ...draft, breakpoint: breakpoints }, "breakpoint", "width");
          edit((d) => {
            d.breakpoint![added] = widest + 256;
          });
          select(`${PATH}.${added}`);
        }}
      >
        {!fromFile && (
          <p className="defaults">
            These are the build&apos;s defaults; tokens.json doesn&apos;t list any. Your first edit
            writes them into it.
          </p>
        )}
        {name && breakpoints[name] !== undefined && (
          <BreakpointCard
            // By position, so a rename doesn't remount the form.
            key={names.indexOf(name)}
            name={name}
            px={breakpoints[name]}
            all={breakpoints}
            why={why}
            onWidth={(px) =>
              why
                ? target.set(`${PATH}.${name}`, px)
                : edit((d) => {
                    d.breakpoint![name] = px;
                  })
            }
            onRename={(to) => {
              edit((d) => renamePx(d, "breakpoint", name, to));
              select(`${PATH}.${to}`, { replace: true });
            }}
            onRemove={() => {
              edit((d) => removePx(d, "breakpoint", name));
              select(null, { replace: true });
            }}
          />
        )}
      </ItemList>
    </div>
  );
}
