/**
 * The typography editor: fonts by the job they do (typeface, fallback, the
 * weights your app loads), and text styles built from them. A text style can
 * only pick its font's weights, and a weight a style uses can't be unloaded,
 * so the two stay valid against each other while you edit.
 */
import { useEffect, useState } from "react";

import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { InputSelect } from "~/components/InputSelect";
import { InputText } from "~/components/InputText";

import {
  EditingNote,
  editorStyles,
  FieldOverride,
  NameInput,
  NumberInput
} from "../editor/EditorUi";
import { InfoTip } from "../editor/InfoTip";
import {
  ItemList,
  itemStatus,
  pickSelected,
  useSelectedItem,
  type ListItem
} from "../editor/ItemList";
import { FieldProblems } from "../editor/Problems";
import { useEditTarget, useSection } from "../editor/useEditTarget";
import { useStudio } from "../studio.context";
import { useFontAvailability } from "./StudioFonts";
import {
  textCheck,
  BODY_LINE_HEIGHT,
  FONT_WEIGHTS,
  freeName,
  GENERIC_FALLBACKS,
  gradeText,
  letterSpacingEm,
  removeFont,
  removeText,
  renameFont,
  renameText,
  WEIGHT_NAMES,
  type Font,
  type FontWeightName,
  type TextStyle
} from "./typography";

const CUSTOM = "__custom";
const ROLE_SUGGESTIONS = ["sans", "serif", "mono", "display", "brand"];

const styles = css`
  .weights {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(${makeRem(110)}, 1fr));
    gap: ${makeSpace(4)} ${makeSpace(8)};
    font-size: ${makeRem(12)};

    label {
      display: flex;
      align-items: center;
      gap: ${makeSpace(4)};
    }

    .used {
      opacity: 0.6;
    }
  }

  .stack {
    display: grid;
    gap: ${makeSpace(4)};
  }

  .status {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeSpace(4)} ${makeSpace(12)};
    margin: ${makeSpace(4)} 0 0;
    font-size: ${makeRem(12)};
  }

  .ok {
    color: ${makeColor("success-700")};
  }

  .meh {
    color: ${makeColor("warning")};
  }

  .bad {
    color: ${makeColor("danger")};
  }

  .unit {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: ${makeSpace(8)};
    align-items: center;
    font-family: ${makeFontFamily("mono")};
    font-size: ${makeRem(12)};
  }
`;

/** A text field that commits non-empty values on blur or Enter. */
function CommitText({
  value,
  label,
  placeholder,
  onCommit
}: {
  value: string;
  label: string;
  placeholder?: string;
  onCommit: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const commit = () => (text.trim() ? onCommit(text.trim()) : setText(value));
  return (
    <InputText
      dxSize="dense"
      value={text}
      aria-label={label}
      placeholder={placeholder}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && commit()}
    />
  );
}

/** The loaded weight nearest to `weight`, for when a style moves to a font without it. */
function nearestWeight(weight: FontWeightName, loaded: FontWeightName[]): FontWeightName {
  const target = FONT_WEIGHTS[weight];
  return [...loaded].sort(
    (a, b) => Math.abs(FONT_WEIGHTS[a] - target) - Math.abs(FONT_WEIGHTS[b] - target)
  )[0];
}

