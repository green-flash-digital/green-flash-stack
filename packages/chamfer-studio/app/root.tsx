import { useEffect } from "react";
import {
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  href,
  useRevalidator
} from "react-router";

import "@chamfer-css/studio-tokens/root.css";
import type { LinksFunction } from "react-router";

import { makeColor, makeFontFamily, makeRem, makeReset } from "@chamfer-css/studio-tokens";
import { css } from "@linaria/core";

import type { Route } from "./+types/root";
import { TokensPathContext } from "./context";
import { IconSettings04 } from "./icons/IconSettings04";

export const middleware: Route.MiddlewareFunction[] = [
  ({ context }) => {
    // Set by StudioServer (and scripts/dev.ts) before the app starts.
    context.set(TokensPathContext, process.env.STUDIO_TOKENS_PATH ?? "");
  }
];

export const links: LinksFunction = () => [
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
  display: grid;
  grid-template-columns: auto 1fr;

  :global() {
    html,
    body {
      margin: 0;
      padding: 0;
    }

    * {
      box-sizing: border-box;
      font-family: ${makeFontFamily("mulish")};

      &::after,
      &::before {
        box-sizing: border-box;
      }
    }
  }

  * {
    box-sizing: border-box;
    font-family: ${makeFontFamily("mulish")};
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

const navStyles = css`
  height: 100%;
  display: grid;
  grid-template-rows: auto 1fr auto;
  border-right: 1px solid #e7e7e7;
  width: ${makeRem(64)};
  padding: ${makeRem(8)};

  a {
    ${makeReset("anchor")};
  }

  button {
    ${makeReset("button")};
  }

  a,
  button {
    width: 100%;
    display: grid;
    place-content: center;
    aspect-ratio: 1 / 1;
    padding: ${makeRem(8)};
    cursor: pointer;

    img,
    svg {
      scale: 1;
    }

    &:hover {
      img,
      svg {
        scale: 1.2;
        transition: all 0.1s ease-in-out;
      }
    }
  }

  img {
    width: 100%;
    aspect-ratio: 1 / 1;
  }

  .root {
    border-bottom: 1px solid #e7e7e7;
  }

  ul {
    ${makeReset("ul")};
    display: flex;
    flex-direction: column;
    gap: ${makeRem(8)};
    padding: ${makeRem(8)} 0;

    li {
      width: 100%;
    }

    a,
    button {
      background: transparent;
      transition: background 0.15s ease-in-out;
      border-radius: ${makeRem(4)};

      &:hover {
        background: ${makeColor("secondary-100", { opacity: 0.3 })};
      }
    }
  }
`;

function LayoutNav() {
  return (
    <nav className={navStyles}>
      <div className="root">
        <Link to={href("/")}>
          <img alt="logo" src="/images/chamfer-logo.png" />
        </Link>
      </div>
      <ul>
        <li>
          <Link to={href("/config")} title="Edit tokens.json">
            <IconSettings04 dxSize={20} />
          </Link>
        </li>
      </ul>
    </nav>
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
    <>
      <LayoutNav />
      <main className={mainStyles}>
        <Outlet />
      </main>
    </>
  );
}
