import { z } from "zod";

export const SemanticEntrySchema = z.object({
  light: z.string().describe("Color token used in light mode"),
  dark: z.string().describe("Color token used in dark mode"),
  on: z
    .string()
    .optional()
    .describe(
      "The role this one is drawn on (e.g. text on a surface). The build checks 4.5:1 contrast against it in each mode."
    )
});
export type ChamferSemanticEntry = z.infer<typeof SemanticEntrySchema>;

export const SemanticSchema = z.record(z.string(), SemanticEntrySchema).default({});
export type ChamferSemantic = z.infer<typeof SemanticSchema>;
