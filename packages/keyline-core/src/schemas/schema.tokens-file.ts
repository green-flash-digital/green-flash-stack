/**
 * The shape of `.keyline/tokens.json`: one section per built-in, plus `custom`
 * for your own utils' values.
 *
 * Built-in sections are what Studio edits. `custom.<name>` holds the values
 * of the util in `.keyline/utils/<name>.ts`; Studio leaves it alone.
 */
import { z } from "zod";

import { FONT_WEIGHTS, type FontWeightName } from "../runtime/built-ins/fontWeights.js";

// ---- names ------------------------------------------------------------------

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const CAMEL = /^[a-z][a-zA-Z0-9]*$/;

/** A token name: kebab-case, because it becomes part of a CSS variable. */
export const TokenNameSchema = z
  .string()
  .regex(KEBAB, { error: "Use kebab-case: lowercase letters, numbers and dashes (primary-50)" });

/** A util name: camelCase, because it becomes `make<Name>`. */
export const UtilNameSchema = z.string().regex(CAMEL, {
  error: "Use camelCase: a lowercase letter, then letters and numbers (focusRing)"
});

const HexSchema = z
  .string()
  .regex(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i, { error: "Use a hex color (#0f172a)" });

// ---- base -------------------------------------------------------------------

export const GridCheckSchema = z
  .enum(["error", "warn", "off"])
  .describe(
    "What happens when a size or space value isn't a multiple of `grid`: fail the build, warn, or nothing."
  );
export type GridCheck = z.infer<typeof GridCheckSchema>;

export const ContrastCheckSchema = z
  .enum(["error", "warn", "off"])
  .describe(
    "What happens when a semantic role or the focus ring is under its WCAG contrast (4.5:1 for text, 3:1 for the ring): fail the build, warn, or nothing."
  );
export type ContrastCheck = z.infer<typeof ContrastCheckSchema>;

const BaseSchema = z
  .strictObject({
    fontSize: z
      .number()
      .positive()
      .default(16)
      .describe("The root font size in px; rem values are px / fontSize."),
    grid: z
      .number()
      .int()
      .positive()
      .default(4)
      .describe(
        "The baseline grid in px. Space steps are multiples of it, and sizes and space values are checked against it (see gridCheck). 4 suits dense tools; 8 suits roomier sites."
      ),
    gridCheck: GridCheckSchema.default("error"),
    contrastCheck: ContrastCheckSchema.default("warn")
  })
  .prefault({});

// ---- color ------------------------------------------------------------------

/** Each vibe's allowed lightness and chroma; every `hue` color shares one. */
export const vibePresets = {
  jewel: { minL: 0.4, maxL: 0.65, minC: 0.14, maxC: 0.22 },
  pastel: { minL: 0.8, maxL: 0.92, minC: 0.04, maxC: 0.1 },
  earth: { minL: 0.4, maxL: 0.65, minC: 0.05, maxC: 0.1 },
  neutral: { minL: 0.5, maxL: 0.9, minC: 0.0, maxC: 0.02 },
  fluorescent: { minL: 0.75, maxL: 0.9, minC: 0.22, maxC: 0.28 }
} as const;
export type VibeName = keyof typeof vibePresets;

function makeVibeTypeSchema<T extends VibeName>(type: T) {
  const p = vibePresets[type];
  return z.object({
    type: z.literal(type),
    lightness: z.number().min(p.minL).max(p.maxL),
    chroma: z.number().min(p.minC).max(p.maxC)
  });
}

export const VibeJewelSchema = makeVibeTypeSchema("jewel");
export const VibePastelSchema = makeVibeTypeSchema("pastel");
export const VibeEarthSchema = makeVibeTypeSchema("earth");
export const VibeNeutralSchema = makeVibeTypeSchema("neutral");
export const VibeFluorescentSchema = makeVibeTypeSchema("fluorescent");

export const VibeSchema = z.discriminatedUnion("type", [
  VibeJewelSchema,
  VibePastelSchema,
  VibeEarthSchema,
  VibeNeutralSchema,
  VibeFluorescentSchema
]);
export type KeylineColorVibe = z.infer<typeof VibeSchema>;

const VariantCountSchema = z
  .number()
  .int()
  .min(0)
  .describe("How many variants to generate, named 50, 100 … 900. 0 for none.");
