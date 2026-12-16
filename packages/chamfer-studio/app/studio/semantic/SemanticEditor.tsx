/**
 * The semantic editor: one card per role, with its color token in light and
 * dark mode and the role it's drawn on (which is what turns on the contrast
 * check). Each card shows its own contrast result as you pick.
 */
import { gradeContrast } from "@chamfer-css/core/color";
import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { InputSelect } from "~/components/InputSelect";

import { colorTokens } from "../color/palette";
import { editorStyles, NameInput, PreviewingNote } from "../editor/EditorUi";
import {
  ItemList,
  itemStatus,
  pickSelected,
  useSelectedItem,
  type ItemStatus,
  type ListItem
} from "../editor/ItemList";
import { FieldProblems } from "../editor/Problems";
import type { TokensDraft } from "../studio.compile";
import { useStudio, type ColorMode } from "../studio.context";
import { MODES } from "./semantic";
import { freeRoleName, removeRole, renameRole } from "./semantic-edit";

type Role = NonNullable<TokensDraft["semantic"]>[string];

const styles = css`
  .token {
    display: grid;
    grid-template-columns: ${makeRem(20)} minmax(0, 1fr);
    gap: ${makeSpace(8)};
    align-items: center;
  }

  .swatch {
    width: ${makeRem(20)};
    height: ${makeRem(20)};
    border-radius: ${makeRem(4)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.3 })};
  }

  .check {
    display: flex;
    flex-wrap: wrap;
    gap: ${makeSpace(4)} ${makeSpace(12)};
    margin-top: ${makeSpace(4)};
    font-size: ${makeRem(12)};
    font-family: ${makeFontFamily("mono")};
  }

  .ok {
    color: ${makeColor("success-700")};
  }

  .bad {
    color: ${makeColor("danger")};
  }
`;

/** Color token values for the default theme, by mode: what the editor's swatches show. */
function useTokenValues() {
  const { css: rootCss, draft } = useStudio();
  const prefix = draft.prefix ?? "";
  return Object.fromEntries(
    MODES.map((mode) => [
      mode,
      new Map(colorTokens(rootCss, prefix, "default", mode).map((t) => [t.token, t.value]))
    ])
  ) as Record<ColorMode, Map<string, string>>;
}

function TokenSelect({
  mode,
  value,
  values,
  onChange
}: {
  mode: ColorMode;
  value: string;
  values: Record<ColorMode, Map<string, string>>;
  onChange: (token: string) => void;
}) {
  const tokens = [...values[mode].keys()];
  const known = tokens.includes(value);
  return (
    <div className="token">
      <span className="swatch" style={{ background: values[mode].get(value) ?? "transparent" }} />
      <InputSelect
        dxSize="dense"
        value={value}
        aria-label={`${mode} color`}
        onChange={(e) => onChange(e.target.value)}
      >
        {!known && <option value={value}>{value} (not a color)</option>}
        {tokens.map((token) => (
          <option key={token} value={token}>
            {token}
          </option>
        ))}
      </InputSelect>
    </div>
  );
}

/** The role's contrast with what it's drawn on, per mode, at body-text size. */
function Check({
  role,
  on,
  values
}: {
  role: Role;
  on: Role | undefined;
  values: Record<ColorMode, Map<string, string>>;
}) {
  if (!role.on) return <p className="hint">Not checked. Set On if this is text or an icon.</p>;
  if (!on) return null;
  return (
    <div className="check">
      {MODES.map((mode) => {
        const fg = values[mode].get(role[mode]);
        const bg = values[mode].get(on[mode]);
        const grade = fg && bg ? gradeContrast(fg, bg) : null;
        return (
          <span key={mode} className={grade?.aa ? "ok" : "bad"}>
            {mode}{" "}
            {grade ? `${grade.ratio}:1 ${grade.aaa ? "AAA" : grade.aa ? "AA" : "under AA"}` : "?"}
          </span>
        );
      })}
    </div>
  );
}

