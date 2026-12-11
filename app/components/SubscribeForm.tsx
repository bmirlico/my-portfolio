import { useEffect, useRef } from "react";
import { BEEHIIV_FORMS, PERSON } from "~/content/site";
import { hydrated } from "~/lib/hydration";
import { useLocale } from "~/lib/i18n";

type Props = { accent?: boolean };

export const BEEHIIV_LOADER = "https://subscribe-forms.beehiiv.com/v3/loader.js";

/**
 * Beehiiv's embedded subscribe form. Beehiiv adds the subscriber itself, so the site needs no API key or backend.
 * Its look (colors, font, texts) is set in Beehiiv > Subscribers > Subscribe forms, one form per locale and variant.
 *
 * Beehiiv's loader renders the form's iframe next to the script tag that loaded it.
 * The script is part of the prerendered HTML, so it starts loading with the page instead of after hydration.
 * Until the form shows up, a look-alike stands in its place, whose button opens Beehiiv's own subscribe page.
 */
export function SubscribeForm({ accent = false }: Props) {
  const { t, locale } = useLocale();
  const slot = useRef<HTMLDivElement>(null);
  const form = BEEHIIV_FORMS[locale][accent ? "accent" : "default"];

  useEffect(() => {
    const el = slot.current;
    // On the first load, the browser already ran the script from the HTML.
    if (!el || !hydrated) return;
    // After a client-side navigation, React inserted the script as HTML, which browsers don't run.
    const script = document.createElement("script");
    script.src = BEEHIIV_LOADER;
    script.async = true;
    script.dataset.beehiivForm = form;
    el.replaceChildren(script);
  }, [form]);

  return (
    <div className="sub">
      <div className="sub-stand-in" aria-hidden="true">
        <span className="sub-field">{t.form.placeholder}</span>
        <a className={accent ? "btn accent" : "btn"} href={PERSON.newsletterSubscribe} tabIndex={-1}>
          {t.subscribe}
        </a>
      </div>
      <div
        ref={slot}
        className="sub-slot"
        dangerouslySetInnerHTML={{
          __html: `<script async src="${BEEHIIV_LOADER}" data-beehiiv-form="${form}"></script>`,
        }}
      />
    </div>
  );
}
