import { css } from "@linaria/core";

import { useTheme } from "#platform/theme";
import { makeFocusRing, makeRadius, makeSemanticColor, makeTransition } from "#tokens";
import { IconMoon, IconSun } from "#ui/icons";

const buttonCSS = css`
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid ${makeSemanticColor("border")};
  border-radius: ${makeRadius("md")};
  background: transparent;
  color: ${makeSemanticColor("text-muted")};
  cursor: pointer;
  transition: ${makeTransition(["color", "background-color", "border-color"], "fast", "standard")};

  &:hover {
    color: ${makeSemanticColor("text")};
    background: ${makeSemanticColor("surface-sunken")};
    border-color: ${makeSemanticColor("border-strong")};
  }

  &:focus-visible {
    ${makeFocusRing()};
  }
`;

/** Shows the theme you'd switch to: a sun in dark mode, a moon in light mode. */
export function SiteHeaderThemeToggle() {
  const { theme, toggle } = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className={buttonCSS}
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      {next === "light" ? <IconSun size={18} /> : <IconMoon size={18} />}
    </button>
  );
}