function RoleCard({
  name,
  role,
  roles,
  values,
  onRename,
  onRemove
}: {
  name: string;
  role: Role;
  roles: Record<string, Role>;
  values: Record<ColorMode, Map<string, string>>;
  onRename: (to: string) => void;
  onRemove: () => void;
}) {
  const { update } = useStudio();
  const others = Object.keys(roles).filter((n) => n !== name);
  const set = (recipe: (role: Role) => void) =>
    update((d) => {
      const target = d.semantic?.[name];
      if (target) recipe(target);
    });

  return (
    <div className="card">
      <div className="card-head">
        <NameInput name={name} taken={others} label="Role name" onRename={onRename} />
        <ButtonRegular
          dxVariant="text"
          dxSize="dense"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
        >
          Remove
        </ButtonRegular>
      </div>
      {MODES.map((mode) => (
        <div key={mode} className="field">
          <span className="field-label">{mode === "light" ? "Light" : "Dark"}</span>
          <TokenSelect
            mode={mode}
            value={role[mode]}
            values={values}
            onChange={(token) =>
              set((r) => {
                r[mode] = token;
              })
            }
          />
          <FieldProblems at={`semantic.${name}.${mode}`} />
        </div>
      ))}
      <div className="field">
        <span className="field-label">On</span>
        <InputSelect
          dxSize="dense"
          value={role.on ?? ""}
          aria-label="Drawn on"
          onChange={(e) =>
            set((r) => {
              if (e.target.value) r.on = e.target.value;
              else delete r.on;
            })
          }
        >
          <option value="">Nothing (not checked)</option>
          {role.on && !others.includes(role.on) && (
            <option value={role.on}>{role.on} (not a role)</option>
          )}
          {others.map((other) => (
            <option key={other} value={other}>
              {other}
            </option>
          ))}
        </InputSelect>
        <FieldProblems at={`semantic.${name}.on`} />
      </div>
      <Check role={role} on={role.on ? roles[role.on] : undefined} values={values} />
    </div>
  );
}

/** The role's own check: its contrast with what it's drawn on, in both modes. */
function roleCheck(
  role: Role,
  roles: Record<string, Role>,
  values: Record<ColorMode, Map<string, string>>
): { status: ItemStatus; label: string } {
  if (!role.on) return { status: "unchecked", label: "Not checked: no On role" };
  const on = roles[role.on];
  if (!on) return { status: "error", label: `"${role.on}" isn't a role` };
  const grades = MODES.map((mode) => {
    const fg = values[mode].get(role[mode]);
    const bg = values[mode].get(on[mode]);
    return { mode, grade: fg && bg ? gradeContrast(fg, bg) : null };
  });
  const failing = grades.find((g) => !g.grade?.aa);
  if (failing) {
    return {
      status: "error",
      label: failing.grade
        ? `Under AA in ${failing.mode} mode (${failing.grade.ratio}:1)`
        : `No color in ${failing.mode} mode`
    };
  }
  const aaa = grades.every((g) => g.grade?.aaa);
  return { status: "ok", label: `${aaa ? "AAA" : "AA"} on ${role.on} in both modes` };
}

const PATH = "semantic";

export function SemanticEditor() {
  const { draft, update, build } = useStudio();
  const values = useTokenValues();
  const roles = (draft.semantic ?? {}) as Record<string, Role>;
  const names = Object.keys(roles);
  const [selectedId, select] = useSelectedItem();

  const items: ListItem[] = names.map((name) => {
    const role = roles[name];
    return {
      id: `${PATH}.${name}`,
      name,
      summary: `${role.light} / ${role.dark}${role.on ? ` on ${role.on}` : ""}`,
      swatch: values.light.get(role.light),
      ...itemStatus(roleCheck(role, roles, values), build.diagnostics, `${PATH}.${name}`)
    };
  });
  const selected = pickSelected(
    selectedId,
    items.map((i) => i.id)
  );
  const name = selected?.slice(PATH.length + 1);

  return (
    <div className={classes(editorStyles, styles)}>
      <PreviewingNote />
      <ItemList
        title="Roles"
        label="role"
        hint="A role names a color for light mode and one for dark. Set On (text on surface) and the build checks their contrast in both modes."
        items={items}
        selected={selected}
        addLabel="Add role"
        onAdd={() => {
          const added = freeRoleName(draft);
          const first = [...values.light.keys()][0] ?? "";
          update((d) => {
            d.semantic ??= {};
            d.semantic[added] = { light: first, dark: first };
          });
          select(`${PATH}.${added}`);
        }}
      >
        {name && roles[name] && (
          <RoleCard
            // By position, so a rename doesn't remount the form.
            key={names.indexOf(name)}
            name={name}
            role={roles[name]}
            roles={roles}
            values={values}
            onRename={(to) => {
              update((d) => renameRole(d, name, to));
              select(`${PATH}.${to}`, { replace: true });
            }}
            onRemove={() => {
              update((d) => removeRole(d, name));
              select(null, { replace: true });
            }}
          />
        )}
      </ItemList>
    </div>
  );
}
