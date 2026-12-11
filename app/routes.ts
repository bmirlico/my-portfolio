import { type RouteConfig, index, layout, prefix, route } from "@react-router/dev/routes";
import newsletter from "./data/newsletter.json";

// The same page modules serve both languages. The language comes from the URL (/fr prefix).
const pages = (idPrefix: string) => [
  index("routes/home.tsx", { id: `${idPrefix}home` }),
  route("newsletter", "routes/newsletter.tsx", { id: `${idPrefix}newsletter` }),
  // One route per issue rather than "newsletter/:slug": an unknown slug then falls through to the
  // catch-all route, the same one 404.html was prerendered from, so it hydrates as the 404 page.
  ...newsletter.issues.map((issue) =>
    route(`newsletter/${issue.slug}`, "routes/article.tsx", { id: `${idPrefix}article-${issue.slug}` }),
  ),
  route("tweets", "routes/tweets.tsx", { id: `${idPrefix}tweets` }),
  route("about", "routes/about.tsx", { id: `${idPrefix}about` }),
];

export default [
  layout("routes/layout.tsx", [
    ...pages(""),
    ...prefix("fr", pages("fr-")),
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;
