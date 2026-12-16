/**
 * Every check in the system, for one theme, gathered for the Overview: each
 * section's items with the same status its list shows (Studio's own grades
 * combined with the build's problems under the item), and the build's
 * problems that belong to no item.
 */
import type { Diagnostic } from "@chamfer-css/core/studio";

import { breakpointCheck, breakpointTokens } from "./breakpoints/breakpoints";
import { colorTokens } from "./color/palette";
import { containersOf, widthCheck, widthList } from "./containers/containers";
import {
  isUnder,
  itemStatus,
  problemLocation,
  problemsForTheme,
  type ItemStatus
} from "./editor/item-status";
import { focusRingCheck, focusRingOf } from "./focus/focus";
import { layerCheck, layersOf } from "./layers/layers";
import { durationCheck, durationTokens, easingCheck, easingTokens } from "./motion/motion";
import { radiusTokens } from "./radius/radius";
import { pairCheck, semanticRoles } from "./semantic/semantic";
import { baseOf, onGrid, sizeCheck, sizeTokens, spaceSteps } from "./space/space";
import type { TokensDraft } from "./studio.compile";
import { textCheck, typographyOf } from "./typography/typography";

export type CheckedItem = {
  /** The item's tokens.json path, as `?item=`. */
  id: string;
  name: string;
  status: ItemStatus;
  label: string;
  href: string;
};

export type SectionChecks = {
  /** The section's route under /config, e.g. "color/roles". */
  route: string;
  title: string;
  items: CheckedItem[];
};

export type OverviewChecks = {
  sections: SectionChecks[];
  /** Build problems under no item (themes, custom utils, base…). */
  other: Diagnostic[];
};

type Own = { status: ItemStatus; label: string };

