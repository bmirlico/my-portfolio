import { useMemo, useState } from "react";
import { Link } from "react-router";
import { SearchBox } from "~/components/SearchBox";
import { SubscribeForm } from "~/components/SubscribeForm";
import newsletter from "~/data/newsletter.json";
import { PERSON } from "~/content/site";
import { coverFor, issueNumber } from "~/lib/covers";
import { formatDate, useLocale } from "~/lib/i18n";
import { SITE_URL, articlePath } from "~/lib/paths";
import { jsonLd, pageMeta } from "~/lib/seo";
import type { Route } from "./+types/newsletter";

type Issue = (typeof newsletter.issues)[number];

// Featured issues get their own row once the archive is big enough for it to mean something.
const FEATURED_MIN_ISSUES = 7;
const FEATURED_COUNT = 3;

export const meta: Route.MetaFunction = ({ location }) =>
  pageMeta("newsletter", location.pathname, [
    jsonLd([
      {
        "@type": "Blog",
        "@id": `${SITE_URL}/newsletter#blog`,
        name: "The Learning Machine",
        url: `${SITE_URL}/newsletter`,
        author: { "@id": `${SITE_URL}/#person`, "@type": "Person", name: PERSON.name, url: SITE_URL },
        blogPost: newsletter.issues.map((i) => ({
          "@type": "BlogPosting",
          "@id": `${SITE_URL}${articlePath(i.slug, "en")}#article`,
          headline: i.title,
          url: `${SITE_URL}${articlePath(i.slug, "en")}`,
          datePublished: i.date,
          author: { "@type": "Person", name: PERSON.name },
        })),
      },
    ]),
  ]);

function IssueCard({ issue, number }: { issue: Issue; number: number }) {
  const { locale, t } = useLocale();
  const cover = coverFor(issue, number);
  return (
    <Link className="issue" to={articlePath(issue.slug, locale)} prefetch="intent">
      <div className="cover" style={{ background: cover.bg, color: cover.fg }} aria-hidden="true">
        <span className="cn">{issueNumber(number)}</span>
        <span className="ct">{cover.text}</span>
      </div>
      <div className="meta">
        <time dateTime={issue.date}>{formatDate(issue.date, locale, { month: "short", day: "numeric", year: "numeric" })}</time>
        <span>
          {issue.minutes} {t.newsletter.minRead}
        </span>
      </div>
      <h3>{issue.title}</h3>
      <p>{issue.excerpt}</p>
    </Link>
  );
}

export default function Newsletter() {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const issues = newsletter.issues;
  // Oldest issue is No. 01.
  const numberOf = (issue: Issue) => issues.length - issues.indexOf(issue);
  const showFeatured = issues.length >= FEATURED_MIN_ISSUES;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return issues;
    return issues.filter((i) => `${i.title} ${i.excerpt}`.toLowerCase().includes(q));
  }, [issues, query]);

  return (
    <div className="wide">
      <section className="hero">
        <img className="avatar" src={PERSON.photo} alt="" width={72} height={72} />
        <h1>
          The Learning <span className="serif">Machine</span>
        </h1>
        <p>{t.newsletter.tagline}</p>
        <SubscribeForm />
        <small>{t.newsletter.small}</small>
        <ul className="topics">
          {t.newsletter.topics.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
      </section>

      {showFeatured && (
        <>
          <div className="bar">
            <h2>{t.newsletter.featured}</h2>
          </div>
          <div className="grid3">
            {issues.slice(0, FEATURED_COUNT).map((i) => (
              <IssueCard key={i.slug} issue={i} number={numberOf(i)} />
            ))}
          </div>
        </>
      )}

      <div className="bar">
        <h2>{showFeatured ? t.newsletter.all : t.newsletter.latest}</h2>
        <SearchBox value={query} onChange={setQuery} placeholder={t.newsletter.search} />
      </div>
      {results.length ? (
        <div className="grid3">
          {results.map((i) => (
            <IssueCard key={i.slug} issue={i} number={numberOf(i)} />
          ))}
        </div>
      ) : (
        <p className="empty-note">{t.newsletter.noResults}</p>
      )}

      <div className="card cta">
        <div>
          <h2>{t.newsletter.ctaTitle}</h2>
          <p>{t.newsletter.ctaText}</p>
        </div>
        <SubscribeForm accent />
      </div>
    </div>
  );
}