function FontCard({
  role,
  font,
  roles,
  usedBy,
  available,
  why,
  onRename,
  onRemove
}: {
  role: string;
  font: Font;
  roles: string[];
  /** Set when it can't be renamed, removed or change its weights here (under a theme). */
  why: string | undefined;
  /** Text styles using this font, by the weight they use. */
  usedBy: { style: string; weight: FontWeightName }[];
  available: boolean | null;
  onRename: (to: string) => void;
  onRemove: () => void;
}) {
  const edit = useEditTarget();
  const path = `font.${role}`;
  const fallback = font.fallback ?? "sans-serif";
  const generic = GENERIC_FALLBACKS.includes(fallback);

  // Weights are tokens (makeFontWeight), so only the default changes them.
  function toggleWeight(weight: FontWeightName, on: boolean) {
    const next = new Set(font.weights);
    if (on) next.add(weight);
    else next.delete(weight);
    // Kept in weight order, so the file reads light to bold.
    edit.set(
      `${path}.weights`,
      WEIGHT_NAMES.filter((w) => next.has(w))
    );
  }

  return (
    <div className="card">
      <div className="card-head">
        <NameInput
          name={role}
          taken={roles.filter((r) => r !== role)}
          label="Font role"
          disabled={why}
          onRename={onRename}
        />
        {!why && (
          <ButtonRegular
            dxVariant="text"
            dxSize="dense"
            disabled={usedBy.length > 0}
            title={
              usedBy.length > 0 ? `Used by ${usedBy.map((u) => u.style).join(", ")}` : undefined
            }
            onClick={onRemove}
            aria-label={`Remove ${role}`}
          >
            Remove
          </ButtonRegular>
        )}
      </div>
      <div className="field">
        <span className="field-label">
          Typeface
          <FieldOverride path={`${path}.name`} />
        </span>
        <div>
          <CommitText
            value={font.name}
            label={`${role} typeface`}
            placeholder="Source Sans 3"
            onCommit={(name) => edit.set(`${path}.name`, name)}
          />
          {available === false && (
            <p className="hint">Not in this browser, so the preview shows the fallback.</p>
          )}
        </div>
        <FieldProblems at={`font.${role}.name`} />
      </div>
      <div className="field">
        <span className="field-label">
          Fallback
          <FieldOverride path={`${path}.fallback`} />
        </span>
        <div className="stack">
          <InputSelect
            dxSize="dense"
            value={generic ? fallback : CUSTOM}
            aria-label={`${role} fallback`}
            onChange={(e) =>
              edit.set(
                `${path}.fallback`,
                e.target.value === CUSTOM ? `${font.name}, sans-serif` : e.target.value
              )
            }
          >
            {GENERIC_FALLBACKS.map((g) => (
              <option key={g} value={g}>
                {g} (system stack)
              </option>
            ))}
            <option value={CUSTOM}>Custom CSS list…</option>
          </InputSelect>
          {!generic && (
            <CommitText
              value={fallback}
              label={`${role} fallback CSS`}
              onCommit={(value) => edit.set(`${path}.fallback`, value)}
            />
          )}
        </div>
        <FieldProblems at={`font.${role}.fallback`} />
      </div>
      <div className="field">
        <span className="field-label">
          Weights{" "}
          <InfoTip label="Weights">
            The weights your app loads. Text styles can only use these.
          </InfoTip>
        </span>
        <div className="weights">
          {WEIGHT_NAMES.map((weight) => {
            const users = usedBy.filter((u) => u.weight === weight).map((u) => u.style);
            const checked = font.weights.includes(weight);
            const locked =
              Boolean(why) || (checked && (users.length > 0 || font.weights.length === 1));
            return (
              <label
                key={weight}
                className={classes({ used: locked })}
                title={
                  why
                    ? why
                    : users.length > 0
                      ? `Used by ${users.join(", ")}`
                      : locked
                        ? "A font needs at least one weight"
                        : undefined
                }
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={locked}
                  onChange={(e) => toggleWeight(weight, e.target.checked)}
                />
                {weight} {FONT_WEIGHTS[weight]}
              </label>
            );
          })}
        </div>
        <FieldProblems at={`font.${role}.weights`} />
      </div>
    </div>
  );
}

