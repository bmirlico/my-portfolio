import { Link } from "react-router";
import { useLocale } from "~/lib/i18n";
import { pathFor } from "~/lib/paths";
import { notFoundMeta } from "~/lib/seo";
import type { Route } from "./+types/not-found";

export const meta: Route.MetaFunction = ({ location }) => notFoundMeta(location.pathname);

export default function NotFound() {
  const { locale, t } = useLocale();
  return (
    <div className="nf">
      <div className="code">404</div>
      <h1>{t.notFound.title}</h1>
      <p>{t.notFound.text}</p>
      <Link className="btn" to={pathFor("home", locale)}>
        {t.notFound.back}
      </Link>
    </div>
  );
}
