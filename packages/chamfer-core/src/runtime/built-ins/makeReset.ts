import { type CSSVars, type TokenMap, type UtilHelpers, type UtilDefinition } from "../define.js";

// ---- in apps: what the generated make*.ts calls ----------------------------

export type ResetElement = "ul" | "button" | "body" | "anchor" | "input";
export type MakeReset<_T extends TokenMap = TokenMap> = (element: ResetElement) => string;

/** `makeReset("button")`: CSS that strips an element's browser defaults. */
export const createMakeReset = (_vars: CSSVars, _helpers: UtilHelpers): MakeReset => resetCss;

function resetCss(element: ResetElement): string {
  switch (element) {
    case "ul":
      return `
        margin: 0;
        padding: 0;

        li {
          margin: 0;
          padding: 0;
          list-style-type: none;
        }
      `;
    case "button":
      return `
        margin: 0;
        padding: 0;
        border: none;
        background: none;
      `;
    case "body":
      return `
        margin: 0;
        padding: 0;
      `;
    case "anchor":
      return `
        text-decoration: none;
        color: inherit;

        &:visited {
          color: inherit;
        }
      `;
    case "input":
      return `
        margin: 0;
        padding: 0;
        border: none;
        background: none;
        font: inherit;
        color: inherit;
        appearance: none;
        outline: none;
        box-sizing: border-box;
        width: inherit;

        &[type="number"]::-webkit-inner-spin-button,
        &[type="number"]::-webkit-outer-spin-button {
          appearance: none;
          margin: 0;
        }

        &[type="range"]::-ms-track {
          background: transparent;
          border-color: transparent;
          color: transparent;
        },
        &[type="range"]::-webkit-slider-thumb {
          appearance: none;
          -webkit-appearance: none;
        }
        &[type="range"]:focus {
          outline: none;
        }
      `;
    default: {
      const _exhaustive: never = element;
      throw new Error(`Unhandled reset element: ${_exhaustive}`);
    }
  }
}

// ---- at build time: the definition (a plain object, so apps drop it) ---------

/** `makeReset("button")`: CSS that strips an element's browser defaults. */
export const reset: UtilDefinition<CSSVars, MakeReset> = {
  name: "reset",
  toVars: () => ({}),
  toUtil: createMakeReset
};
