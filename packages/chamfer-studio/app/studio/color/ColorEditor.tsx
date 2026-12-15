/**
 * The color editor: the vibe every hue color shares, and the palette, one
 * card per color. Edits go to the top-level (default, light) values; themes
 * and dark mode get their own editing in step 4.
 */
import { useEffect, useState } from "react";

import { vibePresets, type VibeName } from "@chamfer-css/core/client";
import { toHex } from "@chamfer-css/core/color";
import { makeColor, makeFontWeight, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { InputColor } from "~/components/InputColor";
import { InputHue } from "~/components/InputHue";
import { InputSelect } from "~/components/InputSelect";
import { InputText } from "~/components/InputText";

import type { TokensDraft } from "../studio.compile";
import { useStudio } from "../studio.context";
import { colorTokens } from "./palette";
import { freeColorName, removeColor, renameColor } from "./palette-edit";

type PaletteEntry = NonNullable<NonNullable<TokensDraft["color"]>["palette"]>[string];
type Variants = PaletteEntry["variants"];
type VariantKind = "none" | "count" | "names" | "hex";

const VIBES = Object.keys(vibePresets) as VibeName[];
const TOKEN_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const styles = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${makeSpace(24)};
  font-size: ${makeRem(14)};
  min-width: 0;

  .field > *,
  .hex > *,
  .named > * {
    min-width: 0;
  }

  h2 {
    margin: 0 0 ${makeSpace(8)};
    font-size: ${makeRem(13)};
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.6;
  }

  .note {
    margin: 0;
    padding: ${makeSpace(8)} ${makeSpace(12)};
    border-radius: ${makeRem(6)};
    background: ${makeColor("warning", { opacity: 0.12 })};
    font-size: ${makeRem(13)};
  }

  .field {
    display: grid;
    grid-template-columns: ${makeRem(80)} minmax(0, 1fr);
    align-items: center;
    gap: ${makeSpace(8)};
    margin-bottom: ${makeSpace(8)};
  }

  .field-label {
    font-weight: ${makeFontWeight("mulish-semi-bold")};
    font-size: ${makeRem(13)};
  }

  .range {
    display: grid;
    grid-template-columns: minmax(0, 1fr) ${makeRem(44)};
    gap: ${makeSpace(8)};
    align-items: center;
    font-variant-numeric: tabular-nums;
  }

  .hint {
    margin: 0;
    font-size: ${makeRem(12)};
    opacity: 0.7;
  }

  .card {
    padding: ${makeSpace(12)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
    border-radius: ${makeRem(8)};
    margin-bottom: ${makeSpace(8)};
  }

  .card-head {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: ${makeSpace(8)};
    margin-bottom: ${makeSpace(8)};
  }

  .error {
    color: ${makeColor("danger")};
    font-size: ${makeRem(12)};
    margin: ${makeSpace(4)} 0 0;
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
  onChange
}: {
  min: number;
  max: number;
  value: number;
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
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span>{value.toFixed(2)}</span>
    </div>
  );
}

function VibeEditor() {
  const { draft, update } = useStudio();
  const vibe = draft.color?.vibe;
  const usesHue = Object.values(draft.color?.palette ?? {}).some((c) => "hue" in c);

  function setType(type: VibeName | "") {
    update((d) => {
      d.color ??= {};
      if (!type) {
        delete d.color.vibe;
        return;
      }
      const p = vibePresets[type];
      const round = (n: number) => Math.round(n * 100) / 100;
      d.color.vibe = {
        type,
        lightness: round((p.minL + p.maxL) / 2),
        chroma: round((p.minC + p.maxC) / 2)
      };
    });
  }

  const preset = vibe ? vibePresets[vibe.type] : undefined;
  return (
    <section>
      <h2>Vibe</h2>
      <p className="hint">
        The lightness and chroma every hue color shares, so they read as one family.
      </p>
      <div className="field">
        <span className="field-label">Type</span>
        <InputSelect
          dxSize="dense"
          value={vibe?.type ?? ""}
          onChange={(e) => setType(e.target.value as VibeName | "")}
        >
          <option value="">None{usesHue ? " (hue colors need one)" : ""}</option>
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
            <span className="field-label">Lightness</span>
            <Range
              min={preset.minL}
              max={preset.maxL}
              value={vibe.lightness}
              onChange={(lightness) =>
                update((d) => {
                  if (d.color?.vibe) d.color.vibe.lightness = lightness;
                })
              }
            />
          </div>
          <div className="field">
            <span className="field-label">Chroma</span>
            <Range
              min={preset.minC}
              max={preset.maxC}
              value={vibe.chroma}
              onChange={(chroma) =>
                update((d) => {
                  if (d.color?.vibe) d.color.vibe.chroma = chroma;
                })
              }
            />
          </div>
        </>
      )}
    </section>
  );
}

/** A name field that renames on blur or Enter, so half-typed names never reach the draft. */
function NameInput({ name, taken }: { name: string; taken: string[] }) {
  const { update } = useStudio();
  const [value, setValue] = useState(name);
  useEffect(() => setValue(name), [name]);

  const error =
    value === name
      ? undefined
      : !TOKEN_NAME.test(value)
        ? "Lowercase letters, numbers and single dashes"
        : taken.includes(value)
          ? `"${value}" is taken`
          : undefined;

  function commit() {
    if (value === name) return;
    if (error) return setValue(name);
    update((d) => renameColor(d, name, value));
  }

  return (
    <div>
      <InputText
        dxSize="dense"
        value={value}
        aria-label="Color name"
        aria-invalid={Boolean(error)}
        onChange={(e) => setValue(e.target.value.trim())}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") setValue(name);
        }}
      />
      {error && <p className="error">{error}</p>}
    </div>
  );
}

