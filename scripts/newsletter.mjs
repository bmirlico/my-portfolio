// Turns the Beehiiv RSS feed into the newsletter data the site is built from:
//   - app/data/newsletter.json        one entry per issue (title, slug, date, excerpt, reading time, image)
//   - app/data/articles/<slug>.html   the issue body, sanitized and with highlighted code blocks
//
// Articles are written in Beehiiv. Publishing one fires a Beehiiv webhook that calls the Render deploy hook,
// and the build runs this script first (see "prebuild" in package.json), so the new issue goes live on its own.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import hljs from "highlight.js";
import sanitizeHtml from "sanitize-html";
import { bundledLanguages, codeToHtml } from "shiki";

// Settings > RSS in Beehiiv. Regenerating the feed there changes the URL: set BEEHIIV_RSS_URL until this is updated.
export const FEED_URL = process.env.BEEHIIV_RSS_URL || "https://rss.beehiiv.com/feeds/uBMH1SRsJ1.xml";
const WORDS_PER_MINUTE = 230;
const CODE_THEME = "github-dark-default";
// Beehiiv's feed drops the language of code blocks, so it is detected among these (highlight.js names).
const DETECTABLE_LANGUAGES = ["javascript", "typescript", "python", "xml", "bash", "json", "css", "sql", "yaml", "go", "rust", "java", "ruby"];
// highlight.js name -> Shiki name. TSX highlights plain JavaScript and JSX alike.
const SHIKI_LANGUAGE = { javascript: "tsx", typescript: "tsx", xml: "html" };
const MIN_DETECTION_RELEVANCE = 3;

const decodeEntities = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** Text content of the first <name> element, CDATA unwrapped and entities decoded. */
function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  if (!m) return "";
  const cdata = m[1].match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  return (cdata ? cdata[1] : decodeEntities(m[1])).trim();
}

const attr = (xml, name, attribute) =>
  xml.match(new RegExp(`<${name}\\s[^>]*${attribute}="([^"]*)"`))?.[1];

