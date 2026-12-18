import { createContext, use, type ReactNode } from "react";

/**
 * The app's destinations, named by what they show, not by their URL. Empty
 * here; the routes layer fills it in with declaration merging:
 *
 *   declare module "#platform/navigation" {
 *     interface Destinations { issue: { issueId: string } }
 *   }
 *
 * Features link to `{ to: "issue", params: { issueId } }` and never learn
 * the URL or which router is behind it.
 */
// An interface (not a type) so the routes layer can merge into it.
// oxlint-disable-next-line typescript/no-empty-object-type
export interface Destinations {}

export type DestinationName = keyof Destinations & string;

export type Destination = {
  [K in DestinationName]: Record<never, never> extends Destinations[K]
    ? { to: K; params?: Destinations[K] }
    : { to: K; params: Destinations[K] };
}[DestinationName];

/** What the routes layer gives features: how destinations become URLs. */
export type NavigationAdapter = {
  href: (destination: Destination) => string;
  navigate: (destination: Destination) => void;
  isActive: (destination: Destination) => boolean;
};

const Context = createContext<NavigationAdapter | null>(null);

export function NavigationProvider({
  adapter,
  children
}: {
  adapter: NavigationAdapter;
  children: ReactNode;
}) {
  return <Context value={adapter}>{children}</Context>;
}

export function useNavigationAdapter(): NavigationAdapter {
  const adapter = use(Context);
  if (!adapter) throw new Error("Navigation used outside <NavigationProvider>.");
  return adapter;
}
