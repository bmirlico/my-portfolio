import { GitHubIcon } from "~/components/icons";
import { SubscribeForm } from "~/components/SubscribeForm";
import { TalkToAgent } from "~/components/TalkToAgent";
import { EDUCATION, EXPERIENCE, PERSON, PROJECTS, type TimelineItem } from "~/content/site";
import { useLocale } from "~/lib/i18n";
import { SITE_URL } from "~/lib/paths";
import { jsonLd, pageMeta, personJsonLd } from "~/lib/seo";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = ({ location }) =>
  pageMeta("home", location.pathname, [
    jsonLd([
      personJsonLd,
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: PERSON.name,
        inLanguage: ["en", "fr"],
        publisher: { "@id": `${SITE_URL}/#person` },
      },
    ]),
  ]);

function Timeline({ items }: { items: TimelineItem[] }) {
  const { tr } = useLocale();
  return (
    <div className="card timeline">
      {items.map((item) => (
        <div className="row" key={item.name}>
          <img src={item.logo} alt="" width={40} height={40} loading="lazy" />
          <div>
            <a className="n" href={item.url}>
              {item.name}
            </a>
            <div className="r">{tr(item.role)}</div>
          </div>
          <div className="y">{tr(item.dates)}</div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const { t, tr } = useLocale();

  return (
    <div className="col">
      <section className="me">
        <img className="avatar" src={PERSON.photo} alt={PERSON.name} width={72} height={72} />
        <h1>{PERSON.name}</h1>
        <p className="lead" dangerouslySetInnerHTML={{ __html: t.home.lead }} />

        <div className="card nl-card">
          <h2>{t.home.newsletterTitle}</h2>
          <p>{t.home.newsletterDescription}</p>
          <SubscribeForm />
        </div>

        <div className="socials">
          <a href={PERSON.x.url}>X</a>
          <a href={PERSON.linkedin}>LinkedIn</a>
          <a href={PERSON.github}>GitHub</a>
          <a href={`mailto:${PERSON.email}`}>{t.home.email}</a>
          <TalkToAgent />
        </div>
      </section>

      <h2 className="section-title">{t.home.building}</h2>
      {PROJECTS.map((p) => (
        <a className="card project" href={p.url} key={p.name}>
          <div className="tx">
            <div className="hd">
              <span className="ic" style={{ background: p.color }} aria-hidden="true">
                {p.initial}
              </span>
              <h3>{p.name}</h3>
              <span className={p.badgeAccent ? "pill accent" : "pill"}>{tr(p.badge)}</span>
            </div>
            <p>{tr(p.description)}</p>
            <div className="tags">
              {p.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
          <div className="im" style={{ background: `linear-gradient(160deg, ${p.glow}, #131315)` }}>
            <img src={p.image} alt={tr(p.imageAlt)} width={520} height={325} loading="lazy" decoding="async" />
          </div>
        </a>
      ))}
      <a className="card gh-row" href={PERSON.github}>
        <GitHubIcon />
        <div>
          <div className="t">{t.home.moreOnGithub}</div>
          <div className="d">{t.home.moreOnGithubDescription}</div>
        </div>
        <span className="ar">github.com/bmirlico ↗</span>
      </a>

      <h2 className="section-title">
        {t.home.experience}
        <a href={PERSON.cv} download>
          {t.home.downloadCv} ↓
        </a>
      </h2>
      <Timeline items={EXPERIENCE} />

      <h2 className="section-title">{t.home.education}</h2>
      <Timeline items={EDUCATION} />
    </div>
  );
}
