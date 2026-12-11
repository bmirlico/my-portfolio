import { useMemo, useState } from "react";
import { SearchBox } from "~/components/SearchBox";
import { XIcon } from "~/components/icons";
import tweetsData from "~/data/tweets.json";
import { PERSON } from "~/content/site";
import { formatDate, useLocale } from "~/lib/i18n";
import { pageMeta } from "~/lib/seo";
import type { Route } from "./+types/tweets";

type Tweet = { id: string; date: string; text: string; likes: number; image: string | null };

const TWEETS = [...(tweetsData.tweets as Tweet[])].sort((a, b) => b.date.localeCompare(a.date));

export const meta: Route.MetaFunction = ({ location }) =>
  pageMeta(
    "tweets",
    location.pathname,
    // An empty page has nothing worth indexing yet.
    TWEETS.length ? [] : [{ name: "robots", content: "noindex, follow" }],
  );

export default function Tweets() {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState("");

  const months = useMemo(() => {
    const q = query.trim().toLowerCase();
    const groups = new Map<string, Tweet[]>();
    for (const tweet of TWEETS) {
      if (q && !tweet.text.toLowerCase().includes(q)) continue;
      const month = formatDate(tweet.date, locale, { month: "long", year: "numeric" });
      groups.set(month, [...(groups.get(month) ?? []), tweet]);
    }
    return [...groups];
  }, [query, locale]);

  const profile = PERSON.x.url;

  return (
    <div className="wide" style={{ maxWidth: 860 }}>
      <section className="hero">
        <img className="avatar" src={PERSON.photo} alt="" width={72} height={72} />
        <h1>Tweets</h1>
        <p>{t.tweets.tagline}</p>
        <div className="tw-head">
          {TWEETS.length > 0 && (
            <>
              <span>{t.tweets.count(TWEETS.length)}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>
            <XIcon /> @{PERSON.x.handle}
          </span>
          <span aria-hidden="true">·</span>
          <a className="btn ghost" href={`https://x.com/intent/follow?screen_name=${PERSON.x.handle}`}>
            {t.tweets.follow}
          </a>
        </div>
        {TWEETS.length > 0 && <SearchBox value={query} onChange={setQuery} placeholder={t.tweets.search} />}
      </section>

      {TWEETS.length === 0 ? (
        <div className="card empty">
          <h2>{t.tweets.emptyTitle}</h2>
          <p>{t.tweets.emptyText}</p>
          <a className="btn" href={profile}>
            <XIcon className="x" /> {t.tweets.emptyCta}
          </a>
        </div>
      ) : months.length === 0 ? (
        <p className="empty-note">{t.tweets.noResults}</p>
      ) : (
        months.map(([month, tweets]) => (
          <section key={month}>
            <h2 className="month">{month}</h2>
            {tweets.map((tweet) => (
              <a className="tweet" key={tweet.id} href={`${profile}/status/${tweet.id}`}>
                <time className="d" dateTime={tweet.date}>
                  {formatDate(tweet.date, locale, { month: "short", day: "numeric" })}
                </time>
                <span className="thumb" aria-hidden="true">
                  {tweet.image ? <img src={tweet.image} alt="" loading="lazy" /> : "“"}
                </span>
                <span className="txt">{tweet.text}</span>
                <span className="l">♡ {tweet.likes}</span>
              </a>
            ))}
          </section>
        ))
      )}
    </div>
  );
}