/** Plain text of an HTML fragment, whitespace collapsed. */
const textOf = (html) =>
  decodeEntities(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

const SANITIZE = {
  allowedTags: [
    "h2", "h3", "h4", "p", "br", "hr", "a", "strong", "b", "em", "i", "u", "s", "del", "sub", "sup", "mark",
    "ul", "ol", "li", "blockquote", "pre", "code", "img", "figure", "figcaption",
    "table", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    h2: ["id"],
    h3: ["id"],
    h4: ["id"],
    a: ["href", "title"],
    img: ["src", "alt", "width", "height"],
    code: ["class"],
    ol: ["start"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },
  allowedClasses: { code: [/^language-[\w+#-]+$/] },
  allowedSchemes: ["https", "http", "mailto"],
  allowedSchemesByTag: { img: ["https"] },
  transformTags: {
    // The page title is the only h1, and the body starts at h2.
    h1: "h2",
    h5: "h4",
    h6: "h4",
    a: (tagName, attribs) => {
      const href = withoutTracking(attribs.href ?? "");
      const external = /^https?:\/\//.test(href);
      return { tagName, attribs: external ? { ...attribs, href, rel: "noopener", target: "_blank" } : { ...attribs, href } };
    },
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy", decoding: "async" } }),
  },
  // Empty paragraphs, links and captions are layout leftovers from the editor.
  exclusiveFilter: (frame) =>
    ["p", "a", "strong", "b", "em", "i", "figcaption"].includes(frame.tag) &&
    !frame.text.trim() &&
    !frame.mediaChildren.length,
};
// rel/target/loading/decoding are added by the transforms above, so they must also be allowed.
SANITIZE.allowedAttributes.a.push("rel", "target");
SANITIZE.allowedAttributes.img.push("loading", "decoding");

/** Beehiiv appends utm_* parameters to every link of a post: the site doesn't need them. */
function withoutTracking(href) {
  if (!/^https?:\/\//.test(href)) return href;
  try {
    const url = new URL(href);
    for (const key of [...url.searchParams.keys()]) if (key.startsWith("utm_")) url.searchParams.delete(key);
    return url.toString();
  } catch {
    return href;
  }
}

function languageOf(code, declared) {
  if (declared && declared.toLowerCase() in bundledLanguages) return declared.toLowerCase();
  const { language, relevance } = hljs.highlightAuto(code, DETECTABLE_LANGUAGES);
  if (!language || relevance < MIN_DETECTION_RELEVANCE) return "text";
  return SHIKI_LANGUAGE[language] ?? language;
}

/** Replaces every <pre><code> block with a Shiki-highlighted one. */
async function highlight(html) {
  const blocks = [...html.matchAll(/<pre>\s*<code(?: class="language-([\w+#-]+)")?>([\s\S]*?)<\/code>\s*<\/pre>/g)];
  let out = html;
  for (const [block, declared, escaped] of blocks) {
    const code = decodeEntities(escaped).replace(/\n$/, "");
    const highlighted = await codeToHtml(code, { lang: languageOf(code, declared), theme: CODE_THEME });
    // Shiki sets the theme background inline: the stylesheet owns code block backgrounds instead.
    out = out.replace(block, highlighted.replace(/ style="background-color:[^";]*;?/, ' style="'));
  }
  return out;
}

/** The post without Beehiiv's "Powered by beehiiv" footer. */
const withoutFooter = (html) => html.replace(/<div class=['"]beehiiv__footer['"]>[\s\S]*?<\/div>/, "");

/** The article body of a Beehiiv post, as clean HTML. */
export async function articleHtml(raw) {
  const clean = sanitizeHtml(withoutFooter(raw), SANITIZE)
    .replace(/<p>\s*(<br \/>\s*)*<\/p>/g, "")
    // Beehiiv pads quoted paragraphs with spaces, which would show as an indent.
    .replace(/<p>\s+/g, "<p>")
    .replace(/\s+<\/p>/g, "</p>")
    .trim();
  return highlight(clean);
}

/** At most `max` characters, cut at a word boundary. */
function truncate(text, max) {
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, "").replace(/[\s,;:.!?-]+$/, "")}…`;
}

function parseItem(item, channelDescription) {
  const link = tag(item, "link");
  const body = tag(item, "content:encoded");
  const slug = link.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop();
  // A post without a subtitle gets the publication description instead.
  const description = textOf(tag(item, "description"));
  const subtitle = description && description !== channelDescription ? description : null;
  const text = textOf(withoutFooter(body));
  return {
    meta: {
      title: textOf(tag(item, "title")),
      slug,
      date: new Date(tag(item, "pubDate")).toISOString().slice(0, 10),
      excerpt: truncate(subtitle || text, 200),
      subtitle,
      minutes: Math.max(1, Math.round(text.split(" ").filter(Boolean).length / WORDS_PER_MINUTE)),
      image: attr(item, "enclosure", "url") ?? attr(item, "media:content", "url") ?? null,
    },
    body,
  };
}

/**
 * Fetches the feed and rewrites app/data/newsletter.json and app/data/articles/.
 * Returns the JSON to write (the caller decides whether it changed).
 */
export async function fetchNewsletter(dataDir, now = new Date()) {
  const res = await fetch(FEED_URL, { headers: { "cache-control": "no-cache" } });
  if (!res.ok) throw new Error(`Beehiiv RSS ${res.status}`);
  const xml = await res.text();
  const channelDescription = textOf(tag(xml.replace(/<item>[\s\S]*$/, ""), "description"));
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => parseItem(m[1], channelDescription));
  // An empty feed is far more likely a Beehiiv hiccup than every issue being deleted: keep what we have.
  if (!items.length) throw new Error("Beehiiv RSS has no items, keeping the current issues");

  const dir = join(dataDir, "articles");
  mkdirSync(dir, { recursive: true });
  const keep = new Set();
  for (const { meta, body } of items) {
    const file = join(dir, `${meta.slug}.html`);
    const html = `${await articleHtml(body)}\n`;
    keep.add(`${meta.slug}.html`);
    if (!existsSync(file) || readFileSync(file, "utf8") !== html) {
      writeFileSync(file, html);
      console.log(`✓ articles/${meta.slug}.html updated`);
    }
  }
  for (const f of readdirSync(dir)) {
    if (f.endsWith(".html") && !keep.has(f)) {
      rmSync(join(dir, f));
      console.log(`✓ articles/${f} removed`);
    }
  }

  const issues = items.map((i) => i.meta).sort((a, b) => b.date.localeCompare(a.date));
  return { fetchedAt: now.toISOString(), source: FEED_URL, issues };
}
