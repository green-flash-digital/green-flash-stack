import { useNavigationAdapter, type Destination } from "./NavigationProvider.tsx";

/** Navigate from code, e.g. after creating something. */
export function useNavigate(): (destination: Destination) => void {
  return useNavigationAdapter().navigate;
}