const VariantNamesSchema = z
  .array(
    TokenNameSchema.refine((name) => name !== "base", {
      error: '"base" is the color itself; name its variants something else'
    })
  )
  .describe('Variants to generate, light to dark, with these names (e.g. ["light", "dark"]).');

const HueColorSchema = z.strictObject({
  hue: z
    .number()
    .min(0)
    .max(360)
    .describe("Hue in degrees; lightness and chroma come from `vibe`."),
  variants: z.union([VariantCountSchema, VariantNamesSchema]).default(0)
});

const HexColorSchema = z.strictObject({
  hex: HexSchema,
  variants: z
    .union([
      VariantCountSchema,
      VariantNamesSchema,
      z.record(TokenNameSchema, HexSchema).describe("Variants by name, each with its own hex.")
    ])
    .default(0)
});

const ColorSchema = z
  .strictObject({
    vibe: VibeSchema.optional().describe(
      "The lightness and chroma every `hue` color shares. Required if any color uses `hue`."
    ),
    palette: z.record(TokenNameSchema, z.union([HueColorSchema, HexColorSchema])).default({})
  })
  .prefault({})
  .superRefine((color, ctx) => {
    if (color.vibe) return;
    for (const [name, entry] of Object.entries(color.palette)) {
      if ("hue" in entry) {
        ctx.addIssue({
          code: "custom",
          path: ["palette", name, "hue"],
          message: `"${name}" uses a hue, so color.vibe is required.`
        });
      }
    }
  });

// ---- semantic ---------------------------------------------------------------

const SemanticRoleSchema = z.strictObject({
  light: TokenNameSchema.describe("The color token used in light mode (e.g. neutral-900)."),
  dark: TokenNameSchema.describe("The color token used in dark mode."),
  on: TokenNameSchema.optional().describe(
    "The role this one is drawn on (text on a surface). The build checks 4.5:1 contrast against it in each mode."
  )
});

// ---- space, size, breakpoint ------------------------------------------------

const SpaceSchema = z
  .union([
    z.strictObject({
      steps: z
        .number()
        .int()
        .min(1)
        .describe("How many grid steps: 10 on a 4px grid gives 4, 8 … 40.")
    }),
    z.strictObject({
      values: z
        .array(z.number().positive())
        .min(1)
        .describe("Exact px values. Checked against the grid.")
    })
  ])
  .default({ steps: 10 });

export const DEFAULT_BREAKPOINTS = {
  mobile: 480,
  tablet: 768,
  laptop: 1024,
  desktop: 1280,
  "ultra-wide": 1536
};

const ContainerSchema = z
  .strictObject({
    names: z
      .array(TokenNameSchema)
      .default([])
      .refine((names) => new Set(names).size === names.length, {
        error: "Each container name once"
      })
      .describe("Containers by name (card, sidebar), for makeContainer and makeContainerQuery."),
    widths: z
      .record(TokenNameSchema, z.number().positive())
      .default({})
      .describe("Container widths in px (sm, md, lg), for makeContainerQuery.")
  })
  .prefault({})
  .describe(
    "Container queries: elements named as containers, and the widths their children respond to. The same in every theme."
  );

// ---- font & text -------------------------------------------------------------

/** Generic fallbacks a font can name, and the stacks they expand to. */
export const FONT_FALLBACKS = {
  "sans-serif":
    'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
  serif: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
  monospace: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace'
} as const;
export type FontFallback = keyof typeof FONT_FALLBACKS;

export { FONT_WEIGHTS, type FontWeightName };

const FontWeightSchema = z.enum(Object.keys(FONT_WEIGHTS) as [FontWeightName, ...FontWeightName[]]);

/** A font, named by the job it does (sans, mono, display), so a theme can swap the typeface behind it. */
const FontSchema = z.strictObject({
  name: z.string().min(1).describe('The typeface, as CSS knows it: "Source Sans 3".'),
  fallback: z
    .string()
    .min(1)
    .default("sans-serif")
    .describe(
      'Used until (or unless) the typeface loads: "sans-serif", "serif" or "monospace" for a good system stack, or your own CSS list.'
    ),
  weights: z
    .array(FontWeightSchema)
    .min(1)
    .describe("The weights your app loads this typeface in. Text styles may only use these.")
});