function HexInput({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div className="hex">
      <InputColor dxSize="dense" value={value} onChange={(e) => onChange(e.target.value)} />
      <InputText
        dxSize="dense"
        value={text}
        aria-label="Hex"
        onChange={(e) => {
          setText(e.target.value);
          if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.target.value)) onChange(e.target.value);
        }}
        onBlur={() => setText(value)}
      />
    </div>
  );
}

function VariantsEditor({ name, entry }: { name: string; entry: PaletteEntry }) {
  const { update } = useStudio();
  const kind = variantKind(entry.variants);
  const isHex = "hex" in entry;
  const set = (variants: Variants) =>
    update((d) => {
      const color = d.color?.palette?.[name];
      if (color) color.variants = variants as never;
    });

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
            onChange={(e) => set(Math.max(1, Math.round(Number(e.target.value)) || 1))}
          />
        </div>
      )}
      {kind === "names" && <NamesInput names={entry.variants as string[]} onChange={set} />}
      {kind === "hex" && (
        <ExactVariants variants={entry.variants as Record<string, string>} onChange={set} />
      )}
    </>
  );
}

/** Variant names, light to dark, comma separated; committed on blur. */
function NamesInput({ names, onChange }: { names: string[]; onChange: (v: string[]) => void }) {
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
      <HexInput value={hex} onChange={(h) => onChange(name, h)} />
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

function ColorCard({ name, entry, names }: { name: string; entry: PaletteEntry; names: string[] }) {
  const { update, css: rootCss, draft } = useStudio();
  const isHue = "hue" in entry;

  function setSource(source: "hue" | "hex") {
    if (source === (isHue ? "hue" : "hex")) return;
    // Start the hex where the hue color is now, so switching doesn't jump.
    const current = colorTokens(rootCss, draft.prefix ?? "", "default", "light").find(
      (t) => t.token === name
    );
    update((d) => {
      const palette = d.color?.palette;
      if (!palette?.[name]) return;
      const variants = palette[name].variants;
      // Exact-hex variants need a hex color; a hue color keeps just their names.
      const kept =
        variants && typeof variants === "object" && !Array.isArray(variants)
          ? Object.keys(variants)
          : variants;
      palette[name] =
        source === "hex"
          ? { hex: (current && toHex(current.value)) || "#888888", variants: kept }
          : { hue: 200, variants: kept };
    });
  }

  return (
    <div className="card">
      <div className="card-head">
        <NameInput name={name} taken={names.filter((n) => n !== name)} />
        <ButtonRegular
          dxVariant="text"
          dxSize="dense"
          onClick={() => update((d) => removeColor(d, name))}
          aria-label={`Remove ${name}`}
        >
          Remove
        </ButtonRegular>
      </div>
      <div className="field">
        <span className="field-label">Source</span>
        <InputSelect
          dxSize="dense"
          value={isHue ? "hue" : "hex"}
          onChange={(e) => setSource(e.target.value as "hue" | "hex")}
        >
          <option value="hue">Hue (from the vibe)</option>
          <option value="hex">Exact hex</option>
        </InputSelect>
      </div>
      <div className="field">
        <span className="field-label">{isHue ? "Hue" : "Hex"}</span>
        {isHue ? (
          <InputHue
            value={entry.hue}
            dxOnChange={(hue) =>
              update((d) => {
                const color = d.color?.palette?.[name];
                if (color && "hue" in color) color.hue = hue;
              })
            }
          />
        ) : (
          <HexInput
            value={entry.hex}
            onChange={(hex) =>
              update((d) => {
                const color = d.color?.palette?.[name];
                if (color && "hex" in color) color.hex = hex;
              })
            }
          />
        )}
      </div>
      <VariantsEditor name={name} entry={entry} />
    </div>
  );
}

export function ColorEditor() {
  const { draft, update, theme, mode } = useStudio();
  const palette = draft.color?.palette ?? {};
  const names = Object.keys(palette);

  return (
    <div className={styles}>
      {(theme !== "default" || mode === "dark") && (
        <p className="note">
          You&apos;re previewing {theme !== "default" ? `the “${theme}” theme` : "dark mode"}. Edits
          here change the default, light values; the preview shows them through the{" "}
          {theme !== "default" ? "theme's" : "dark"} overrides.
        </p>
      )}
      <VibeEditor />
      <section>
        <h2>Palette</h2>
        {names.map((name, i) => (
          // By position, so a rename doesn't remount the card.
          <ColorCard key={i} name={name} entry={palette[name]} names={names} />
        ))}
        <ButtonRegular
          dxVariant="outlined"
          dxSize="dense"
          onClick={() =>
            update((d) => {
              d.color ??= {};
              d.color.palette ??= {};
              d.color.palette[freeColorName(d)] = { hex: "#888888", variants: 0 };
            })
          }
        >
          Add color
        </ButtonRegular>
      </section>
    </div>
  );
}
