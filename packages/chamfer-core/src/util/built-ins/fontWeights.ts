/** Font weight names (tokens.json `font.family.*.weights`) → CSS font-weight. */
export const FONT_WEIGHTS = {
  thin: 100,
  "extra-light": 200,
  light: 300,
  regular: 400,
  medium: 500,
  "semi-bold": 600,
  bold: 700,
  "extra-bold": 800,
  black: 900
} as const;
export type FontWeightName = keyof typeof FONT_WEIGHTS;
