import { type RouteConfig, index, layout, prefix, route } from "@react-router/dev/routes";

// The same page modules serve both languages. The language comes from the URL (/fr prefix).
const pages = (idPrefix: string) => [
  index("routes/home.tsx", { id: `${idPrefix}home` }),
  route("newsletter", "routes/newsletter.tsx", { id: `${idPrefix}newsletter` }),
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
