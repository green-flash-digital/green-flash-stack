/**
 * The build's problems where they belong: under the field they're about, or
 * at the top of the item's form when no field claims them, so none is lost.
 */
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useState,
  type ReactNode
} from "react";

import type { Diagnostic } from "@chamfer-css/core/studio";
import { makeColor, makeFontWeight, makeRem, makeSpace } from "@chamfer-css/studio-tokens";
import { classes } from "@green-flash/ts-utils/isomorphic";
import { css } from "@linaria/core";

import { useStudio } from "../studio.context";
import { currentProblems, isUnder, problemsForTheme } from "./item-status";

const styles = css`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: ${makeSpace(4)};
  font-size: ${makeRem(12)};
  line-height: 1.4;

  /* Under a field's input, in the input's column. */
  .field > & {
    grid-column: 2;
  }

  &.item {
    margin-bottom: ${makeSpace(16)};
  }

  li {
    padding-left: ${makeSpace(8)};
    border-left: ${makeRem(3)} solid;
  }

  .error {
    border-color: ${makeColor("danger")};
    color: ${makeColor("danger")};
  }

  .warning {
    border-color: ${makeColor("warning")};
  }

  .level {
    font-weight: ${makeFontWeight("bold")};
  }
`;

/** The problems to show now: the live build's, and the last save's until the next edit. */
export function useProblems(): Diagnostic[] {
  const { build, lastSave, dirty } = useStudio();
  return currentProblems(build.diagnostics, lastSave?.diagnostics, dirty);
}

/** The problems a form shows: the default's, and the top bar theme's own at the paths its fields use. */
export function useThemeProblems(): Diagnostic[] {
  const { theme } = useStudio();
  return problemsForTheme(useProblems(), theme);
}

function ProblemList({ problems, className }: { problems: Diagnostic[]; className?: string }) {
  if (problems.length === 0) return null;
  return (
    <ul className={classes(styles, className)}>
      {problems.map((d, i) => (
        <li key={`${d.code}-${d.path}-${i}`} className={d.level}>
          <span className="level">{d.level === "error" ? "Error" : "Warning"}:</span> {d.message}
        </li>
      ))}
    </ul>
  );
}

type Claims = (path: string) => () => void;
const ClaimsContext = createContext<Claims | null>(null);

/** An item's form: shows the item's problems that no field inside claims. */
export function ProblemScope({ at, children }: { at: string; children: ReactNode }) {
  const [claimed, setClaimed] = useState<string[]>([]);
  const claim = useCallback<Claims>((path) => {
    setClaimed((c) => [...c, path]);
    return () =>
      setClaimed((c) => {
        const i = c.indexOf(path);
        return i < 0 ? c : [...c.slice(0, i), ...c.slice(i + 1)];
      });
  }, []);
  const problems = useThemeProblems().filter(
    (d) => isUnder(d.path, at) && !claimed.some((c) => isUnder(d.path, c))
  );
  return (
    <ClaimsContext.Provider value={claim}>
      <ProblemList problems={problems} className="item" />
      {children}
    </ClaimsContext.Provider>
  );
}

/** A field's problems: those at `at` (a tokens.json path) or inside it. */
export function FieldProblems({ at }: { at: string }) {
  const claim = useContext(ClaimsContext);
  useLayoutEffect(() => claim?.(at), [claim, at]);
  return <ProblemList problems={useThemeProblems().filter((d) => isUnder(d.path, at))} />;
}
