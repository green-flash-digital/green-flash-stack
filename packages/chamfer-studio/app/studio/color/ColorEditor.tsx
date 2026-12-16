/**
 * The color editor: the vibe every hue color shares, and the palette, one
 * card per color. Edits follow the top bar (see editor/edit-target.ts): the
 * default's light values, dark mode's colors, or a theme's. Under a theme or
 * dark mode, colors and variants can be recolored but not added, renamed or
 * removed, so every theme makes the same tokens.
 */
import { useEffect, useState } from "react";

import { vibePresets, type VibeName, toHex } from "@chamfer-css/core/studio";
import { makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { InputColor } from "~/components/InputColor";
import { InputHue } from "~/components/InputHue";
import { InputSelect } from "~/components/InputSelect";
import { InputText } from "~/components/InputText";

import { structureNote } from "../editor/edit-target";
import {
  EditingNote,
  editorStyles,
  FieldOverride,
  NameInput,
  TOKEN_NAME
} from "../editor/EditorUi";
import { InfoTip } from "../editor/InfoTip";
import { problemsForTheme } from "../editor/item-status";
import {
  ItemList,
  itemStatus,
  pickSelected,
  useSelectedItem,
  type ListItem
} from "../editor/ItemList";
import { FieldProblems } from "../editor/Problems";
import { useEditTarget } from "../editor/useEditTarget";
import type { TokensDraft } from "../studio.compile";
import { useStudio } from "../studio.context";
import { colorTokens } from "./palette";
import { freeColorName, removeColor, renameColor } from "./palette-edit";

type PaletteEntry = NonNullable<NonNullable<TokensDraft["color"]>["palette"]>[string];
type Vibe = NonNullable<NonNullable<TokensDraft["color"]>["vibe"]>;
type Variants = PaletteEntry["variants"];
type VariantKind = "none" | "count" | "names" | "hex";

const VIBES = Object.keys(vibePresets) as VibeName[];

const styles = css`
  .hex > *,
  .named > * {
    min-width: 0;
  }

  .range {
    display: grid;
    grid-template-columns: minmax(0, 1fr) ${makeRem(44)};
    gap: ${makeSpace(8)};
    align-items: center;
    font-variant-numeric: tabular-nums;
  }

  .hex {
    display: flex;
    gap: ${makeSpace(8)};
    align-items: center;
  }

  .named {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: ${makeSpace(4)} ${makeSpace(8)};
    align-items: center;
  }
`;

function variantKind(variants: Variants): VariantKind {
  if (variants === undefined || variants === 0) return "none";
  if (typeof variants === "number") return "count";
  if (Array.isArray(variants)) return "names";
  return "hex";
}

function Range({
  min,
  max,
  value,
  label,
  onChange
}: {
  min: number;
  max: number;
  value: number;
  label: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="range">
      <input
        type="range"
        min={min}
        max={max}
        step={0.01}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span>{value.toFixed(2)}</span>
    </div>
  );
}

function VibeEditor() {
  const { update } = useStudio();
  const edit = useEditTarget();
  const vibe = edit.get<Vibe>("color.vibe");
  const palette = edit.get<Record<string, PaletteEntry>>(PATH) ?? {};
  const usesHue = Object.values(palette).some((c) => "hue" in c);
  // Dropping the vibe is the default's call; a theme or dark mode can only change it.
  const canRemove = edit.canChangeStructure("color.vibe");

  function setType(type: VibeName | "") {
    if (!type) {
      if (canRemove) update((d) => void delete d.color?.vibe);
      return;
    }
    const p = vibePresets[type];
    const round = (n: number) => Math.round(n * 100) / 100;
    edit.set("color.vibe", {
      type,
      lightness: round((p.minL + p.maxL) / 2),
      chroma: round((p.minC + p.maxC) / 2)
    });
  }

  const preset = vibe ? vibePresets[vibe.type] : undefined;
  return (
    <section>
      <h2>
        Vibe{" "}
        <InfoTip label="Vibe">
          The lightness and chroma every hue color shares, so they read as one family.
        </InfoTip>
      </h2>
      <div className="field">
        <span className="field-label">
          Type
          <FieldOverride path="color.vibe.type" />
        </span>
        <InputSelect
          dxSize="dense"
          value={vibe?.type ?? ""}
          onChange={(e) => setType(e.target.value as VibeName | "")}
        >
          <option value="" disabled={!canRemove}>
            None{usesHue ? " (hue colors need one)" : ""}
          </option>
          {VIBES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </InputSelect>
      </div>
      {vibe && preset && (
        <>
          <div className="field">
            <span className="field-label">
              Lightness
              <FieldOverride path="color.vibe.lightness" />
            </span>
            <Range
              min={preset.minL}
              max={preset.maxL}
              value={vibe.lightness}
              label="Lightness"
              onChange={(lightness) => edit.set("color.vibe.lightness", lightness)}
            />
          </div>
          <div className="field">
            <span className="field-label">
              Chroma
              <FieldOverride path="color.vibe.chroma" />
            </span>
            <Range
              min={preset.minC}
              max={preset.maxC}
              value={vibe.chroma}
              label="Chroma"
              onChange={(chroma) => edit.set("color.vibe.chroma", chroma)}
            />
          </div>
        </>
      )}
    </section>
  );
}

function HexInput({
  value,
  label = "Hex",
  onChange
}: {
  value: string;
  label?: string;
  onChange: (hex: string) => void;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div className="hex">
      <InputColor
        dxSize="dense"
        value={value}
        aria-label={`${label}, color picker`}
        onChange={(e) => onChange(e.target.value)}
      />
      <InputText
        dxSize="dense"
        value={text}
        aria-label={label}
        onChange={(e) => {
          setText(e.target.value);
          if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.target.value)) onChange(e.target.value);
        }}
        onBlur={() => setText(value)}
      />
    </div>
  );
}

