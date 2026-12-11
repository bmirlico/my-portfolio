import type { Config } from "@react-router/dev/config";
import newsletter from "./app/data/newsletter.json";
import { LOCALES, PAGES, articlePath, pathFor } from "./app/lib/paths";

export default {
  // Static site: every page is rendered to HTML at build time, no runtime server.
  ssr: false,
  prerender: [
    ...LOCALES.flatMap((locale) => PAGES.map((page) => pathFor(page, locale))),
    ...LOCALES.flatMap((locale) => newsletter.issues.map((issue) => articlePath(issue.slug, locale))),
    // Rendered by the catch-all route, then moved to /404.html by scripts/postbuild.mjs.
    "/404",
  ],
} satisfies Config;
