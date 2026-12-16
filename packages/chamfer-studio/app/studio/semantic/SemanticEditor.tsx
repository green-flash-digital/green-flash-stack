/**
 * The semantic editor: one card per role, with its color token in light and
 * dark mode and the role it's drawn on (which is what turns on the contrast
 * check). Each card shows its own contrast result as you pick.
 */
import { gradeContrast } from "@chamfer-css/core/studio";
import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { ButtonRegular } from "~/components/ButtonRegular";
import { InputSelect } from "~/components/InputSelect";

import { colorTokens } from "../color/palette";
import { EditingNote, editorStyles, FieldOverride, NameInput } from "../editor/EditorUi";
import {
  ItemList,
  itemStatus,
  pickSelected,
  useSelectedItem,
  type ItemStatus,
  type ListItem
} from "../editor/ItemList";
import { FieldProblems } from "../editor/Problems";
import { useEditTarget, useSection } from "../editor/useEditTarget";
import type { TokensDraft } from "../studio.compile";
import { useStudio, type ColorMode } from "../studio.context";
import { MODES, pairCheck } from "./semantic";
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

/** Color token values for the top bar's theme, by mode: what the editor's swatches show. */
function useTokenValues() {
  const { css: rootCss, draft, theme } = useStudio();
  const prefix = draft.prefix ?? "";
  return Object.fromEntries(
    MODES.map((mode) => [
      mode,
      new Map(colorTokens(rootCss, prefix, theme, mode).map((t) => [t.token, t.value]))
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
  why,
  onRename,
  onRemove
}: {
  name: string;
  role: Role;
  roles: Record<string, Role>;
  values: Record<ColorMode, Map<string, string>>;
  /** Set when it can't be renamed or removed here (under a theme). */
  why: string | undefined;
  onRename: (to: string) => void;
  onRemove: () => void;
}) {
  const { update } = useStudio();
  const edit = useEditTarget();
  const path = `semantic.${name}`;
  const others = Object.keys(roles).filter((n) => n !== name);
  const on = edit.field(`${path}.on`);
  // A theme can point On elsewhere, but not take away one the default sets.
  const canClearOn = on.base || on.inherited === undefined;

  function setOn(value: string) {
    if (value) edit.set(`${path}.on`, value);
    else if (on.base)
      update((d) => {
        delete d.semantic?.[name]?.on;
      });
    else edit.reset(`${path}.on`);
  }

  return (
    <div className="card">
      <div className="card-head">
        <NameInput
          name={name}
          taken={others}
          label="Role name"
          disabled={why}
          onRename={onRename}
        />
        {!why && (
          <ButtonRegular
            dxVariant="text"
            dxSize="dense"
            onClick={onRemove}
            aria-label={`Remove ${name}`}
          >
            Remove
          </ButtonRegular>
        )}
      </div>
      {MODES.map((mode) => (
        <div key={mode} className="field">
          <span className="field-label">
            {mode === "light" ? "Light" : "Dark"}
            <FieldOverride path={`${path}.${mode}`} />
          </span>
          <TokenSelect
            mode={mode}
            value={role[mode]}
            values={values}
            onChange={(token) => edit.set(`${path}.${mode}`, token)}
          />
          <FieldProblems at={`semantic.${name}.${mode}`} />
        </div>
      ))}
      <div className="field">
        <span className="field-label">
          On
          <FieldOverride path={`${path}.on`} />
        </span>
        <InputSelect
          dxSize="dense"
          value={role.on ?? ""}
          aria-label="Drawn on"
          onChange={(e) => setOn(e.target.value)}
        >
          <option value="" disabled={!canClearOn}>
            Nothing (not checked)
          </option>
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
  const side = (r: Role) =>
    Object.fromEntries(MODES.map((mode) => [mode, values[mode].get(r[mode])])) as Record<
      ColorMode,
      string | undefined
    >;
  return pairCheck(side(role), side(on), role.on);
}

const PATH = "semantic";

export function SemanticEditor() {
  const { draft, update } = useStudio();
  const { edit, why, problems, setHere } = useSection(PATH);
  const values = useTokenValues();
  const roles = edit.get<Record<string, Role>>(PATH) ?? {};
  const names = Object.keys(roles);
  const [selectedId, select] = useSelectedItem();

  const items: ListItem[] = names.map((name) => {
    const role = roles[name];
    return {
      id: `${PATH}.${name}`,
      name,
      summary: `${role.light} / ${role.dark}${role.on ? ` on ${role.on}` : ""}${setHere(`${PATH}.${name}`)}`,
      swatch: values.light.get(role.light),
      ...itemStatus(roleCheck(role, roles, values), problems, `${PATH}.${name}`)
    };
  });
  const selected = pickSelected(
    selectedId,
    items.map((i) => i.id)
  );
  const name = selected?.slice(PATH.length + 1);

  return (
    <div className={classes(editorStyles, styles)}>
      <EditingNote />
      <ItemList
        title="Roles"
        label="role"
        hint="A role names a color for light mode and one for dark. Set On (text on surface) and the build checks their contrast in both modes."
        items={items}
        selected={selected}
        addLabel="Add role"
        addDisabled={why}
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
            why={why}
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
