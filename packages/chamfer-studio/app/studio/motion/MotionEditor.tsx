import { useEffect, useState } from "react";

/**
 * The motion editor: durations (ms) and easings, for makeDuration,
 * makeEasing and makeTransition. Two lists, like Containers. Themeable;
 * this edits the default's.
 */
import { makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { InputText } from "~/components/InputText";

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
import { useStudio } from "../studio.context";
import {
  DURATION_PRESETS,
  durationCheck,
  EASING_PRESETS,
  easingCheck,
  freeMotionName,
  removeMotion,
  renameMotion,
  setMotion
} from "./motion";

const styles = css`
  .px {
    display: flex;
    align-items: center;
    gap: ${makeSpace(8)};
    white-space: nowrap;
  }

  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeSpace(4)};
  }

  .code {
    margin: 0;
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }
`;

const DURATION = "motion.duration";
const EASING = "motion.easing";

function Card({
  name,
  taken,
  label,
  why,
  onRename,
  onRemove,
  children
}: {
  name: string;
  taken: string[];
  label: string;
  /** Set when the item can't be renamed or removed here (under a theme). */
  why: string | undefined;
  onRename: (to: string) => void;
  onRemove: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="card">
      <div className="card-head">
        <NameInput name={name} taken={taken} label={label} disabled={why} onRename={onRename} />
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
      {children}
    </div>
  );
}

/** A timing function, committed on blur or Enter; the build reports invalid ones. */
function EasingInput({
  value,
  label,
  onChange
}: {
  value: string;
  label: string;
  onChange: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const commit = () => {
    const next = text.trim();
    if (next && next !== value) onChange(next);
    else setText(value);
  };
  return (
    <InputText
      dxSize="dense"
      value={text}
      aria-label={label}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") commit();
        if (e.key === "Escape") setText(value);
      }}
    />
  );
}