function TextCard({
  name,
  style,
  names,
  fonts,
  why,
  onRename,
  onRemove
}: {
  name: string;
  style: TextStyle;
  names: string[];
  fonts: Record<string, Font>;
  /** Set when it can't be renamed or removed here (under a theme). */
  why: string | undefined;
  onRename: (to: string) => void;
  onRemove: () => void;
}) {
  const { update } = useStudio();
  const edit = useEditTarget();
  const path = `text.${name}`;
  const font = fonts[style.font];
  const loaded = font?.weights ?? [];
  const grade = gradeText(style);
  const label = (text: string, key: string) => (
    <span className="field-label">
      {text}
      <FieldOverride path={`${path}.${key}`} />
    </span>
  );

  return (
    <div className="card">
      <div className="card-head">
        <NameInput
          name={name}
          taken={names.filter((n) => n !== name)}
          label="Text style name"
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
        {label("Font", "font")}
        <InputSelect
          dxSize="dense"
          value={style.font}
          aria-label={`${name} font`}
          onChange={(e) => {
            edit.set(`${path}.font`, e.target.value);
            // Keep the weight one the new font loads.
            const weights = fonts[e.target.value]?.weights ?? [];
            if (weights.length > 0 && !weights.includes(style.weight)) {
              edit.set(`${path}.weight`, nearestWeight(style.weight, weights));
            }
          }}
        >
          {!font && <option value={style.font}>{style.font} (not a font)</option>}
          {Object.entries(fonts).map(([role, f]) => (
            <option key={role} value={role}>
              {role} ({f.name})
            </option>
          ))}
        </InputSelect>
        <FieldProblems at={`text.${name}.font`} />
      </div>
      <div className="field">
        {label("Weight", "weight")}
        <InputSelect
          dxSize="dense"
          value={style.weight}
          aria-label={`${name} weight`}
          onChange={(e) => edit.set(`${path}.weight`, e.target.value as FontWeightName)}
        >
          {!loaded.includes(style.weight) && (
            <option value={style.weight}>{style.weight} (not loaded)</option>
          )}
          {loaded.map((w) => (
            <option key={w} value={w}>
              {w} {FONT_WEIGHTS[w]}
            </option>
          ))}
        </InputSelect>
        <FieldProblems at={`text.${name}.weight`} />
      </div>
      <div className="field">
        {label("Size", "size")}
        <div className="unit">
          <NumberInput
            value={style.size}
            label={`${name} size in px`}
            onChange={(size) => edit.set(`${path}.size`, size)}
          />
          <span>px</span>
        </div>
        <FieldProblems at={`text.${name}.size`} />
      </div>
      <div className="field">
        {label("Line height", "lineHeight")}
        <div className="unit">
          <NumberInput
            value={style.lineHeight}
            step={0.05}
            label={`${name} line height`}
            invalid={!grade.lineHeight.pass}
            onChange={(lineHeight) => edit.set(`${path}.lineHeight`, lineHeight)}
          />
          <span>× size</span>
        </div>
        <FieldProblems at={`text.${name}.lineHeight`} />
      </div>
      <div className="field">
        {label("Tracking", "letterSpacing")}
        <div className="unit">
          <NumberInput
            value={letterSpacingEm(style.letterSpacing ?? 0)}
            step={0.01}
            min={-1}
            allowMin
            label={`${name} letter spacing in em`}
            onChange={(em) => {
              const at = `${path}.letterSpacing`;
              const field = edit.field(at);
              if (em !== 0) edit.set(at, `${em}em`);
              // 0 is no letterSpacing at all: drop it at the top level, or inherit when that's 0 too.
              else if (field.base)
                update((d) => {
                  delete (d.text as Record<string, TextStyle> | undefined)?.[name]?.letterSpacing;
                });
              else if (!field.inherited) edit.reset(at);
              else edit.set(at, "0em");
            }}
          />
          <span>em</span>
        </div>
        <FieldProblems at={`text.${name}.letterSpacing`} />
      </div>
      <p className="status">
        <span className={grade.size === "ok" ? "ok" : grade.size === "small" ? "meh" : "bad"}>
          {grade.size === "ok"
            ? grade.large
              ? "Large text"
              : "Body size"
            : grade.size === "small"
              ? "Small (captions)"
              : "Under 12px"}
        </span>
        <span
          className={
            grade.lineHeight.pass
              ? "ok"
              : grade.lineHeight.target === BODY_LINE_HEIGHT
                ? "meh"
                : "bad"
          }
        >
          {grade.lineHeight.pass
            ? "Line height OK"
            : grade.lineHeight.target === BODY_LINE_HEIGHT
              ? `Line height under ${BODY_LINE_HEIGHT}`
              : "Lines collide"}
        </span>
        {grade.tightTracking && <span className="meh">Tight tracking at this size</span>}
      </p>
    </div>
  );
}