/** `why`: set when variants can only be recolored here (a theme or dark mode), not reshaped. */
function VariantsEditor({
  name,
  entry,
  why
}: {
  name: string;
  entry: PaletteEntry;
  why: string | undefined;
}) {
  const edit = useEditTarget();
  const path = `${PATH}.${name}.variants`;
  const kind = variantKind(entry.variants);
  const isHex = "hex" in entry;
  const set = (variants: Variants) => edit.set(path, variants);

  function setKind(next: VariantKind) {
    if (next === "none") set(0);
    else if (next === "count") set(10);
    else if (next === "names") set(["light", "dark"]);
    else set({ light: isHex ? entry.hex : "#ffffff", dark: isHex ? entry.hex : "#000000" });
  }

  return (
    <>
      <div className="field">
        <span className="field-label">Variants</span>
        <InputSelect
          dxSize="dense"
          value={kind}
          disabled={Boolean(why)}
          title={why}
          onChange={(e) => setKind(e.target.value as VariantKind)}
        >
          <option value="none">None</option>
          <option value="count">Scale (50 … 900)</option>
          <option value="names">Named, generated</option>
          {isHex && <option value="hex">Named, exact hex</option>}
        </InputSelect>
      </div>
      {kind === "count" && (
        <div className="field">
          <span className="field-label">How many</span>
          <InputText
            dxSize="dense"
            dxType="number"
            min={1}
            max={20}
            value={entry.variants as number}
            readOnly={Boolean(why)}
            title={why}
            onChange={(e) => set(Math.max(1, Math.round(Number(e.target.value)) || 1))}
          />
        </div>
      )}
      {kind === "names" && (
        <NamesInput names={entry.variants as string[]} why={why} onChange={set} />
      )}
      {kind === "hex" &&
        (why ? (
          <ExactVariantColors name={name} variants={entry.variants as Record<string, string>} />
        ) : (
          <ExactVariants variants={entry.variants as Record<string, string>} onChange={set} />
        ))}
    </>
  );
}

/** Variant names, light to dark, comma separated; committed on blur. */
function NamesInput({
  names,
  why,
  onChange
}: {
  names: string[];
  why: string | undefined;
  onChange: (v: string[]) => void;
}) {
  const [text, setText] = useState(names.join(", "));
  useEffect(() => setText(names.join(", ")), [names]);
  const parsed = text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const bad = parsed.find((n) => !TOKEN_NAME.test(n) || n === "base");
  return (
    <div className="field">
      <span className="field-label">Names</span>
      <div>
        <InputText
          dxSize="dense"
          value={text}
          aria-label="Variant names, light to dark"
          readOnly={Boolean(why)}
          title={why}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => (bad || parsed.length === 0 ? setText(names.join(", ")) : onChange(parsed))}
        />
        {bad ? (
          <p className="error">&quot;{bad}&quot; can&apos;t be a variant name</p>
        ) : (
          <p className="hint">Light to dark, comma separated.</p>
        )}
      </div>
    </div>
  );
}

