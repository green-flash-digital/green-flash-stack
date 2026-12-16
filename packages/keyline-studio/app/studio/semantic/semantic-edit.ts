/**
 * Semantic role edits on the draft (called inside `update`, so they mutate).
 * Themes override roles by name and other roles point at them with `on`;
 * renaming keeps those in step.
 */
import type { TokensDraft } from "../studio.compile";

type Roles = Record<string, { on?: string } & Record<string, unknown>>;

/** The top-level roles and each theme's overrides. */
function roleMaps(draft: TokensDraft): Roles[] {
  const found: Roles[] = [];
  if (draft.semantic) found.push(draft.semantic as Roles);
  for (const theme of Object.values(draft.themes ?? {}) as { semantic?: unknown }[]) {
    if (theme.semantic && typeof theme.semantic === "object") found.push(theme.semantic as Roles);
  }
  return found;
}

function renameKey(record: Roles, from: string, to: string) {
  if (!(from in record)) return;
  const entries = Object.entries(record).map(([k, v]) => [k === from ? to : k, v] as const);
  for (const key of Object.keys(record)) delete record[key];
  for (const [key, value] of entries) record[key] = value;
}

/** Rename a role, its theme overrides and every `on` that names it. Does nothing if `to` is taken. */
export function renameRole(draft: TokensDraft, from: string, to: string) {
  const names = Object.keys(draft.semantic ?? {});
  if (from === to || !names.includes(from) || names.includes(to)) return;
  for (const roles of roleMaps(draft)) {
    renameKey(roles, from, to);
    for (const role of Object.values(roles)) {
      if (role && role.on === from) role.on = to;
    }
  }
}

/** Remove a role and its theme overrides. Roles drawn `on` it are left to the diagnostics. */
export function removeRole(draft: TokensDraft, name: string) {
  for (const roles of roleMaps(draft)) delete roles[name];
}

/** A role name not taken yet: "role", "role-2", … */
export function freeRoleName(draft: TokensDraft, base = "role"): string {
  const names = new Set(Object.keys(draft.semantic ?? {}));
  if (!names.has(base)) return base;
  for (let i = 2; ; i++) if (!names.has(`${base}-${i}`)) return `${base}-${i}`;
}
