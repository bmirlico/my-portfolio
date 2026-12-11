import type { MetaDescriptor } from "react-router";
import { DICTS } from "~/content/i18n";
import { EDUCATION, EXPERIENCE, PERSON } from "~/content/site";
import { LOCALES, type Locale, type Page, SITE_URL, articlePath, localeFromPath, pathFor } from "~/lib/paths";

const OG_LOCALES: Record<Locale, string> = { en: "en_US", fr: "fr_FR" };
const OG_IMAGE = `${SITE_URL}/og-image.png`;

export const personJsonLd = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: PERSON.name,
  url: SITE_URL,
  image: `${SITE_URL}${PERSON.photoJpeg}`,
  jobTitle: PERSON.jobTitle.en,
  email: `mailto:${PERSON.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Paris", addressCountry: "FR" },
  worksFor: { "@type": "Organization", name: EXPERIENCE[0].name, url: EXPERIENCE[0].url },
  alumniOf: EDUCATION.map((e) => ({ "@type": "CollegeOrUniversity", name: e.name, url: e.url })),
  knowsAbout: ["Product engineering", "AI agents", "Voice AI", "TypeScript", "React", "Python", "Ruby on Rails"],
  sameAs: [PERSON.github, PERSON.linkedin, PERSON.x.url],
};

/**
 * Title, description, canonical URL, hreflang alternates, Open Graph and Twitter tags for a page.
 * `extra` is appended, e.g. JSON-LD.
 */
export function pageMeta(page: Page, pathname: string, extra: MetaDescriptor[] = []): MetaDescriptor[] {
  const locale = localeFromPath(pathname);
  const { title, description } = DICTS[locale].meta[page];
  const url = `${SITE_URL}${pathFor(page, locale)}`;
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    ...LOCALES.map((l) => ({ tagName: "link", rel: "alternate", hrefLang: l, href: `${SITE_URL}${pathFor(page, l)}` })),
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: `${SITE_URL}${pathFor(page, "en")}` },
    { property: "og:type", content: page === "about" ? "profile" : "website" },
    { property: "og:site_name", content: PERSON.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: OG_IMAGE },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: `${PERSON.name}, ${PERSON.jobTitle[locale]}` },
    { property: "og:locale", content: OG_LOCALES[locale] },
    ...LOCALES.filter((l) => l !== locale).map((l) => ({ property: "og:locale:alternate", content: OG_LOCALES[l] })),
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: `@${PERSON.x.handle}` },
    { name: "twitter:creator", content: `@${PERSON.x.handle}` },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: OG_IMAGE },
    ...extra,
  ];
}

/** Meta tags of the 404 page. */
export function notFoundMeta(pathname: string): MetaDescriptor[] {
  const { title, description } = DICTS[localeFromPath(pathname)].meta.notFound;
  return [{ title }, { name: "description", content: description }, { name: "robots", content: "noindex" }];
}

export type ArticleSummary = {
  title: string;
  slug: string;
  date: string;
  excerpt: string;
  image: string | null;
};

/**
 * Meta tags for a newsletter issue. Issues are written in English only, so both language versions
 * point their canonical URL to the English one.
 */
export function articleMeta(issue: ArticleSummary, pathname: string): MetaDescriptor[] {
  const locale = localeFromPath(pathname);
  const url = `${SITE_URL}${articlePath(issue.slug, "en")}`;
  const title = `${issue.title} · The Learning Machine`;
  const image = issue.image ?? OG_IMAGE;
  return [
    { title },
    { name: "description", content: issue.excerpt },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "article" },
    { property: "og:site_name", content: "The Learning Machine" },
    { property: "og:title", content: issue.title },
    { property: "og:description", content: issue.excerpt },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:locale", content: OG_LOCALES.en },
    { property: "article:published_time", content: issue.date },
    { property: "article:author", content: `${SITE_URL}${pathFor("about", locale)}` },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: `@${PERSON.x.handle}` },
    { name: "twitter:creator", content: `@${PERSON.x.handle}` },
    { name: "twitter:title", content: issue.title },
    { name: "twitter:description", content: issue.excerpt },
    { name: "twitter:image", content: image },
    jsonLd([
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: issue.title,
        description: issue.excerpt,
        url,
        mainEntityOfPage: url,
        datePublished: issue.date,
        inLanguage: "en",
        image,
        author: { "@id": `${SITE_URL}/#person`, "@type": "Person", name: PERSON.name, url: SITE_URL },
        isPartOf: { "@id": `${SITE_URL}/newsletter#blog` },
      },
    ]),
  ];
}

export function jsonLd(graph: object[]): MetaDescriptor {
  return { "script:ld+json": { "@context": "https://schema.org", "@graph": graph } };
}