function ExactVariants({
  variants,
  onChange
}: {
  variants: Record<string, string>;
  onChange: (v: Record<string, string>) => void;
}) {
  const entries = Object.entries(variants);
  const replace = (index: number, key: string, hex: string) =>
    onChange(Object.fromEntries(entries.map((e, i) => (i === index ? [key, hex] : e))));
  return (
    <div className="named">
      {entries.map(([key, hex], i) => (
        <VariantRow
          key={i}
          name={key}
          hex={hex}
          taken={entries.map(([k]) => k).filter((k) => k !== key)}
          onChange={(k, h) => replace(i, k, h)}
          onRemove={() => onChange(Object.fromEntries(entries.filter((_, j) => j !== i)))}
        />
      ))}
      <ButtonRegular
        dxVariant="text"
        dxSize="dense"
        onClick={() => {
          let n = entries.length + 1;
          while (`variant-${n}` in variants) n++;
          onChange({ ...variants, [`variant-${n}`]: "#888888" });
        }}
      >
        Add variant
      </ButtonRegular>
    </div>
  );
}

/** Under a theme or dark mode: each exact variant's color, set or inherited one by one. */
function ExactVariantColors({
  name,
  variants
}: {
  name: string;
  variants: Record<string, string>;
}) {
  const edit = useEditTarget();
  return (
    <>
      {Object.entries(variants).map(([key, hex]) => {
        const path = `${PATH}.${name}.variants.${key}`;
        return (
          <div className="field" key={key}>
            <span className="field-label">
              {key}
              <FieldOverride path={path} />
            </span>
            <HexInput value={hex} label={`${key} hex`} onChange={(h) => edit.set(path, h)} />
          </div>
        );
      })}
    </>
  );
}

function VariantRow({
  name,
  hex,
  taken,
  onChange,
  onRemove
}: {
  name: string;
  hex: string;
  taken: string[];
  onChange: (name: string, hex: string) => void;
  onRemove: () => void;
}) {
  const [text, setText] = useState(name);
  useEffect(() => setText(name), [name]);
  const valid = TOKEN_NAME.test(text) && text !== "base" && !taken.includes(text);
  return (
    <>
      <InputText
        dxSize="dense"
        value={text}
        aria-label="Variant name"
        aria-invalid={!valid}
        onChange={(e) => setText(e.target.value.trim())}
        onBlur={() => (valid ? onChange(text, hex) : setText(name))}
      />
      <HexInput value={hex} label={`${name} hex`} onChange={(h) => onChange(name, h)} />
      <ButtonRegular
        dxVariant="text"
        dxSize="dense"
        onClick={onRemove}
        aria-label={`Remove ${name}`}
      >
        Remove
      </ButtonRegular>
    </>
  );
}