export function collectChecks({
  draft,
  rootCss,
  theme,
  problems,
  fontAvailable
}: {
  draft: TokensDraft;
  rootCss: string;
  theme: string;
  problems: Diagnostic[];
  /** Whether the browser has a typeface; null while unknown. */
  fontAvailable: (name: string) => boolean | null;
}): OverviewChecks {
  const prefix = draft.prefix ?? "";
  const found = problemsForTheme(problems, theme);
  const item = (id: string, name: string, own: Own): CheckedItem => {
    const { status, statusLabel } = itemStatus(own, found, id);
    return { id, name, status, label: statusLabel, href: problemLocation(id)?.href ?? "" };
  };

  const themeOverride = (draft.themes?.[theme] ?? {}) as {
    color?: { palette?: Record<string, unknown> };
  };
  const paletteNames = [
    ...new Set([
      ...Object.keys(draft.color?.palette ?? {}),
      ...Object.keys(themeOverride.color?.palette ?? {})
    ])
  ];
  const palette = paletteNames.map((name) =>
    item(`color.palette.${name}`, name, { status: "ok", label: "No problems" })
  );

  const roles = semanticRoles(rootCss, draft, theme);
  const byName = new Map(roles.map((r) => [r.name, r]));
  const roleItems = roles.map((role) => {
    const on = role.on ? byName.get(role.on) : undefined;
    const own: Own = !role.on
      ? { status: "unchecked", label: "Not checked: no On role" }
      : !on
        ? { status: "error", label: `"${role.on}" isn't a role` }
        : pairCheck(
            { light: role.light.value, dark: role.dark.value },
            { light: on.light.value, dark: on.dark.value },
            on.name
          );
    return item(`semantic.${role.name}`, role.name, own);
  });

  const { font, text } = typographyOf(draft, theme);
  const fontItems = Object.entries(font).map(([role, f]) =>
    item(
      `font.${role}`,
      role,
      fontAvailable(f.name) === false
        ? {
            status: "warning",
            label: `“${f.name}” isn't in this browser; previews use the fallback`
          }
        : { status: "ok", label: `“${f.name}”` }
    )
  );
  const textItems = Object.entries(text).map(([name, t]) =>
    item(`text.${name}`, name, textCheck(t))
  );

  const { grid } = baseOf(draft, theme);
  const steps = spaceSteps(rootCss, prefix, theme);
  const offGrid = steps.filter((s) => !onGrid(s.px, grid));
  const spaceItem = item(
    "space",
    "steps",
    offGrid.length > 0
      ? { status: "error", label: `${offGrid.length} off the ${grid}px grid` }
      : { status: "ok", label: `${steps.length} steps on the ${grid}px grid` }
  );
  const stepPx = steps.map((s) => s.px);
  const sizes = sizeTokens(rootCss, prefix, theme).map((s) =>
    item(`size.${s.name}`, s.name, sizeCheck(s.px, grid, stepPx))
  );

  const foundations = item("base", "base", fontSizeCheck(baseOf(draft, theme).fontSize));
  const breakpoints = breakpointTokens(rootCss, prefix, theme);
  const breakpointItems = breakpoints.map((b) =>
    item(`breakpoint.${b.name}`, b.name, breakpointCheck(b.name, b.px, breakpoints))
  );

  const containers = containersOf(draft);
  const widths = widthList(containers);
  const containerItems = [
    ...containers.names.map((n) =>
      item(`container.names.${n}`, n, { status: "ok", label: "A named container" })
    ),
    ...widths.map((w) =>
      item(`container.widths.${w.name}`, w.name, widthCheck(w.name, w.px, widths))
    )
  ];

  const radiusItems = radiusTokens(rootCss, prefix, theme).map((r) =>
    item(`radius.${r.name}`, r.name, { status: "ok", label: r.value })
  );
  const layers = layersOf(draft);
  const layerItems = layers.map((n) => item(`layer.${n}`, n, layerCheck(n, layers)));
  const ring = focusRingOf(draft, theme);
  const ringPalette = {
    light: colorTokens(rootCss, prefix, theme, "light"),
    dark: colorTokens(rootCss, prefix, theme, "dark")
  };
  const focusItems = ring
    ? [item("focusRing", "focus ring", focusRingCheck(ring, roles, ringPalette))]
    : [];
  const durations = durationTokens(rootCss, prefix, theme);
  const motionItems = [
    ...durations.map((d) =>
      item(`motion.duration.${d.name}`, d.name, durationCheck(d.name, d.ms, durations))
    ),
    ...easingTokens(rootCss, prefix, theme).map((e) =>
      item(`motion.easing.${e.name}`, e.name, easingCheck(e.value))
    )
  ];

  const sections: SectionChecks[] = [
    { route: "foundations", title: "Foundations", items: [foundations] },
    { route: "color/palette", title: "Palette", items: palette },
    { route: "color/roles", title: "Roles", items: roleItems },
    { route: "type", title: "Type", items: [...fontItems, ...textItems] },
    { route: "space", title: "Space", items: [spaceItem] },
    { route: "sizes", title: "Sizes", items: sizes },
    { route: "radius", title: "Radius", items: radiusItems },
    { route: "breakpoints", title: "Breakpoints", items: breakpointItems },
    { route: "containers", title: "Containers", items: containerItems },
    { route: "layers", title: "Layers", items: layerItems },
    { route: "motion", title: "Motion", items: motionItems },
    { route: "focus", title: "Focus", items: focusItems }
  ];
  const ids = sections.flatMap((s) => s.items.map((i) => i.id));
  const other = found.filter((d) => !ids.some((id) => isUnder(d.path, id)));
  return { sections, other };
}

/**
 * 1rem other than the browser's 16px only works if the app sets html's font
 * size as a %, which Studio can't see: not checked, with what to do.
 */
function fontSizeCheck(fontSize: number): Own {
  return fontSize === 16
    ? { status: "ok", label: "1rem is 16px, the browser default" }
    : {
        status: "unchecked",
        label: `1rem is ${fontSize}px: set html { font-size: ${Math.round((fontSize / 16) * 1000) / 10}% } in your app`
      };
}
