// Article bodies, written by scripts/newsletter.mjs. Only read at build time (prerender loaders),
// so the HTML ships as each article's prerendered page and .data file, never in the JS bundle.
const bodies = import.meta.glob<string>("../data/articles/*.html", { query: "?raw", import: "default" });

export async function articleBody(slug: string): Promise<string | undefined> {
  const load = bodies[`../data/articles/${slug}.html`];
  return load ? load() : undefined;
}
