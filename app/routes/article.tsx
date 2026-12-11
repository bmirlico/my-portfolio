import { Link, data } from "react-router";
import { SubscribeForm } from "~/components/SubscribeForm";
import { PERSON } from "~/content/site";
import newsletter from "~/data/newsletter.json";
import { articleBody } from "~/lib/articles.server";
import { coverFor, issueNumber } from "~/lib/covers";
import { formatDate, useLocale } from "~/lib/i18n";
import { articlePath, pathFor } from "~/lib/paths";
import { articleMeta } from "~/lib/seo";
import type { Route } from "./+types/article";

// Runs at build time only: every issue has its own route (see routes.ts) and is prerendered.
export async function loader({ request }: Route.LoaderArgs) {
  // The prerenderer calls loaders for both "/newsletter/<slug>" and "/newsletter/<slug>.data".
  const slug = new URL(request.url).pathname.replace(/\.data$/, "").replace(/\/+$/, "").split("/").pop() ?? "";
  const issues = newsletter.issues;
  const index = issues.findIndex((i) => i.slug === slug);
  const body = index >= 0 ? await articleBody(slug) : undefined;
  if (!body) throw data(null, { status: 404 });
  const link = (i?: (typeof issues)[number]) => (i ? { title: i.title, slug: i.slug } : null);
  return {
    issue: issues[index],
    // Oldest issue is No. 01.
    number: issues.length - index,
    body,
    newer: link(issues[index - 1]),
    older: link(issues[index + 1]),
  };
}

export const meta: Route.MetaFunction = ({ loaderData, location }) =>
  loaderData ? articleMeta(loaderData.issue, location.pathname) : [];

export default function Article({ loaderData }: Route.ComponentProps) {
  const { issue, number, body, newer, older } = loaderData;
  const { locale, t } = useLocale();
  const cover = coverFor(issue, number);

  return (
    <article className="col article">
      <Link className="back" to={pathFor("newsletter", locale)} prefetch="intent">
        <span aria-hidden="true">←</span> {t.article.back}
      </Link>

      <header>
        <div className="cover" style={{ background: cover.bg, color: cover.fg }} aria-hidden="true">
          <span className="cn">{issueNumber(number)}</span>
          <span className="ct">{cover.text}</span>
        </div>
        <h1 lang="en">{issue.title}</h1>
        {issue.subtitle && (
          <p className="lede" lang="en">
            {issue.subtitle}
          </p>
        )}
        <div className="byline">
          <img src={PERSON.photo} alt="" width={28} height={28} />
          <span>
            {t.article.by}{" "}
            <Link to={pathFor("about", locale)} prefetch="intent">
              {PERSON.name}
            </Link>
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={issue.date}>{formatDate(issue.date, locale, { month: "long", day: "numeric", year: "numeric" })}</time>
          <span aria-hidden="true">·</span>
          <span>
            {issue.minutes} {t.newsletter.minRead}
          </span>
        </div>
        {t.article.inEnglish && <p className="note">{t.article.inEnglish}</p>}
      </header>

      <div className="prose" lang="en" dangerouslySetInnerHTML={{ __html: body }} />

      <div className="card cta">
        <div>
          <h2>{t.newsletter.ctaTitle}</h2>
          <p>{t.newsletter.ctaText}</p>
        </div>
        <SubscribeForm accent />
      </div>

      {(newer || older) && (
        <nav className="pager" aria-label="Issues">
          {older ? (
            <Link to={articlePath(older.slug, locale)} prefetch="intent" rel="prev">
              <small>← {t.article.older}</small>
              <span lang="en">{older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link className="next" to={articlePath(newer.slug, locale)} prefetch="intent" rel="next">
              <small>{t.article.newer} →</small>
              <span lang="en">{newer.title}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
