/**
 * The shape of `.chamfer/tokens.json`: one section per built-in, plus `custom`
 * for your own utils' values.
 *
 * Built-in sections are what Studio edits. `custom.<name>` holds the values
 * of the util in `.chamfer/utils/<name>.ts`; Studio leaves it alone.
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
    gridCheck: GridCheckSchema.default("error")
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
export type ChamferColorVibe = z.infer<typeof VibeSchema>;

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

// ---- font -------------------------------------------------------------------

export const fontFamilyFallback =
  'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"';

export { FONT_WEIGHTS, type FontWeightName };

const FontWeightSchema = z.enum(Object.keys(FONT_WEIGHTS) as [FontWeightName, ...FontWeightName[]]);

const FontFamilySchema = z.strictObject({
  name: z.string().min(1).describe('The font-family name, e.g. "Source Sans 3".'),
  fallback: z.string().default(fontFamilyFallback),
  weights: z.array(FontWeightSchema).min(1).describe("The weights this family is loaded with.")
});

const FontVariantSchema = z.strictObject({
  family: TokenNameSchema.describe("A key of font.family."),
  weight: FontWeightSchema,
  size: z.number().positive().describe("px"),
  lineHeight: z.number().positive(),
  letterSpacing: z.number().default(0).describe("em")
});

const FontSchema = z
  .strictObject({
    family: z.record(TokenNameSchema, FontFamilySchema).default({}),
    variant: z.record(TokenNameSchema, FontVariantSchema).default({})
  })
  .prefault({})
  .superRefine((font, ctx) => {
    for (const [name, variant] of Object.entries(font.variant)) {
      const family = font.family[variant.family];
      if (!family) {
        ctx.addIssue({
          code: "custom",
          path: ["variant", name, "family"],
          message: `"${variant.family}" isn't in font.family (${Object.keys(font.family).join(", ") || "none"}).`
        });
      } else if (!family.weights.includes(variant.weight)) {
        ctx.addIssue({
          code: "custom",
          path: ["variant", name, "weight"],
          message: `${variant.family} isn't loaded with "${variant.weight}" (${family.weights.join(", ")}).`
        });
      }
    }
  });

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
    "Values for your own utils: custom.<name> is read by .chamfer/utils/<name>.ts. Studio leaves this alone."
  );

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
    font: override("font"),
    custom: override("custom"),
    dark: DarkSchema.optional()
  })
  .describe(
    "A theme: only what differs from the top-level values (the default theme). It must produce exactly the default's tokens, with different values."
  );

// ---- the file ---------------------------------------------------------------

export const TokensFileSchema = z.strictObject({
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
  font: FontSchema,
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
});

/** tokens.json after validation, with every default filled in. */
export type ChamferTokensFile = z.output<typeof TokensFileSchema>;
/** tokens.json as written (defaults optional). */
export type ChamferTokensFileInput = z.input<typeof TokensFileSchema>;