/** "-0.02em" or -0.02 (em). */
const LetterSpacingSchema = z
  .union([
    z.number(),
    z.string().regex(/^-?(\d+(\.\d*)?|\.\d+)em$/, { error: 'Use em, e.g. "-0.02em"' })
  ])
  .default(0)
  .describe('In em, so it scales with the size: "-0.02em" (a bare number is em too).');

/** A text style: makeText("heading") sets all of it at once. */
const TextSchema = z.strictObject({
  font: TokenNameSchema.describe("Which font (a key of `font`): sans, mono…"),
  weight: FontWeightSchema.describe("One of that font's weights."),
  size: z.number().positive().describe("In px."),
  lineHeight: z
    .number()
    .positive()
    .describe("A multiple of the size: 1.5 is one and a half lines."),
  letterSpacing: LetterSpacingSchema
});

/** letterSpacing in em, from either form. */
export const letterSpacingEm = (value: number | string): number =>
  typeof value === "number" ? value : parseFloat(value);

// ---- custom -----------------------------------------------------------------

const CustomSchema = z
  .record(
    UtilNameSchema,
    z.record(
      z.string(),
      z.union([z.string(), z.number()], { error: "Custom values must be strings or numbers" })
    )
  )
  .default({})
  .describe(
    "Values for your own utils: custom.<name> is read by .keyline/utils/<name>.ts. Studio leaves this alone."
  );

// ---- motion -----------------------------------------------------------------

const EASING_KEYWORDS = [
  "ease",
  "ease-in",
  "ease-out",
  "ease-in-out",
  "linear",
  "step-start",
  "step-end"
];
const NUMBER = String.raw`-?(?:\d+\.?\d*|\.\d+)`;
const CUBIC_BEZIER = new RegExp(
  String.raw`^cubic-bezier\(\s*(${NUMBER})\s*,\s*(${NUMBER})\s*,\s*(${NUMBER})\s*,\s*(${NUMBER})\s*\)$`
);

/** Why a timing function isn't valid CSS, or undefined if it is. */
export function easingProblem(value: string): string | undefined {
  const v = value.trim();
  if (EASING_KEYWORDS.includes(v) || /^(linear|steps)\(.+\)$/.test(v)) return undefined;
  const bezier = CUBIC_BEZIER.exec(v);
  if (!bezier) return "Use a keyword (ease-out), cubic-bezier(…), linear(…) or steps(…)";
  const [x1, x2] = [Number(bezier[1]), Number(bezier[3])];
  if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1)
    return "cubic-bezier's 1st and 3rd numbers are times, so they must be between 0 and 1";
  return undefined;
}

const MotionSchema = z
  .strictObject({
    duration: z
      .record(TokenNameSchema, z.number().min(0))
      .default({})
      .describe(
        "Durations in ms (fast, base, slow), for makeDuration and makeTransition. Under prefers-reduced-motion they all drop to 0.01ms."
      ),
    easing: z
      .record(
        TokenNameSchema,
        z.string().superRefine((value, ctx) => {
          const message = easingProblem(value);
          if (message) ctx.addIssue({ code: "custom", message });
        })
      )
      .default({})
      .describe("Timing functions (standard, enter, exit), for makeEasing and makeTransition.")
  })
  .prefault({})
  .describe("Durations and easings for transitions.");

// ---- focus ring -------------------------------------------------------------

const FocusRingSchema = z
  .strictObject({
    color: TokenNameSchema.describe(
      "A semantic role (so the ring follows light/dark mode) or a palette color. Needs 3:1 against every surface role."
    ),
    width: z
      .number()
      .min(1)
      .default(2)
      .describe("Thickness in px. 2 or more meets WCAG 2.4.13 (AAA)."),
    offset: z.number().min(0).default(2).describe("Gap between the element and the ring, in px.")
  })
  .optional()
  .describe("The focus ring, for makeFocusRing: an outline shown on :focus-visible.");

// ---- themes -----------------------------------------------------------------
//
// Overrides are partial, so they're checked after merging: the build lays a
// theme over the top-level values and validates the result with the full
// schema. (Validating them here would fill in defaults and undo inheritance.)

const override = (what: string) =>
  z.looseObject({}).optional().describe(`Overrides for ${what}; anything left out is inherited.`);

const DarkSchema = z
  .strictObject({ color: override("color (vibe, palette) in dark mode") })
  .describe(
    "Dark mode: colors only. A color that differs from light is emitted as light-dark(<light>, <dark>), so it follows color-scheme."
  );

