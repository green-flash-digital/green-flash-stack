/**
 * The fallback preview: every token the live build makes, by util, in the
 * selected theme and mode. Color swatches resolve light-dark() themselves.
 */
import { BUILT_INS, cssVarName } from "@chamfer-css/core/runtime";
import { makeColor, makeFontFamily, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import { varsForTheme } from "./css-vars";
import { useStudio } from "./studio.context";

const COLOR_UTILS = new Set(["color", "semantic"]);

const styles = css`
  display: grid;
  gap: ${makeSpace(32)};

  h3 {
    margin: 0 0 ${makeSpace(8)};
    font-size: ${makeRem(13)};
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.6;
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(${makeRem(260)}, 1fr));
    gap: ${makeSpace(4)} ${makeSpace(16)};
  }

  li {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    gap: ${makeSpace(8)};
    min-width: 0;
    font-size: ${makeRem(12)};
    font-family: ${makeFontFamily("consolas")};
  }

  .swatch {
    width: ${makeRem(20)};
    height: ${makeRem(20)};
    border-radius: ${makeRem(4)};
    border: 1px solid ${makeColor("neutral", { opacity: 0.2 })};
  }

  .text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .value {
    opacity: 0.6;
  }
`;

export function TokenOverview() {
  const { css: rootCss, theme, draft } = useStudio();
  const vars = varsForTheme(rootCss, theme);
  const prefix = draft.prefix ?? "";

  const groups = BUILT_INS.map(([, definition]) => {
    const start = cssVarName(prefix, definition.name, "");
    return {
      name: definition.name,
      vars: vars.filter(({ name }) => name.startsWith(start))
    };
  }).filter((group) => group.vars.length > 0);

  if (groups.length === 0) return <p>Nothing has built yet.</p>;
  return (
    <div className={styles}>
      {groups.map((group) => (
        <section key={group.name}>
          <h3>{group.name}</h3>
          <ul>
            {group.vars.map(({ name, value }) => (
              <li key={name} title={`${name}: ${value}`}>
                {COLOR_UTILS.has(group.name) ? (
                  <span className="swatch" style={{ background: `var(${name})` }} />
                ) : (
                  <span />
                )}
                <span className="text">
                  {name} <span className="value">{value}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
