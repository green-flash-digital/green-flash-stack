import { IconColors } from "~/icons/IconColors";
import { IconGrid } from "~/icons/IconGrid";
import { IconLayout2Column } from "~/icons/IconLayout2Column";
import { IconSettings05 } from "~/icons/IconSettings05";
import { IconTextFont } from "~/icons/IconTextFont";
import { IconUniversalAccess } from "~/icons/IconUniversalAccess";

/** The parts of tokens.json Studio edits, in nav order. */
export const SECTIONS = [
  {
    id: "color",
    title: "Color",
    description: "The palette: a vibe, colors by hue or hex, and their variants.",
    Icon: IconColors
  },
  {
    id: "semantic",
    title: "Semantic",
    description: "Roles that pick a color per mode, checked for contrast.",
    Icon: IconUniversalAccess
  },
  {
    id: "space",
    title: "Space & size",
    description: "The grid, space steps and the heights of inline elements.",
    Icon: IconGrid
  },
  {
    id: "typography",
    title: "Typography",
    description: "Fonts by the job they do, and the text styles built from them.",
    Icon: IconTextFont
  },
  {
    id: "breakpoints",
    title: "Breakpoints",
    description: "Viewport widths for makeResponsive.",
    Icon: IconLayout2Column
  },
  {
    id: "base",
    title: "Base",
    description: "Prefix, root font size, grid and how strictly it's checked.",
    Icon: IconSettings05
  }
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
export type Section = (typeof SECTIONS)[number];

export const sectionById = (id: string | undefined): Section | undefined =>
  SECTIONS.find((section) => section.id === id);
