import { Link } from "react-router";
import { DICTS } from "~/content/i18n";
import { useLocale } from "~/lib/i18n";
import { localeFromPath, pathFor } from "~/lib/paths";
import type { Route } from "./+types/not-found";

export const meta: Route.MetaFunction = ({ location }) => {
  const { title, description } = DICTS[localeFromPath(location.pathname)].meta.notFound;
  return [{ title }, { name: "description", content: description }, { name: "robots", content: "noindex" }];
};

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
