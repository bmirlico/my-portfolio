import { useEffect } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import geistWoff2 from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url";
import inter400Woff2 from "@fontsource/inter/files/inter-latin-400-normal.woff2?url";
import inter500Woff2 from "@fontsource/inter/files/inter-latin-500-normal.woff2?url";
import type { Route } from "./+types/root";
import { markHydrated } from "~/lib/hydration";
import { localeFromPath } from "~/lib/paths";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preload", href: geistWoff2, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  // Inter is only used by the subscribe form's stand-in, to look exactly like Beehiiv's form (see SubscribeForm).
  { rel: "preload", href: inter400Woff2, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "preload", href: inter500Woff2, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  // Beehiiv's subscribe form (SubscribeForm) loads its script, config and iframe from there.
  { rel: "preconnect", href: "https://subscribe-forms.beehiiv.com" },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "icon", type: "image/png", sizes: "96x96", href: "/favicon-96x96.png" },
  { rel: "shortcut icon", href: "/favicon.ico" },
  { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
  { rel: "alternate", type: "application/rss+xml", title: "The Learning Machine", href: "/newsletter/rss.xml" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return (
    <html lang={localeFromPath(pathname)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0B0B0C" />
        <meta name="author" content="Bastien Mirlicourtois" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useEffect(markHydrated, []);
  return <Outlet />;
}
