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

/** Path of a newsletter issue, e.g. ("my-post", "fr") -> "/fr/newsletter/my-post". */
export function articlePath(slug: string, locale: Locale): string {
  return `${pathFor("newsletter", locale)}/${slug}`;
}

export function localeFromPath(pathname: string): Locale {
  return pathname === "/fr" || pathname.startsWith("/fr/") ? "fr" : "en";
}

/** Path without the language prefix or trailing slashes, e.g. "/fr/newsletter/my-post/" -> "newsletter/my-post". */
function barePath(pathname: string): string {
  return pathname.replace(/^\/fr(?=\/|$)/, "").replace(/\/+$/, "").replace(/^\//, "");
}

/** The page at this exact path, if any. Prerendering sees "/about/" while the browser may see "/about". */
export function pageFromPath(pathname: string): Page | undefined {
  const rest = barePath(pathname);
  return PAGES.find((p) => SLUGS[p] === rest);
}

/** The top-level page a path belongs to, e.g. "/newsletter/my-post" -> "newsletter". */
export function sectionFromPath(pathname: string): Page | undefined {
  const first = barePath(pathname).split("/")[0];
  return PAGES.find((p) => SLUGS[p] === first);
}

/** The same page in another language, e.g. ("/newsletter/my-post", "fr") -> "/fr/newsletter/my-post". */
export function translatePath(pathname: string, locale: Locale): string {
  const rest = barePath(pathname);
  const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
  return rest ? `${prefix}/${rest}` : prefix || "/";
}
