#!/usr/bin/env node
// Turns the React Router build into the folder the static host publishes (dist/):
//   - moves build/client to dist
//   - turns the prerendered /404 page into dist/404.html
//   - writes sitemap.xml with hreflang alternates for every page
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const BUILD = join(ROOT, "build/client");
const DIST = join(ROOT, "dist");
const SITE_URL = "https://bastienmirlicourtois.com";
const LOCALES = ["en", "fr"];
// Keep in sync with app/lib/paths.ts. The tweets page is noindex (and left out) until it has tweets.
const hasTweets = JSON.parse(readFileSync(join(ROOT, "app/data/tweets.json"), "utf8")).tweets.length > 0;
const PAGES = ["", "newsletter", ...(hasTweets ? ["tweets"] : []), "about"];

if (!existsSync(BUILD)) throw new Error("build/client is missing, run react-router build first");
rmSync(DIST, { recursive: true, force: true });
renameSync(BUILD, DIST);
rmSync(join(ROOT, "build"), { recursive: true, force: true });

renameSync(join(DIST, "404/index.html"), join(DIST, "404.html"));
rmSync(join(DIST, "404"), { recursive: true, force: true });
rmSync(join(DIST, "__spa-fallback.html"), { force: true });

const url = (page, locale) => `${SITE_URL}${locale === "en" ? "" : `/${locale}`}${page ? `/${page}` : locale === "en" ? "/" : ""}`;
const today = new Date().toISOString().slice(0, 10);
const entries = PAGES.flatMap((page) =>
  LOCALES.map(
    (locale) => `  <url>
    <loc>${url(page, locale)}</loc>
    <lastmod>${today}</lastmod>
${[...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${url(page, l)}"/>`), `    <xhtml:link rel="alternate" hreflang="x-default" href="${url(page, "en")}"/>`].join("\n")}
  </url>`,
  ),
);
writeFileSync(
  join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`,
);
console.log(`postbuild: dist ready, ${entries.length} URLs in sitemap.xml`);
