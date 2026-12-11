// Single source of truth for the site's pages and languages.
// Used by the router config, the prerender list, the nav, the meta tags and the sitemap.

export const SITE_URL = "https://bastienmirlicourtois.com";

export const LOCALES = ["en", "fr"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const PAGES = ["home", "newsletter", "tweets", "about"] as const;
export type Page = (typeof PAGES)[number];

const SLUGS: Record<Page, string> = {
  home: "",
  newsletter: "newsletter",
  tweets: "tweets",
  about: "about",
};

/** Path of a page in a given language, e.g. ("about", "fr") -> "/fr/about". */
export function pathFor(page: Page, locale: Locale): string {
  const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
  const slug = SLUGS[page];
  if (!slug) return prefix || "/";
  return `${prefix}/${slug}`;
}

export function localeFromPath(pathname: string): Locale {
  return pathname === "/fr" || pathname.startsWith("/fr/") ? "fr" : "en";
}

export function pageFromPath(pathname: string): Page | undefined {
  const rest = pathname.replace(/^\/fr(?=\/|$)/, "").replace(/\/+$/, "").replace(/^\//, "");
  return PAGES.find((p) => SLUGS[p] === rest);
}

export const PRERENDER_PATHS = [
  ...LOCALES.flatMap((locale) => PAGES.map((page) => pathFor(page, locale))),
  // Rendered by the catch-all route, then moved to /404.html by scripts/postbuild.mjs.
  "/404",
];
