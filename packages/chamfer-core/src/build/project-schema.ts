/**
 * The JSON Schema written to a project's `_generated/tokens.schema.json`: the
 * package's schema, narrowed by the project's own tokens, so the editor can
 * check what refers to what while you type. Today: a text style's `font` must
 * be one of your fonts, and its `weight` one that font is loaded in.
 *
 * It describes the last successful build; a font you just added is known
 * once the file builds again (`chamfer dev` rebuilds on save).
 */
import type { Config } from "../runtime/define.js";

type JsonSchema = {
  properties?: Record<string, JsonSchema>;
  additionalProperties?: JsonSchema | boolean;
  allOf?: JsonSchema[];
  enum?: unknown[];
  [key: string]: unknown;
};

export function projectJsonSchema(packageSchema: string, config: Config): string {
  const schema = JSON.parse(packageSchema) as JsonSchema;
  const text = schema.properties?.text?.additionalProperties;
  const fonts = Object.entries(config.font);
  if (text && typeof text === "object" && fonts.length > 0) {
    const font = text.properties?.font;
    if (font) {
      font.enum = fonts.map(([role]) => role);
      font.description = `Which font: ${fonts.map(([role, f]) => `${role} (${f.name})`).join(", ")}.`;
    }
    text.allOf = fonts.map(([role, f]) => ({
      if: { properties: { font: { const: role } }, required: ["font"] },
      then: {
        properties: {
          weight: {
            enum: f.weights,
            description: `${role} (${f.name}) is loaded in ${f.weights.join(", ")}.`
          }
        }
      }
    }));
  }
  return JSON.stringify(schema, null, 2) + "\n";
}
