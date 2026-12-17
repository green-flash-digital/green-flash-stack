import { useEffect } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration, useRevalidator } from "react-router";

import "@keylinejs/studio-tokens/root.css";
import type { LinksFunction } from "react-router";

import { makeFontFamily } from "@keylinejs/studio-tokens";
import { css } from "@linaria/core";

import type { Route } from "./+types/root";
import { TokensPathContext } from "./context";

export const middleware: Route.MiddlewareFunction[] = [
  ({ context }) => {
    // Set by StudioServer (and scripts/dev.ts) before the app starts.
    context.set(TokensPathContext, process.env.STUDIO_TOKENS_PATH ?? "");
  }
];

export const links: LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous"
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Mulish:wght@100..900"
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Mulish:ital,wght@0,200..1000;1,200..1000"
  },
  {
    rel: "stylesheet",
    href: "/font/consolas.css"
  },
  {
    rel: "stylesheet",
    href: "/font/geist.css"
  }
];

const bodyStyles = css`
  height: 100dvh;
  width: 100dvw;
  overflow: hidden;

  :global() {
    html,
    body {
      margin: 0;
      padding: 0;
    }

    * {
      box-sizing: border-box;
      font-family: ${makeFontFamily("sans")};

      &::after,
      &::before {
        box-sizing: border-box;
      }
    }
  }

  * {
    box-sizing: border-box;
    font-family: ${makeFontFamily("sans")};
  }
`;

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className={bodyStyles}>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

const mainStyles = css`
  height: 100%;
  overflow: hidden;
`;

export default function App() {
  const revalidator = useRevalidator();

  // StudioServer pings this whenever tokens.json changes on disk.
  useEffect(() => {
    const es = new EventSource("/api/tokens-watch");
    es.onmessage = () => revalidator.revalidate();
    return () => es.close();
  }, [revalidator]);

  return (
    <main className={mainStyles}>
      <Outlet />
    </main>
  );
}