export function MotionEditor() {
  const { update } = useStudio();
  const { edit, why, problems, setHere } = useSection("motion");
  const duration = edit.get<Record<string, number>>(DURATION) ?? {};
  const easing = edit.get<Record<string, string>>(EASING) ?? {};
  const durationNames = Object.keys(duration);
  const easingNames = Object.keys(easing);
  const durations = durationNames.map((name) => ({ name, ms: duration[name], cssVar: "" }));
  const [selectedId, select] = useSelectedItem();

  const durationItems: ListItem[] = durationNames.map((name) => ({
    id: `${DURATION}.${name}`,
    name,
    summary: `${duration[name]}ms${setHere(`${DURATION}.${name}`)}`,
    ...itemStatus(durationCheck(name, duration[name], durations), problems, `${DURATION}.${name}`)
  }));
  const easingItems: ListItem[] = easingNames.map((name) => ({
    id: `${EASING}.${name}`,
    name,
    summary: `${easing[name]}${setHere(`${EASING}.${name}`)}`,
    ...itemStatus(easingCheck(easing[name]), problems, `${EASING}.${name}`)
  }));
  const selected = pickSelected(
    selectedId,
    [...durationItems, ...easingItems].map((i) => i.id)
  );
  const durationName = selected?.startsWith(`${DURATION}.`)
    ? selected.slice(DURATION.length + 1)
    : undefined;
  const easingName = selected?.startsWith(`${EASING}.`)
    ? selected.slice(EASING.length + 1)
    : undefined;
  const exampleEasing = easingNames[0] ?? "standard";
  const exampleDuration = durationNames[0] ?? "base";

  return (
    <div className={classes(editorStyles, styles)}>
      <EditingNote />
      <ItemList
        title="Durations"
        label="duration"
        hint={
          <>
            How long transitions take, in ms, for <code>makeDuration</code> and{" "}
            <code>makeTransition</code>. When someone asks their system for reduced motion, every
            duration drops to {"0.01ms"}, so nothing built from them moves. Themes can change them.
          </>
        }
        items={durationItems}
        selected={durationName ? selected : undefined}
        addLabel="Add duration"
        addDisabled={why}
        onAdd={() => {
          const added = freeMotionName(
            durationNames,
            DURATION_PRESETS.map(([n]) => n),
            "duration"
          );
          const preset = DURATION_PRESETS.find(([n]) => n === added)?.[1];
          const longest = Math.max(0, ...Object.values(duration));
          update((d) => setMotion(d, "duration", added, preset ?? longest + 100));
          select(`${DURATION}.${added}`);
        }}
      >
        {durationName && duration[durationName] !== undefined && (
          <Card
            key={durationNames.indexOf(durationName)}
            name={durationName}
            taken={durationNames.filter((n) => n !== durationName)}
            label="Duration name"
            why={why}
            onRename={(to) => {
              update((d) => renameMotion(d, "duration", durationName, to));
              select(`${DURATION}.${to}`, { replace: true });
            }}
            onRemove={() => {
              update((d) => removeMotion(d, "duration", durationName));
              select(null, { replace: true });
            }}
          >
            <div className="field">
              <span className="field-label">
                Duration
                <FieldOverride path={`${DURATION}.${durationName}`} />
              </span>
              <div className="px">
                <NumberInput
                  value={duration[durationName]}
                  min={0}
                  allowMin
                  integer
                  label={`${durationName} duration in ms`}
                  onChange={(ms) => edit.set(`${DURATION}.${durationName}`, ms)}
                />
                <span>ms</span>
              </div>
              <FieldProblems at={`${DURATION}.${durationName}`} />
            </div>
            <p className="code">{`makeTransition("opacity", "${durationName}", "${exampleEasing}")`}</p>
          </Card>
        )}
      </ItemList>

      <ItemList
        title="Easings"
        label="easing"
        hint={
          <>
            How a transition speeds up and slows down, for <code>makeEasing</code> and{" "}
            <code>makeTransition</code>: a keyword (<code>ease-out</code>),{" "}
            <code>cubic-bezier(…)</code>, <code>linear(…)</code> or <code>steps(…)</code>. Things
            arriving should ease out; things leaving, ease in.
          </>
        }
        items={easingItems}
        selected={easingName ? selected : undefined}
        addLabel="Add easing"
        addDisabled={why}
        onAdd={() => {
          const added = freeMotionName(
            easingNames,
            EASING_PRESETS.map(([n]) => n),
            "easing"
          );
          const preset = EASING_PRESETS.find(([n]) => n === added)?.[1];
          update((d) => setMotion(d, "easing", added, preset ?? "ease-out"));
          select(`${EASING}.${added}`);
        }}
      >
        {easingName && easing[easingName] !== undefined && (
          <Card
            key={easingNames.indexOf(easingName)}
            name={easingName}
            taken={easingNames.filter((n) => n !== easingName)}
            label="Easing name"
            why={why}
            onRename={(to) => {
              update((d) => renameMotion(d, "easing", easingName, to));
              select(`${EASING}.${to}`, { replace: true });
            }}
            onRemove={() => {
              update((d) => removeMotion(d, "easing", easingName));
              select(null, { replace: true });
            }}
          >
            <div className="field">
              <span className="field-label">
                Curve
                <FieldOverride path={`${EASING}.${easingName}`} />
              </span>
              <EasingInput
                value={easing[easingName]}
                label={`${easingName} timing function`}
                onChange={(value) => edit.set(`${EASING}.${easingName}`, value)}
              />
              <FieldProblems at={`${EASING}.${easingName}`} />
            </div>
            <div className="field">
              <span className="field-label">Presets</span>
              <div className="presets">
                {EASING_PRESETS.map(([name, value, use]) => (
                  <ButtonRegular
                    key={name}
                    dxVariant="outlined"
                    dxSize="dense"
                    title={`${value}: ${use}`}
                    onClick={() => edit.set(`${EASING}.${easingName}`, value)}
                  >
                    {name}
                  </ButtonRegular>
                ))}
              </div>
            </div>
            <p className="code">{`makeTransition("opacity", "${exampleDuration}", "${easingName}")`}</p>
          </Card>
        )}
      </ItemList>
    </div>
  );
}
