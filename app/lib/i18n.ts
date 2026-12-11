import { useLocation } from "react-router";
import { DICTS } from "~/content/i18n";
import type { T } from "~/content/site";
import { localeFromPath } from "~/lib/paths";

export function useLocale() {
  const { pathname } = useLocation();
  const locale = localeFromPath(pathname);
  return { locale, t: DICTS[locale], tr: (value: T) => value[locale] };
}

const DATE_LOCALES = { en: "en-US", fr: "fr-FR" } as const;

/** Formats an ISO date (YYYY-MM-DD or full timestamp) in UTC, so build and browser agree. */
export function formatDate(iso: string, locale: keyof typeof DATE_LOCALES, opts: Intl.DateTimeFormatOptions) {
  const date = iso.length === 10 ? new Date(`${iso}T00:00:00Z`) : new Date(iso);
  return new Intl.DateTimeFormat(DATE_LOCALES[locale], { timeZone: "UTC", ...opts }).format(date);
}
