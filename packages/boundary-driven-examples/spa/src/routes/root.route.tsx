import { useMemo } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";

import { AppShell } from "#features/app-shell";
import { modalRegistry } from "#platform/modal";
import { NavigationProvider, type NavigationAdapter } from "#platform/navigation";

import { hrefFor } from "./destinations.ts";

/**
 * Adapts React Router to the navigation contract features use. Swapping
 * routers means rewriting this function, not the features.
 */
function useRouterAdapter(): NavigationAdapter {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return useMemo(
    () => ({
      href: hrefFor,
      navigate: (destination) => void navigate(hrefFor(destination)),
      isActive: (destination) => hrefFor(destination) === pathname
    }),
    [navigate, pathname]
  );
}

export function RootRoute() {
  return (
    <NavigationProvider adapter={useRouterAdapter()}>
      <AppShell>
        <Outlet />
      </AppShell>
      <modalRegistry.Render />
    </NavigationProvider>
  );
}
