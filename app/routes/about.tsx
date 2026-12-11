import { type Day, Heatmap } from "~/components/Heatmap";
import { GitHubIcon, LinkedInIcon, XIcon } from "~/components/icons";
import github from "~/data/github.json";
import linkedin from "~/data/linkedin.json";
import tweets from "~/data/tweets.json";
import { PERSON } from "~/content/site";
import { formatDate, useLocale } from "~/lib/i18n";
import { SITE_URL, localeFromPath, pathFor } from "~/lib/paths";
import { jsonLd, pageMeta, personJsonLd } from "~/lib/seo";
import type { Route } from "./+types/about";

export const meta: Route.MetaFunction = ({ location }) =>
  pageMeta("about", location.pathname, [
    jsonLd([{ "@type": "ProfilePage", url: `${SITE_URL}${pathFor("about", localeFromPath(location.pathname))}`, mainEntity: personJsonLd }]),
  ]);

const sum = (days: Day[]) => days.reduce((s, [, c]) => s + c, 0);
const hasData = (days: Day[]) => days.length > 0 && sum(days) > 0;

export default function About() {
  const { locale, t } = useLocale();
  const githubDays = github.days as Day[];
  const xDays = tweets.daily as Day[];
  const linkedinDays = linkedin.days as Day[];

  return (
    <div className="col about">
      <img className="avatar" src={PERSON.photo} alt={PERSON.name} width={72} height={72} />
      <h1>{t.about.title}</h1>
      <div className="bio">
        {t.about.bio.map((html) => (
          <p key={html} dangerouslySetInnerHTML={{ __html: html }} />
        ))}
      </div>

      <Heatmap
        title="GitHub"
        href={PERSON.github}
        icon={<GitHubIcon />}
        days={githubDays}
        summary={t.about.contributions(sum(githubDays))}
        unit={t.about.units.contribution as [string, string]}
        colors={["#1e1e20", "#0e4429", "#006d32", "#26a641", "#39d353"]}
      />
      {hasData(xDays) && (
        <Heatmap
          title="X"
          href={PERSON.x.url}
          icon={<XIcon />}
          days={xDays}
          summary={t.about.posts(sum(xDays))}
          unit={t.about.units.post as [string, string]}
          colors={["#1e1e20", "#3a3a3d", "#6b6b70", "#a5a5aa", "#ececec"]}
        />
      )}
      {hasData(linkedinDays) && (
        <Heatmap
          title="LinkedIn"
          href={PERSON.linkedin}
          icon={<LinkedInIcon />}
          days={linkedinDays}
          summary={t.about.engagements(sum(linkedinDays))}
          unit={t.about.units.engagement as [string, string]}
          colors={["#1e1e20", "#0b3d6b", "#0a5ea8", "#2b84d8", "#70b5f9"]}
        />
      )}
      <p className="note">{t.about.updated(formatDate(github.fetchedAt, locale, { month: "long", day: "numeric", year: "numeric" }))}</p>
    </div>
  );
}
