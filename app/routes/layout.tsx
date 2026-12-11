import { Fragment } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { DotsBackground } from "~/components/DotsBackground";
import { PERSON } from "~/content/site";
import { useLocale } from "~/lib/i18n";
import { LOCALES, PAGES, pageFromPath, pathFor, sectionFromPath, translatePath } from "~/lib/paths";

export default function SiteLayout() {
  const { locale, t } = useLocale();
  const { pathname } = useLocation();
  const current = pageFromPath(pathname);
  // On an article, "Newsletter" stays highlighted.
  const section = sectionFromPath(pathname);

  return (
    <>
      <a className="skip" href="#main">
        {t.skipToContent}
      </a>
      <DotsBackground />
      <div className="page">
        <header className="top">
          <div className="in">
            <Link className="brand" to={pathFor("home", locale)}>
              <img src={PERSON.photo} alt="" width={28} height={28} />
              <span>{PERSON.name}</span>
            </Link>
            <nav className="nav" aria-label="Main">
              {PAGES.map((p) => (
                <Link
                  key={p}
                  className="link"
                  to={pathFor(p, locale)}
                  prefetch="intent"
                  aria-current={p === current ? "page" : p === section ? "true" : undefined}
                >
                  {t.nav[p]}
                </Link>
              ))}
              <span className="lang">
                {LOCALES.map((l, i) => (
                  <Fragment key={l}>
                    {i > 0 && <span aria-hidden="true">·</span>}
                    {l === locale ? (
                      <span className="on" aria-current="true">
                        {l.toUpperCase()}
                      </span>
                    ) : (
                      <Link to={section ? translatePath(pathname, l) : pathFor("home", l)} hrefLang={l} lang={l} aria-label={t.switchLanguage}>
                        {l.toUpperCase()}
                      </Link>
                    )}
                  </Fragment>
                ))}
              </span>
              <Link className="btn" to={pathFor("newsletter", locale)}>
                {t.subscribe}
              </Link>
            </nav>
          </div>
        </header>
        <main id="main">
          <Outlet />
        </main>
        <footer>
          <div className="in">
            <span>
              © {new Date().getFullYear()} {t.footer.rights}
            </span>
            <nav aria-label="Footer">
              <a href={PERSON.x.url}>X</a>
              <a href={PERSON.linkedin}>LinkedIn</a>
              <a href={PERSON.github}>GitHub</a>
              <a href={`mailto:${PERSON.email}`}>Email</a>
            </nav>
          </div>
        </footer>
      </div>
    </>
  );
}
