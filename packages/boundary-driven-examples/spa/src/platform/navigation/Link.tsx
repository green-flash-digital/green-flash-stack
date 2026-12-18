import type { JSX, MouseEvent } from "react";

import { useNavigationAdapter, type Destination } from "./NavigationProvider.tsx";

export type LinkProps = Destination & Omit<JSX.IntrinsicElements["a"], "href">;

/**
 * A real anchor, so open-in-new-tab and copy-link work. Plain clicks go
 * through the router instead of reloading the page.
 */
export function Link({ to, params, onClick, children, ...rest }: LinkProps) {
  const adapter = useNavigationAdapter();
  const destination = { to, params } as Destination;

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    adapter.navigate(destination);
  }

  return (
    <a
      {...rest}
      href={adapter.href(destination)}
      aria-current={adapter.isActive(destination) ? "page" : undefined}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