const ThemeSchema = z
  .strictObject({
    base: override("base"),
    color: override("color"),
    semantic: override("semantic"),
    space: override("space"),
    size: override("size"),
    breakpoint: override("breakpoint"),
    radius: override("radius"),
    motion: override("motion"),
    focusRing: override("focusRing"),
    font: override("font"),
    text: override("text"),
    custom: override("custom"),
    dark: DarkSchema.optional()
  })
  .describe(
    "A theme: only what differs from the top-level values (the default theme). It must produce exactly the default's tokens, with different values."
  );

/** What a theme can override (top-level keys); `dark` holds colors only. */
export const THEMEABLE_KEYS = Object.keys(ThemeSchema.shape).filter((key) => key !== "dark");

// ---- the file ---------------------------------------------------------------

export const TokensFileSchema = z
  .strictObject({
    $schema: z.string().optional(),
    prefix: TokenNameSchema.describe(
      "Prefixes every CSS variable (--<prefix>-color-primary), so they can't clash with anyone else's."
    ),
    base: BaseSchema,
    color: ColorSchema,
    semantic: z.record(TokenNameSchema, SemanticRoleSchema).default({}),
    space: SpaceSchema,
    size: z
      .record(TokenNameSchema, z.number().positive())
      .default({})
      .describe("Heights of inline elements in px (button, input). Checked against the grid."),
    breakpoint: z
      .record(TokenNameSchema, z.number().positive())
      .default(DEFAULT_BREAKPOINTS)
      .describe("Viewport widths in px, for makeResponsive."),
    container: ContainerSchema,
    radius: z
      .record(TokenNameSchema, z.number().min(0))
      .default({})
      .describe("Corner radii in px (sm, md, full), for makeRadius. 9999 makes a pill."),
    motion: MotionSchema,
    focusRing: FocusRingSchema,
    layer: z
      .array(TokenNameSchema)
      .default([])
      .refine((names) => new Set(names).size === names.length, { error: "Each layer once" })
      .describe(
        "Stacking layers, lowest first (dropdown, sticky, modal, toast, tooltip), for makeLayer. Each is a z-index 100 above the last."
      ),
    font: z
      .record(TokenNameSchema, FontSchema)
      .default({})
      .describe(
        "Fonts by the job they do (sans, mono, display), for makeFontFamily and makeFontWeight."
      ),
    text: z
      .record(TokenNameSchema, TextSchema)
      .default({})
      .describe(
        "Text styles (body, heading, caption): font, weight, size, line height, letter spacing. For makeText."
      ),
    custom: CustomSchema,
    dark: DarkSchema.optional(),
    themes: z
      .record(z.string(), ThemeSchema)
      .default({})
      // Names are checked here, not as the record's key schema, so the error says why.
      .superRefine((themes, ctx) => {
        for (const name of Object.keys(themes)) {
          const message =
            name === "default"
              ? '"default" is the top-level values; name this theme something else.'
              : TokenNameSchema.safeParse(name).error?.issues[0]?.message;
          if (message) ctx.addIssue({ code: "custom", path: [name], message });
        }
      })
      .describe(
        'Named themes, switched at runtime with data-theme="<name>". The top-level values are the "default" theme.'
      )
  })
  .superRefine((file, ctx) => {
    // Text styles must use a real font, in a weight that font is loaded with.
    const fonts = Object.keys(file.font);
    for (const [name, text] of Object.entries(file.text)) {
      const font = file.font[text.font];
      if (!font) {
        ctx.addIssue({
          code: "custom",
          path: ["text", name, "font"],
          message: `"${text.font}" isn't a font (${fonts.join(", ") || "add one under font"}).`
        });
      } else if (!font.weights.includes(text.weight)) {
        ctx.addIssue({
          code: "custom",
          path: ["text", name, "weight"],
          message: `${text.font} (${font.name}) isn't loaded in "${text.weight}"; it has ${font.weights.join(", ")}.`
        });
      }
    }
  });

/** tokens.json after validation, with every default filled in. */
export type KeylineTokensFile = z.output<typeof TokensFileSchema>;
/** tokens.json as written (defaults optional). */
export type KeylineTokensFileInput = z.input<typeof TokensFileSchema>;
