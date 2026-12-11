#!/usr/bin/env node
// Turns the React Router build into the folder the static host publishes (dist/):
//   - moves build/client to dist
//   - turns the prerendered /404 page into dist/404.html
//   - writes sitemap.xml with hreflang alternates for every page, plus every newsletter issue
//   - writes newsletter/rss.xml, the full-text feed of the newsletter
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
const { issues } = JSON.parse(readFileSync(join(ROOT, "app/data/newsletter.json"), "utf8"));

if (!existsSync(BUILD)) throw new Error("build/client is missing, run react-router build first");
rmSync(DIST, { recursive: true, force: true });
renameSync(BUILD, DIST);
rmSync(join(ROOT, "build"), { recursive: true, force: true });

renameSync(join(DIST, "404/index.html"), join(DIST, "404.html"));
rmSync(join(DIST, "404"), { recursive: true, force: true });
rmSync(join(DIST, "__spa-fallback.html"), { force: true });

const url = (page, locale) => `${SITE_URL}${locale === "en" ? "" : `/${locale}`}${page ? `/${page}` : locale === "en" ? "/" : ""}`;
const today = new Date().toISOString().slice(0, 10);
const pageEntries = PAGES.flatMap((page) =>
  LOCALES.map(
    (locale) => `  <url>
    <loc>${url(page, locale)}</loc>
    <lastmod>${today}</lastmod>
${[...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${url(page, l)}"/>`), `    <xhtml:link rel="alternate" hreflang="x-default" href="${url(page, "en")}"/>`].join("\n")}
  </url>`,
  ),
);
// Issues are in English only: the /fr copies point their canonical URL here and stay out of the sitemap.
const issueEntries = issues.map(
  (issue) => `  <url>
    <loc>${SITE_URL}/newsletter/${issue.slug}</loc>
    <lastmod>${issue.date}</lastmod>
  </url>`,
);
const entries = [...pageEntries, ...issueEntries];
writeFileSync(
  join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`,
);
const xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cdata = (s) => `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
const rfc822 = (day) => new Date(`${day}T08:00:00Z`).toUTCString();
const items = issues.map((issue) => {
  const link = `${SITE_URL}/newsletter/${issue.slug}`;
  const body = readFileSync(join(ROOT, "app/data/articles", `${issue.slug}.html`), "utf8");
  return `    <item>
      <title>${xml(issue.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(issue.date)}</pubDate>
      <dc:creator>Bastien Mirlicourtois</dc:creator>
      <description>${xml(issue.excerpt)}</description>
      <content:encoded>${cdata(body)}</content:encoded>
    </item>`;
});
writeFileSync(
  join(DIST, "newsletter/rss.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>The Learning Machine</title>
    <link>${SITE_URL}/newsletter</link>
    <atom:link href="${SITE_URL}/newsletter/rss.xml" rel="self" type="application/rss+xml"/>
    <description>What I didn't understand the first time, written down. By Bastien Mirlicourtois.</description>
    <language>en</language>
${issues.length ? `    <lastBuildDate>${rfc822(issues[0].date)}</lastBuildDate>\n` : ""}${items.join("\n")}
  </channel>
</rss>
`,
);

console.log(`postbuild: dist ready, ${entries.length} URLs in sitemap.xml, ${items.length} issues in newsletter/rss.xml`);
