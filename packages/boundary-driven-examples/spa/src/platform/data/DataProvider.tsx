import { createContext, use, type ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { HttpTransport } from "./data.transport.ts";

/**
 * Everything a request needs: where to send it and where to cache it.
 * An SPA makes one for the page's lifetime; a server makes one per request.
 */
export type DataContext = {
  queryClient: QueryClient;
  transport: HttpTransport;
};

export function createDataContext({
  baseURL,
  request
}: {
  baseURL: string;
  /** On a server, the incoming request, so its cookies are forwarded. */
  request?: Request;
}): DataContext {
  return {
    transport: new HttpTransport({ baseURL, request, timeout: 15_000 }),
    queryClient: new QueryClient({
      defaultOptions: {
        queries: { staleTime: 30_000, retry: false, refetchOnWindowFocus: false }
      }
    })
  };
}

const Context = createContext<DataContext | null>(null);

export function DataProvider({ value, children }: { value: DataContext; children: ReactNode }) {
  return (
    <Context value={value}>
      <QueryClientProvider client={value.queryClient}>{children}</QueryClientProvider>
    </Context>
  );
}

export function useDataContext(): DataContext {
  const ctx = use(Context);
  if (!ctx) throw new Error("useDataContext must be used inside <DataProvider>.");
  return ctx;
}