export function TypographyEditor() {
  const { update } = useStudio();
  const { edit, why, problems, setHere } = useSection("font");
  const fonts = edit.get<Record<string, Font>>("font") ?? {};
  const texts = edit.get<Record<string, TextStyle>>("text") ?? {};
  const roles = Object.keys(fonts);
  const names = Object.keys(texts);
  const available = useFontAvailability(Object.values(fonts).map((f) => f.name));
  const [selectedId, select] = useSelectedItem();

  const fontItems: ListItem[] = roles.map((role) => {
    const font = fonts[role];
    return {
      id: `font.${role}`,
      name: role,
      summary: `${font.name} · ${font.weights.length} weight${font.weights.length === 1 ? "" : "s"}${setHere(`font.${role}`)}`,
      ...itemStatus(
        available(font.name) === false
          ? { status: "warning", label: "Not in this browser, so previews show the fallback" }
          : { status: "ok", label: `${font.name} draws in this browser` },
        problems,
        `font.${role}`
      )
    };
  });
  const textItems: ListItem[] = names.map((name) => {
    const t = texts[name];
    return {
      id: `text.${name}`,
      name,
      summary: `${t.font} ${t.weight} · ${t.size}/${t.lineHeight}${setHere(`text.${name}`)}`,
      ...itemStatus(textCheck(t), problems, `text.${name}`)
    };
  });
  const selected = pickSelected(
    selectedId,
    [...fontItems, ...textItems].map((i) => i.id)
  );
  const role = selected?.startsWith("font.") ? selected.slice(5) : undefined;
  const textName = selected?.startsWith("text.") ? selected.slice(5) : undefined;

  return (
    <div className={classes(editorStyles, styles)}>
      <EditingNote />
      <ItemList
        title="Fonts"
        label="font"
        hint={
          <>
            Named by their job (sans, mono, display), so a theme can swap the typeface behind{" "}
            <code>makeFontFamily(&quot;sans&quot;)</code>.
          </>
        }
        items={fontItems}
        selected={role ? selected : undefined}
        addLabel="Add font"
        addDisabled={why}
        onAdd={() => {
          const added = ROLE_SUGGESTIONS.find((r) => !roles.includes(r)) ?? freeName(roles, "font");
          update((d) => {
            (d as { font?: Record<string, Font> }).font ??= {};
            (d.font as Record<string, Font>)[added] = {
              name: added === "mono" ? "JetBrains Mono" : "Inter",
              fallback: added === "mono" ? "monospace" : added === "serif" ? "serif" : "sans-serif",
              weights: ["regular", "bold"]
            };
          });
          select(`font.${added}`);
        }}
      >
        {role && fonts[role] && (
          <FontCard
            // By position, so a rename doesn't remount the form.
            key={roles.indexOf(role)}
            role={role}
            font={fonts[role]}
            roles={roles}
            available={available(fonts[role].name)}
            why={why}
            usedBy={Object.entries(texts)
              .filter(([, t]) => t.font === role)
              .map(([style, t]) => ({ style, weight: t.weight }))}
            onRename={(to) => {
              update((d) => renameFont(d, role, to));
              select(`font.${to}`, { replace: true });
            }}
            onRemove={() => {
              update((d) => removeFont(d, role));
              select(null, { replace: true });
            }}
          />
        )}
      </ItemList>
      <ItemList
        title="Text styles"
        label="text style"
        hint={
          <>
            Set all at once with <code>makeText</code>. Each uses one of your fonts, in a weight it
            loads.
          </>
        }
        items={textItems}
        selected={textName ? selected : undefined}
        addLabel="Add text style"
        addDisabled={why ?? (roles.length === 0 ? "Add a font first" : undefined)}
        onAdd={() => {
          const added = freeName(names, "style");
          const first = roles[0];
          const weights = fonts[first].weights;
          update((d) => {
            (d as { text?: Record<string, TextStyle> }).text ??= {};
            (d.text as Record<string, TextStyle>)[added] = {
              font: first,
              weight: weights.includes("regular") ? "regular" : weights[0],
              size: 16,
              lineHeight: BODY_LINE_HEIGHT
            };
          });
          select(`text.${added}`);
        }}
      >
        {textName && texts[textName] && (
          <TextCard
            key={names.indexOf(textName)}
            name={textName}
            style={texts[textName]}
            names={names}
            fonts={fonts}
            why={why}
            onRename={(to) => {
              update((d) => renameText(d, textName, to));
              select(`text.${to}`, { replace: true });
            }}
            onRemove={() => {
              update((d) => removeText(d, textName));
              select(null, { replace: true });
            }}
          />
        )}
      </ItemList>
    </div>
  );
}
