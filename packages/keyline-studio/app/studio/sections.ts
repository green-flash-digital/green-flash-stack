import type { ComponentType } from "react";

import { IconColors } from "~/icons/IconColors";
import { IconCorner } from "~/icons/IconCorner";
import { IconDashboardSquare3 } from "~/icons/IconDashboardSquare3";
import { IconGrid } from "~/icons/IconGrid";
import { IconLayers } from "~/icons/IconLayers";
import { IconLayout01 } from "~/icons/IconLayout01";
import { IconLayoutO2 } from "~/icons/IconLayout02";
import { IconLayout2Column } from "~/icons/IconLayout2Column";
import { IconMotion } from "~/icons/IconMotion";
import { IconSettings05 } from "~/icons/IconSettings05";
import { IconTextFont } from "~/icons/IconTextFont";
import { IconView } from "~/icons/IconView";

export type SectionTab = { id: string; title: string; description: string };

export type Section = {
  id: string;
  title: string;
  description: string;
  Icon: ComponentType<React.SVGProps<SVGSVGElement> & { dxSize: number }>;
  /** Sub-pages, each its own URL (/config/color/roles); the first is the default. */
  tabs?: SectionTab[];
};

/**
 * Studio's sections, in nav order: by what you're doing, not by tokens.json's
 * layout. The Overview first, then what everything else builds on.
 */
export const SECTIONS: Section[] = [
  {
    id: "overview",
    title: "Overview",
    description: "How the whole system is doing: every check, in one place.",
    Icon: IconDashboardSquare3
  },
  {
    id: "foundations",
    title: "Foundations",
    description:
      "The prefix, the root font size, the grid everything sits on, and how strict the build is.",
    Icon: IconSettings05
  },
  {
    id: "color",
    title: "Color",
    description: "The palette, and the roles that name its colors.",
    Icon: IconColors,
    tabs: [
      {
        id: "palette",
        title: "Palette",
        description: "A vibe, colors by hue or hex, and their variants."
      },
      {
        id: "roles",
        title: "Roles",
        description:
          "Names for palette colors in light and dark mode (text, surface), checked for contrast."
      }
    ]
  },
  {
    id: "type",
    title: "Type",
    description: "Fonts by the job they do, and the text styles built from them.",
    Icon: IconTextFont
  },
  {
    id: "space",
    title: "Space",
    description: "Steps for padding, gaps and margins, on the grid.",
    Icon: IconGrid
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Heights of inline elements (button, input), checked as targets people tap.",
    Icon: IconLayout01
  },
  {
    id: "radius",
    title: "Radius",
    description: "Corner radii, on the things they round.",
    Icon: IconCorner
  },
  {
    id: "breakpoints",
    title: "Breakpoints",
    description: "Viewport widths for makeResponsive.",
    Icon: IconLayout2Column
  },
  {
    id: "containers",
    title: "Containers",
    description: "Named containers, and the widths their children respond at.",
    Icon: IconLayoutO2
  },
  {
    id: "layers",
    title: "Layers",
    description: "What stacks on what: z-indexes in order.",
    Icon: IconLayers
  },
  {
    id: "motion",
    title: "Motion",
    description: "Durations and easings for transitions; they stop under reduced motion.",
    Icon: IconMotion
  },
  {
    id: "focus",
    title: "Focus",
    description: "The focus ring keyboard users follow, checked against every surface.",
    Icon: IconView
  }
];

/** Where the old section URLs live now. */
export const MOVED_SECTIONS: Record<string, string> = {
  semantic: "/config/color/roles",
  typography: "/config/type",
  base: "/config/foundations"
};

export const sectionById = (id: string | undefined): Section | undefined =>
  SECTIONS.find((section) => section.id === id);

/** The section and tab a URL names; tab is undefined for sections without tabs. */
export function resolveSection(
  sectionId: string | undefined,
  tabId: string | undefined
): { section: Section; tab: SectionTab | undefined } | undefined {
  const section = sectionById(sectionId);
  if (!section) return undefined;
  if (!section.tabs) return tabId ? undefined : { section, tab: undefined };
  const tab = tabId ? section.tabs.find((t) => t.id === tabId) : section.tabs[0];
  return tab ? { section, tab } : undefined;
}