function ColorCard({
  name,
  entry,
  names,
  current,
  why,
  onRename,
  onRemove
}: {
  name: string;
  entry: PaletteEntry;
  names: string[];
  /** The color's value now, as the preview draws it. */
  current: string | undefined;
  /** Set when the color can be recolored here but not renamed, removed or reshaped. */
  why: string | undefined;
  onRename: (to: string) => void;
  onRemove: () => void;
}) {
  const edit = useEditTarget();
  const path = `${PATH}.${name}`;
  const isHue = "hue" in entry;
  const exactVariants = variantKind(entry.variants) === "hex";

  function setSource(source: "hue" | "hex") {
    if (source === (isHue ? "hue" : "hex")) return;
    // Start the hex where the hue color is now, so switching doesn't jump.
    const start = source === "hex" ? (current && toHex(current)) || "#888888" : 200;
    if (why) {
      // Only the source changes here; the variants stay the default's.
      edit.set(`${path}.${source}`, start);
      return;
    }
    // Exact-hex variants need a hex color; a hue color keeps just their names.
    const variants = entry.variants;
    const kept =
      variants && typeof variants === "object" && !Array.isArray(variants)
        ? Object.keys(variants)
        : variants;
    edit.set(path, { [source]: start, variants: kept });
  }

  return (
    <div className="card">
      <div className="card-head">
        <NameInput
          name={name}
          taken={names.filter((n) => n !== name)}
          label="Color name"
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
        <span className="field-label">Source</span>
        <InputSelect
          dxSize="dense"
          value={isHue ? "hue" : "hex"}
          onChange={(e) => setSource(e.target.value as "hue" | "hex")}
        >
          <option
            value="hue"
            disabled={Boolean(why) && exactVariants}
            title={why && exactVariants ? "Exact-hex variants need an exact hex color" : undefined}
          >
            Hue (from the vibe)
          </option>
          <option value="hex">Exact hex</option>
        </InputSelect>
      </div>
      <div className="field">
        <span className="field-label">
          {isHue ? "Hue" : "Hex"}
          <FieldOverride path={`${path}.${isHue ? "hue" : "hex"}`} />
        </span>
        {isHue ? (
          <InputHue value={entry.hue} dxOnChange={(hue) => edit.set(`${path}.hue`, hue)} />
        ) : (
          <HexInput value={entry.hex} onChange={(hex) => edit.set(`${path}.hex`, hex)} />
        )}
        <FieldProblems at={`${path}.${isHue ? "hue" : "hex"}`} />
      </div>
      <VariantsEditor name={name} entry={entry} why={why} />
    </div>
  );
}

const PATH = "color.palette";

/** "hue 209 · 10 steps": where the color comes from and its variants. */
function summary(entry: PaletteEntry): string {
  const source = "hue" in entry ? `hue ${entry.hue}` : entry.hex;
  const v = entry.variants;
  const variants =
    !v || v === 0
      ? ""
      : typeof v === "number"
        ? `${v} steps`
        : Array.isArray(v)
          ? v.join(", ")
          : Object.keys(v).join(", ");
  return variants ? `${source} · ${variants}` : source;
}

export function ColorEditor() {
  const { draft, update, build, css: rootCss, theme, mode } = useStudio();
  const edit = useEditTarget();
  const palette = edit.get<Record<string, PaletteEntry>>(PATH) ?? {};
  const names = Object.keys(palette);
  const why = edit.canChangeStructure(PATH) ? undefined : structureNote(edit.target);
  const [selectedId, select] = useSelectedItem();
  const values = new Map(
    colorTokens(rootCss, draft.prefix ?? "", theme, mode).map((t) => [t.token, t.value])
  );
  const problems = problemsForTheme(build.diagnostics, theme);

  const items: ListItem[] = names.map((name) => ({
    id: `${PATH}.${name}`,
    name,
    summary: `${summary(palette[name])}${edit.field(`${PATH}.${name}`).overridden ? " · set here" : ""}`,
    swatch: values.get(name),
    ...itemStatus({ status: "ok", label: "No problems" }, problems, `${PATH}.${name}`)
  }));
  const selected = pickSelected(
    selectedId,
    items.map((i) => i.id)
  );
  const name = selected?.slice(PATH.length + 1);

  return (
    <div className={classes(editorStyles, styles)}>
      <EditingNote colors />
      <VibeEditor />
      <ItemList
        title="Palette"
        label="color"
        items={items}
        selected={selected}
        addLabel="Add color"
        addDisabled={why}
        onAdd={() => {
          const added = freeColorName(draft);
          update((d) => {
            d.color ??= {};
            d.color.palette ??= {};
            d.color.palette[added] = { hex: "#888888", variants: 0 };
          });
          select(`${PATH}.${added}`);
        }}
      >
        {name && palette[name] && (
          <ColorCard
            // By position, so a rename doesn't remount the form.
            key={names.indexOf(name)}
            name={name}
            entry={palette[name]}
            names={names}
            current={values.get(name)}
            why={why}
            onRename={(to) => {
              update((d) => renameColor(d, name, to));
              select(`${PATH}.${to}`, { replace: true });
            }}
            onRemove={() => {
              update((d) => removeColor(d, name));
              select(null, { replace: true });
            }}
          />
        )}
      </ItemList>
    </div>
  );
}
